/* 器灵是夜巡中的虚构对手。每次只结算一张卡，之后重新判断剩余卡的蓄能与目标。 */
const SIGILS=[
 ['立鹤','引路','标记 +2','群印 +3','下次命中追加伤害'],
 ['漆箱','聚星','全队蓄能','满能 · 盾2','给其余牌补能，再让它们出手'],
 ['编钟','双音','击 2','双击 4×2','两击间可转向下一个目标'],
 ['秦简','律令','击 2','停一轮','封住当前器灵的下一次反击'],
 ['梅瓶','四爱','群击 1','群击 4','同时击中所有器灵'],
 ['帽顶','金莲','击1 · 盾2','盾7 · 灯+3','莲瓣护灯，余盾每轮清空']
];
const VEILS=[
 {team:[0,2,1,4,5],names:['正鼓','侧鼓'],hp:[12,14],power:[[5,10],[10,5]],hint:'上划漆箱聚能 · 再试立鹤和编钟'},
 {team:[1,3,2,0,4],names:['律','问','年'],hp:[11,11,14],power:[[4,8,4],[7,4,8],[8,6,5]],hint:'让梅瓶群击，秦简封住重击'},
 {team:[0,3,2,4,5],names:['穿孔','花苞','宝石'],hp:[12,11,19],power:[[6,9],[5,8],[10,7]],hint:'下划护灯蓄能，预留一手封印'}
];
function watchStart(lv,bonus=[]){
 const sheet=VEILS[lv];
 return {lv,round:1,lamp:14,shield:0,aim:0,used:[],qi:sheet.team.map(id=>id===1?2:Math.min(2,1+(bonus.includes(id)?1:0))),
  foe:sheet.hp.map(h=>({h,tag:0,stop:false}))}
}
function watchThreat(s,i){
 const e=s.foe[i],p=VEILS[s.lv].power[i];
 return e.stop||e.h<=0?0:p[(s.round-1)%p.length]
}
function shiftAim(s,d){
 let i=s.aim;
 for(let n=0;n<s.foe.length;n++){
  i=(i+d+s.foe.length)%s.foe.length;if(s.foe[i].h>0)return i
 }
 return s.aim
}
// attack 上划技能为 1，下划为 -1，普通出手为 0。返回此次尝试的可视反馈。
function watchAction(s,k,attack=0){
 const layout=VEILS[s.lv],id=layout.team[k];
 if(id===undefined||s.used.includes(k)||s.lamp<=0||!s.foe[s.aim]?.h||attack===1&&s.qi[k]<2)return null;
 const result={damage:s.foe.map(()=>0),blocked:0,lost:0,kind:attack,label:''};
 const hit=(i,n)=>{
  const e=s.foe[i];if(!e.h)return;
  const loss=Math.min(e.h,n+e.tag);
  e.tag=0;e.h-=loss;result.damage[i]+=loss
 };
 const target=()=>{if(!s.foe[s.aim].h)s.aim=shiftAim(s,1);return s.aim};
 const boost=attack===1;
 s.used.push(k);s.qi[k]=boost?0:Math.min(2,s.qi[k]+1);
 if(attack===-1){s.shield+=6;result.label='护灯 +6'}
 else{
  result.label=SIGILS[id][boost?3:2];
  if(id===0){
   if(boost)s.foe.forEach(e=>{if(e.h)e.tag=3});
   else{hit(s.aim,1);if(s.foe[s.aim].h)s.foe[s.aim].tag=2}
  }
  if(id===1){
   s.qi=s.qi.map((v,j)=>k===j?v:Math.min(2,v+(boost?2:1)));if(boost)s.shield+=2
  }
  if(id===2){hit(s.aim,boost?4:2);if(boost)hit(target(),4)}
  if(id===3){if(boost)s.foe[s.aim].stop=true;else hit(s.aim,2)}
  if(id===4)s.foe.forEach((_,j)=>hit(j,boost?4:1));
  if(id===5){if(boost){s.lamp=Math.min(14,s.lamp+3);s.shield+=7}else{hit(s.aim,1);s.shield+=2}}
 }
 target();
 if(s.foe.every(e=>!e.h)){result.win=true;return result}
 if(s.used.length>=5){
  const incoming=s.foe.reduce((sum,_,i)=>sum+watchThreat(s,i),0);
  result.blocked=Math.min(s.shield,incoming);result.lost=incoming-result.blocked;
  s.lamp=Math.max(0,s.lamp-result.lost);s.shield=0;
  s.foe.forEach(e=>e.stop=false);
  result.defeat=s.lamp===0;result.round=true;
  if(!result.defeat){s.round++;s.used=[]}
 }
 return result
}
// 器灵为幻想角色。三关分别从青铜礼乐、秦简和金莲帽顶取材。
const GUARDIANS=[
 ['钟鸣狮','鹿角灵鹤'],['简牍鸮','衔笔燕','执律獬豸'],['莲瓣锦鲤','金莲狐','宝冠孔雀']
];
function guardianSprite(i,lv){
 const tile=[[0,1],[2,3,4],[6,5,7]][lv][i];
 return `<span class="inkFace spiritArt" aria-hidden="true"><i class="wisp sprites${tile>>2} quadrant${tile%4}" style="animation-delay:-${i*.84}s"></i></span>`
}
function runWatch(lv,loaded){
 const sheet=VEILS[lv],key=PATHS[0][lv],s=loaded||watchStart(lv,ids().filter(i=>levelOf(i)>1));
 const play=$('#rPlay');
 play.innerHTML=`<div class="watchHUD"></div><div class="inkArena"></div>
 <div class="watchLine" role="status"></div><div class="hand"></div>
 <div class="gestures"><span>点按 · 普攻</span><span>↑ 满能放技</span><span>↓ 护灯 +6</span></div>`;
 const field=$('.inkArena'),hand=$('.hand'),tip=$('.watchLine');
 let held,aimDrag,busy=false,holdTimer,msgTimer,finishTimer,alive=true;
 const incoming=()=>s.foe.reduce((n,_,j)=>n+watchThreat(s,j),0);
 function cue(){
  tip.textContent=(!s.used.length&&s.round===1)?sheet.hint:incoming()>s.shield?`器灵反击 −${incoming()-s.shield}　·　${5-s.used.length} 手可用`:`已挡住反击　·　还可出 ${5-s.used.length} 手`
 }
 function paint(out){
  $('.watchHUD').innerHTML=`<div><b>灯火 ${s.lamp}/14</b><div class="wick"><i style="width:${s.lamp/14*100}%"></i></div></div><span class="shield">盾 ${s.shield}</span><span>第 ${s.round} 回</span><b class="against">反击 ${incoming()}</b>`;
  field.innerHTML=s.foe.map((e,i)=>`<button class="shade ${e.h?'':'broken'} ${s.aim===i?'focused':''} ${out?.damage[i]?'hitFog':''}" data-foe="${i}" ${e.h?'':'disabled'} aria-label="${GUARDIANS[lv][i]}，余 ${e.h}，反击 ${watchThreat(s,i)}">
  ${e.h?`<b class="danger ${watchThreat(s,i)>=8?'hard':''}">${e.stop?'封印':'反击 '+watchThreat(s,i)}</b>
  ${guardianSprite(i,lv)}<span class="foehp"><i style="width:${100*e.h/sheet.hp[i]}%"></i></span><em><span class="spiritName">${GUARDIANS[lv][i]}</span>${s.aim===i?'◆ ':''}${e.h} / ${sheet.hp[i]}${e.tag?'　+'+e.tag:''}</em>`:`<strong class="unseal">${sheet.names[i]}</strong>`}
  ${out?.damage[i]?`<b class="drain">−${out.damage[i]}</b>`:''}</button>`).join('');
  hand.innerHTML=sheet.team.map((id,k)=>{
   const [name,skill,norm,charged]=SIGILS[id],used=s.used.includes(k),on=s.qi[k]>=2;
   return `<button class="glyph g${id} ${on?'charged':''}" data-glyph="${k}" ${used?'disabled':''} aria-label="${name}，${norm}，${charged}，能量${s.qi[k]}">
    <div class="qis">${[0,1].map(i=>`<i class="${s.qi[k]>i?'spark':''}"></i>`).join('')}</div>
    ${art(id)}<b>${name}</b><span>${used?'已出':on?'↑ '+skill:norm}</span>${used?'':`<small>${on?charged:'蓄能 +1'}</small>`}
    ${lv===0&&s.round===1&&id===1&&!s.used.length?'<svg class="swipeMark" viewBox="0 0 24 32" aria-hidden="true"><path d="M4 13 12 5 20 13M4 23 12 15 20 23" stroke="#ffe7a9" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>':''}
   </button>`
  }).join('');
  all('[data-glyph]').forEach((el,k)=>{
   el.onpointerdown=e=>startHold(e,el,k);
   el.onpointermove=moveHold;el.onpointerup=release;el.onpointercancel=cancel;
   el.onclick=e=>{if(e.detail===0)act(k,0)};
   el.onkeydown=e=>{
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();act(k,e.key==='ArrowUp'?1:-1)}
   }
  });
  all('[data-foe]').forEach((el,i)=>el.onclick=e=>{if(e.detail===0)select(i)});
  cue()
 }
 function message(t){
  clearTimeout(msgTimer);tip.textContent=t;msgTimer=setTimeout(()=>{if(alive&&!held)cue()},1600)
 }
 function select(i){
  if(!s.foe[i]?.h||busy||held)return;
  s.aim=i;paint();routeSave(key,s);
  const voices=[['正鼓 · 低音','侧鼓 · 高音'],['简册 · 书写','墨迹 · 释文','秦律 · 断案'],['莲瓣 · 穿孔','花苞 · 含蕾','宝石 · 淡黄']];
  message(GUARDIANS[lv][i]+'　'+voices[lv][i]);
  if(!lv)chime(i?329.63:261.63,1);else chime(360+90*i,.25)
 }
 function act(k,a,drop){
  if(busy||held||!alive)return;
  if(a===1&&s.qi[k]<2){message('能量不足 · 普攻或下划蓄能');return}
  if(s.foe[drop]?.h)s.aim=drop;
  const card=sheet.team[k];
  const out=watchAction(s,k,a);
  if(!out)return;
  if(a>0&&card===2){chime(261.63,.9);chime(329.63,1,.2)}
  if(out.win){routeEnd(0,lv,s.round);return}
  if(out.defeat){routeFail(lv);return}
  routeSave(key,s);paint(out);
  if(a<=0||card!==2){chime(a<0?196:a?590:392,.33);if(a>0)chime(784,.5,.085)}
  const burst=document.createElement('div');
  burst.className='strokeFX '+(a===-1?'guardFX':card===1?'starFX':card===4?'petalFX':'');
  burst.style.left=(10+20*k)+'%';
  burst.style.setProperty('--tx',(50-20*k-10)+'%');
  burst.innerHTML=art(card);
  field.append(burst);
  if(out.round){
   busy=true;field.classList.add('echo');
   message(`反击　挡住 ${out.blocked} · 灯火 −${out.lost}`);
   chime(out.lost?122:262,.45,.14);
   finishTimer=setTimeout(()=>{busy=false;field.classList.remove('echo')},390)
   }else{
   const evidence=['鹤引路','二十八宿','一钟双音','秦律','四爱','金莲'][card];
   message((a===1?evidence+' · ':'')+out.label+(out.damage.some(Boolean)?'　·　破雾 '+out.damage.reduce((a,b)=>a+b,0):''))
  }
 }
 function startHold(e,el,k){
  if(held||busy||e.button>0||s.used.includes(k))return;
  clearTimeout(msgTimer);el.setPointerCapture(e.pointerId);
  held={pointer:e.pointerId,el,k,x:e.clientX,y:e.clientY,peek:false};el.classList.add('lift');
  holdTimer=setTimeout(()=>{
   if(!held)return;
   held.peek=true;const f=SIGILS[sheet.team[k]];
   tip.textContent=`${f[2]} · ↑${f[3]}　${f[4]}`
  },370)
 }
 function aimAt(e){
  const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-foe]');
  return el&&!el.disabled?+el.dataset.foe:-1
 }
 function moveHold(e){
  if(!held||held.pointer!==e.pointerId)return;
  const dx=e.clientX-held.x,dy=e.clientY-held.y;
  if(Math.hypot(dx,dy)<6)return;
  clearTimeout(holdTimer);
  const k=held.k,info=SIGILS[sheet.team[k]],i=aimAt(e);
  held.el.style.transform=`translate(${clamp(dx,-65,65)}px,${clamp(dy,-58,32)}px) rotate(${clamp(dx/9,-8,8)}deg)`;
  all('[data-foe]').forEach((b,j)=>b.classList[i===j?'add':'remove']('dropZone'));
  tip.textContent=i!==-1?`瞄准 ${i+1}　·　${s.qi[k]===2?info[3]:info[2]}`:dy>20?'松手护灯 +6':dy< -20?s.qi[k]===2?`松手 · ${info[3]}`:'能量不足，拖到器灵可普攻':info[2]
 }
 function cancel(){
  clearTimeout(holdTimer);
  if(held){held.el.style.transform='';held.el.classList.remove('lift')}
  held=null;all('.dropZone').forEach(b=>b.classList.remove('dropZone'));cue()
 }
 function release(e){
  if(!held||held.pointer!==e.pointerId)return;
  const {k,x,y,peek}=held,dy=e.clientY-y,i=aimAt(e);cancel();
  if(i!==-1)return act(k,s.qi[k]===2?1:0,i);
  if(Math.abs(dy)>20)act(k,dy<0?1:-1);
  else if(!peek&&Math.abs(e.clientX-x)<18)act(k,0)
 }
 field.onpointerdown=e=>{
  if(busy||held)return;
  aimDrag={pointer:e.pointerId,x:e.clientX,i:e.target.closest('[data-foe]')?.dataset.foe};
  field.setPointerCapture(e.pointerId)
 };
 field.onpointerup=e=>{
  if(aimDrag?.pointer!==e.pointerId)return;
  const dx=e.clientX-aimDrag.x;select(Math.abs(dx)>28?shiftAim(s,dx<0?1:-1):Number(aimDrag.i));aimDrag=null
 };
 field.onpointercancel=()=>aimDrag=null;
 cleanup=()=>{alive=false;clearTimeout(msgTimer);clearTimeout(holdTimer);clearTimeout(finishTimer)};
 paint();routeSave(key,s)
}
