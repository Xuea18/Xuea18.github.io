function starCard(){
 const dots=Array.from({length:175},(_,i)=>`<circle cx="${101*i%1009}" cy="${(i*i+73*i)%1301}" r="${.7+i%3*.5}" opacity="${.15+i%5*.13}"/>`).join('');
 const rings=[148,152,198,295,302,383,388].map((r,i)=>`<circle r="${r}" fill="none" stroke="#e4b96d" stroke-opacity="${.23+i*.06}"/>`).join('');
 const wheel=RULES.stars.map((level,j)=>`<g transform="rotate(${-90*j})"><text y="-212" fill="#f3d8a0" font-size="29" letter-spacing="5">${level.name}</text>${[...level.names].map((name,i)=>`<g transform="rotate(${(3-i)*12})"><path stroke="#e5c587" d="M0-368v10M0-314v8"/><circle cy="-274" r="7"/><text font-size="35" y="-321">${name}</text></g>`).join('')}<path transform="rotate(45)" fill="#fcbb6c" d="M0-411 10-386 0-360-10-386Z"/></g>`).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1300" viewBox="0 0 1000 1300"><defs><radialGradient id="bg"><stop stop-color="#364967"/><stop offset="1" stop-color="#0c1329"/></radialGradient></defs><rect width="1000" height="1300" fill="url(#bg)"/><rect x="34" y="34" width="932" height="1232" rx="22" stroke="#b68b52" stroke-width="2" fill="none"/><g fill="#fff0c9" text-anchor="middle" font-family="KaiTi,STKaiti,serif">${dots}<text x="500" y="135" font-size="63" letter-spacing="12">星归漆匣</text><text x="500" y="195" letter-spacing="8" font-size="26">荆楚藏馆 · 二十八宿纪念图</text><g transform="translate(500 652)">${rings}${wheel}<rect x="-76" y="-76" width="152" height="152" rx="28" fill="#aa462a" stroke="#edb874" stroke-width="3"/><text y="36" font-size="108">斗</text></g><text x="500" y="1151" font-size="35" letter-spacing="5">四象归位　七宿相连</text><text x="500" y="1210" font-size="23" fill="#c0c9dc">取材于曾侯乙墓彩漆二十八宿图漆箱 · 星宿分组示意</text></g></svg>`;
 return `<a class="maplink" download="星归漆匣·二十八宿纪念图.svg" href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}">保存纪念星图</a>`
}

function lacquerEdge(eye){
 return `<div class="boxEdge"><svg viewBox="0 0 500 75" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="lacquer" x2="0" y2="1"><stop stop-color="#b04a32"/><stop offset=".16" stop-color="#802b25"/><stop offset="1" stop-color="#321829"/></linearGradient></defs>
 <path d="M0 3H500L485 72H15Z" fill="url(#lacquer)" stroke="#db9b57" stroke-width="2"/>
 <g stroke="#e87d52" opacity=".54" fill="none"><path d="M14 53H486M19 64H481"/>${loops(22,i=>`<path d="M${24+21*i} 61l10-6 10 6"/>`)}</g>
 <path d="M152 0V17M348 0V17" stroke="#ffdd96" stroke-width="7"/>
 <g id="edgeGold" stroke="#ffc46d" fill="none" stroke-width="5" stroke-linecap="round">
 <path d="M152 16V34L185 43 208 34H292L315 43 348 34V16"/>
 <path d="M242 34l8-9 8 9-8 9Z" fill="#fff7bf"/>
 <circle cx="152" cy="16" r="5" fill="#fff1a0"/><circle cx="348" cy="16" r="5" fill="#fff1a0"/></g></svg>
 <input type="range" id="edgeRail" min="0" max="100" step="1" value="${eye}" aria-label="左右拖动箱沿，调整金线视角">
 </div>`;
}
function projectEdge(eye,on){
 const offset=(eye-50)*2.35;
 $('.tiles').style.setProperty('--eye',((eye-50)*.14)+'deg');
 $('#edgeGold').setAttribute('transform',`translate(${offset} 0) skewX(${offset*-.2})`);
 $('.boxEdge').className='boxEdge'+(eye===50?' matched':'')+(on?' flowing':'');
 $('#edgeRail').value=eye;
}

function runGame(id,step){
 const a=ITEMS[id], game=a.games[step];
 const meta=a.short+(a.games.length>1?`　 · 　任务 ${step+1} / ${a.games.length}`:'');
 const open=(body,cls='')=>modal(TASK[game],meta,body,'site:'+a.site,'game '+cls);
 let done=false, pending=[];
 const later=(fn,t)=>pending.push(setTimeout(fn,t));
 function exit(fn=()=>{}){cleanup=()=>{pending.forEach(clearTimeout);fn()}}
 function complete(){
   if(done)return;done=true;reward();
   if(step+1<a.games.length){
     if(!earned(id)){state.steps[id]=step+1;save()}
     if(game==='restore')return runGame(id,step+1);
     modal('残片已集齐',a.short,`<div class="prize">${art(id)}</div><p>还差最后一步。把找到的碎片拼回原来的位置。</p>${actions(button('开始拼合','continue','gold','edit'))}`,'','smallbox');
     $('[data-act=continue]').onclick=()=>runGame(id,step+1);return
   }
   const isNew=acquire(id);
   save();home();story(id,isNew);
 }
 const status=(text,action='提示')=>`<div class="line"><b id="progress">${text}</b><button class="mini" id="hint">${icon('bulb',17)}${action}</button></div>`;
 const report=t=>$('#progress').textContent=t;
 const feedback=t=>$('#feedback').textContent=t;
 if(game==='vase')return vaseGame(open,complete);
 if(game==='lotus')return lotusGame(open,complete);
 if(game==='dig'){
  open(`<div class="ground">${status('轻刷三处浮土　0 / 3','找线索')}
   ${[[24,49],[48,74],[77,53]].map(([x,y],i)=>`<button class="spot" aria-label="浮土 ${i+1}" style="left:${x}%;top:${y}%"><i>✦</i><span>✧</span>${art(id)}</button>`).join('')}
   <p id="feedback">在闪光处来回轻刷或长按，露出残片</p></div>`,'field');
  const spots=all('.spot'), prog=[0,0,0];let active=-1,raf,last;
  function brush(i,dt){
    if(prog[i]>=1||done)return;
    prog[i]=Math.min(1,prog[i]+dt/RULES.brushTime);const el=spots[i];el.style.setProperty('--pct',prog[i]*360+'deg');
    if(prog[i]>=1){
      el.classList.add('found');chime(690,.4);const n=prog.filter(p=>p===1).length;
      report(`已找到残片　${n} / 3`);if(n===3){feedback('残片齐了！');later(complete,500)}
    }
  }
  function draw(t){if(active>=0)brush(active,Math.max(0,t-last||0));last=t;raf=requestAnimationFrame(draw)}
  raf=requestAnimationFrame(draw);
  spots.forEach((el,i)=>{
    el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);active=i;brush(i,210)};
    el.onpointermove=e=>{if(active!==i)return;const r=el.getBoundingClientRect();if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.65)brush(i,30);else active=-1};
    el.onpointerup=el.onpointercancel=()=>active=-1;
    el.onclick=e=>{if(!e.detail)brush(i,320)}
  });
  $('#hint').onclick=()=>{const i=prog.findIndex(p=>p<1);if(i<0)return;spots[i].classList.add('target');feedback('按住金圈中央，直到一圈填满')};exit(()=>cancelAnimationFrame(raf))
 }
 if(game==='puzzle'){
  const order=RULES.puzzle.slice(), history=[];let sel=-1,from=-1,preview=false,locked=false;
  const picture=`<div class="picture">${art(id)}<i>☾</i><i>✦</i><i>≋</i><i>◇</i></div>`;
  open(`${status('已归位　1 / 9')}<div class="meter"><i></i></div><div id="puzzle"></div><p id="feedback">拖动拼片，或点选两片交换位置</p>${actions(button('原图','peek','','book'),button('撤回','undo','','undo'))}`,'compact');
  const board=$('#puzzle');
  function paint(){
    const n=order.filter((v,k)=>k===v).length;
    report(`已归位　${n} / 9`);$('.meter i').style.width=n/9*100+'%';
    $('[data-act=undo]').disabled=!history.length||preview||locked;
    $('#hint').disabled=preview||locked;
    board.innerHTML=preview?picture:order.map((v,k)=>`<button aria-label="拼片 ${k+1}" class="${k===sel?'chosen':''} ${v===k?'rightplace':''}" data-tile="${k}" style="--left:${-100*(v%3)}%;--top:${-100*Math.floor(v/3)}%">${picture}</button>`).join('');
    if(n===9&&!locked){locked=true;feedback('器形与纹饰都对上了！');later(complete,650)}
  }
  function swap(i,j){
    if(locked||preview)return;
    if(i!==j){history.push(order.slice());[order[i],order[j]]=[order[j],order[i]];chime(order[j]===j||order[i]===i?784:392,.2)}
    sel=-1;paint()
  }
  const pick=k=>{if(sel<0){sel=k;paint()}else swap(sel,k)};
  board.onpointerdown=e=>{const el=e.target.closest('[data-tile]');if(!el||locked)return;from=+el.dataset.tile;board.setPointerCapture(e.pointerId);el.classList.add('grab')};
  board.onpointermove=e=>{if(from<0)return;const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-tile]');all('.over',board).forEach(x=>x.classList.remove('over'));el?.classList.add('over')};
  board.onpointerup=e=>{
   if(from<0)return;
   const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-tile]'),start=from;from=-1;
   if(!el)return paint();let target=+el.dataset.tile;
   if(start!==target)swap(start,target);else pick(start)
  };
  board.onpointercancel=()=>{from=-1;paint()};
  board.onclick=e=>{if(e.detail===0&&e.target.closest('[data-tile]'))pick(+e.target.closest('[data-tile]').dataset.tile)};
  $('[data-act=peek]').onclick=e=>{if(locked)return;preview=!preview;e.currentTarget.innerHTML=icon('book')+(preview?'返回拼图':'原图');paint()};
  $('[data-act=undo]').onclick=()=>{if(!locked&&history.length){order.splice(0,9,...history.pop());sel=-1;paint()}};
  $('#hint').onclick=()=>{
    const k=order.findIndex((v,i)=>i!==v);if(k<0)return;
    sel=order.indexOf(k);paint();board.children[k].classList.add('target');feedback(`已选中一片，点第 ${Math.floor(k/3)+1} 行第 ${k%3+1} 格放回`)
  };
  paint();exit()
 }
if(game==='hook'){
  const records=[['律','《秦律十八种》记下了秦时的法律条文。'],['问','《法律答问》谈到偷采桑叶的小案。'],['年','《编年记》按年份记下了大事和墓主人的经历。']];
  open(`<div class="ground hook">${status('点按放钩取证　0 / 3','慢速')}
   <div class="crane"><i></i></div><div id="rope"><i></i></div>
   ${[[22,56],[50,79],[79,53]].map(([x,y],i)=>`<div class="bag bag${i}" style="left:${x}%;top:${y}%"><i>${records[i][0]}</i></div>`).join('')}
   <p id="feedback">试试 ${RULES.hookGoal} 钩内集齐 · 已用 0 钩</p></div>`,'field');
  const g=$('.ground'),rope=$('#rope'),bags=all('.bag');
  let phase=0,slow=false,busy=false,use=0,n=0,raf,angle=0,prev=performance.now(),shot;
  function length(h){rope.style.height=h+'px'}
  function throwHook(){
    if(busy||n===3)return;
    busy=true;use++;const w=g.clientWidth,h=g.clientHeight;
    const dx=Math.sin(angle),dy=Math.cos(angle);
    let len=Math.min(.63*h/dy,.47*w/Math.max(.01,Math.abs(dx))),hit=null;
    for(const el of bags){
      if(el.hidden)continue;
      const x=el.offsetLeft-w*.5,y=el.offsetTop-h*.27,d=x*dx+y*dy;
      if(d>0&&Math.abs(x*dy-y*dx)<el.clientWidth*.74+7&&d<=len){hit=el;len=d}
    }
    shot={len,hit,t:performance.now(),captured:false};chime(340,.15)
  }
  function tick(t){
    const base=g.clientHeight*.12;
    if(!busy){phase+=Math.min(.06,(t-prev)/1000)*RULES.swingSpeed*(slow?.38:1);
      angle=Math.sin(phase)*Math.atan(g.clientWidth/g.clientHeight*1.46);length(base)
    }else{
      const q=Math.max(0,(t-shot.t)/900),dist=base+(shot.len-base)*Math.sin(Math.PI*Math.min(q,1));
      length(dist);
      if(q>=.5&&shot.hit){
        if(!shot.captured){shot.captured=true;chime(830,.4)}
        shot.hit.style.left=g.clientWidth*.5+Math.sin(angle)*dist+'px';shot.hit.style.top=g.clientHeight*.27+Math.cos(angle)*dist+'px'
      }
      if(q>=1){
        busy=false;if(shot.hit){shot.hit.hidden=true;n++}
        report('点按放钩取证　'+n+' / 3');feedback(shot.hit?records[bags.indexOf(shot.hit)][1]:'再瞄准一点 · 已用 '+use+' 钩');
        if(n===3){report('三份简书已集齐 · 用了 '+use+' 钩');later(complete,2150);return}
      }
    }
    rope.style.transform=`rotate(${-angle}rad)`;prev=t;raf=requestAnimationFrame(tick)
  }
  g.onclick=e=>{if(!e.target.closest('button'))throwHook()};
  $('#hint').onclick=e=>{slow=!slow;e.currentTarget.textContent=slow?'常速':'慢速'};
  const key=e=>{if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();throwHook()}};
  document.addEventListener('keydown',key);raf=requestAnimationFrame(tick);exit(()=>{cancelAnimationFrame(raf);document.removeEventListener('keydown',key)})
 }
 if(game==='bells'){
  let turn=0,step=0,playing=false,round=RULES.sequences;
  open(`<div class="line"><b id="progress"></b><div id="sequence"></div></div><div class="rack">${['大钟','中钟','小钟'].map((label,i)=>`<div><div class="bronze" style="--height:${100-i*10}%">${singleBell(label)}</div><b>${label}</b><div class="hits"><button aria-label="${label}正鼓">◉ 正</button><button aria-label="${label}侧鼓">◈ 侧</button></div></div>`).join('')}</div><p id="feedback">点「听一遍」记顺序，静音时看亮光</p>${actions(button('听一遍','listen','red','sound'),button('提示','bhint','','bulb'))}<p class="note">三口示意钟 · 合成音　敲同一口钟的正鼓与侧鼓，听听音高的变化。</p>`,'music');
  const strikes=all('.strike'),hits=all('.hits button'), listen=$('[data-act=listen]'), hint=$('[data-act=bhint]');
  function paint(){
    report(`第${'一二三四五六'[turn]}轮 · ${round[turn].length} 音`);
    $('#sequence').innerHTML=round[turn].map((_,i)=>`<i class="${i<step?'lit':''}">${i<step?'✓':i+1}</i>`).join('');
    listen.disabled=hint.disabled=playing;
  }
  function ring(i){
    chime([261.63,329.63,392,493.88,523.25,659.26][i],1.7,0,.14);
    const el=hits[i],b=el.closest('.hits').parentElement.querySelector('.singleBell');
    strikes[i].classList.add('pulse');el.classList.add('lit');b.classList.add('rang');later(()=>{strikes[i].classList.remove('pulse');el.classList.remove('lit');b.classList.remove('rang')},445)
  }
  function play(){
    if(playing)return;playing=true;step=0;paint();feedback('仔细听，记住亮起的敲击位置');
    round[turn].forEach((v,j)=>later(()=>ring(v),180+730*j));
    later(()=>{playing=false;paint();feedback('轮到你了，按顺序点「正」或「侧」')},round[turn].length*730+180)
  }
  listen.onclick=play;hint.onclick=()=>{if(playing)return;const i=round[turn][step];ring(i);feedback('下一音 · '+hits[i].getAttribute('aria-label'))};
  hits.forEach((el,i)=>el.onclick=()=>{
    if(playing)return;
    ring(i);
    if(round[turn][step]!==i){step=0;feedback('音序有点不同。从第一个音再试一次');paint();return}
    step++;paint();if(step===round[turn].length){
      playing=true;paint();feedback('这一段弹对了！');
      if(turn+1===round.length)return later(complete,650);
      later(()=>{turn++;playing=false;play()},900)
    }
  });
  strikes.forEach((key,i)=>key.onclick=hits[i].onclick);
  paint();exit()
 }
if(game==='restore'){
   open(`${status('拂尘　›　描金　　0%','找一找')}<div class="meter"><i></i></div>
   <div class="repair">${art(id)}<div id="dust"></div><svg class="trace" viewBox="0 0 300 300"></svg></div><p id="feedback">在蒙尘的地方来回擦拭，露出文物真容</p><p class="note">仅为数字模拟，请勿在真实文物上尝试。</p>`,'compact');
   const dirt=$('#dust'),svg=$('.trace'),area=$('.repair');
   const points=RULES.trace;
   let spots=[], t=0,down=false;
   for(let y=32;y<267;y+=20)for(let x=10;x<300;x+=20){
      if(Math.abs(x-150)<(y<152?42:y<182?77:y<207?105:y<247?117:87)){
       const dot=document.createElement('i');dot.style.left=x/3+'%';dot.style.top=y/3+'%';dirt.append(dot);spots.push({x,y,dot})
      }
   }
   const total=spots.length;
   function update(){
    const pct=Math.round(!spots.length?50+t*50/points.length:50*(1-spots.length/total));
    report(`${spots.length?'拂尘　›　描金':'拂尘 ✓　　描金'}　　${pct}%`);$('.meter i').style.width=pct+'%';
    if(spots.length)return;
    const line=points.map(x=>x.join(','));
    svg.innerHTML=`<polyline points="${line.join(' ')}" fill="none" stroke="#714325" stroke-dasharray="4 5" stroke-width="6"/><polyline points="${line.slice(0,t).join(' ')}" fill="none" stroke="#fff1a5" stroke-width="6"/>`+
    points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===t?10:4}" stroke="white" stroke-width="2" fill="${i===t?'#f9712b':i<t?'#ffe089':'#744724'}"/>`).join('');
    feedback('描金 · 顺着亮点连起金纹　'+t+' / '+points.length);
    if(t===points.length){feedback('金纹重现，再借一盏灯照出莲影');later(complete,600)}
   }
   function wipe(x,y){
    if(spots.length){
      spots=spots.filter(p=>{
        if(Math.hypot(p.x-x,p.y-y)>38)return true;p.dot.remove();return false
      });
      if(!spots.length)chime();
    }else if(t<points.length&&Math.hypot(points[t][0]-x,points[t][1]-y)<18){chime(400+t*68,.28);t++}
    else return;
    update()
   }
   const locate=e=>{const r=area.getBoundingClientRect();wipe(300*(e.clientX-r.left)/r.width,300*(e.clientY-r.top)/r.height)};
   area.onpointerdown=e=>{area.setPointerCapture(e.pointerId);down=true;locate(e)};
   area.onpointermove=e=>{if(down)locate(e)};area.onpointerup=area.onpointercancel=()=>down=false;
   $('#hint').onclick=()=>{
    const p=spots[0]; if(p){p.dot.classList.add('target');feedback('擦拭金圈附近的尘迹')}
    else if(t<points.length){feedback('从橙色圆点开始，沿虚线向右描金');svg.classList.add('shine')}
   };
   exit()
 }
 if(game==='stars'){
   const z=state.star??{lv:0}, lv=z.lv, level=RULES.stars[lv];
   const {n,path,tags,names,turn}=level;
   const edge=lv===3, gap=18, aPort=gap-1,bPort=gap+1;
   let eye=z.eye??78, beforeEye=eye;
   let rot=z.rot||turn.slice(),hist=z.hist||[],hints=z.hints||0,won=false;
   modal(level.name,`星归漆匣　·　第 ${lv+1} / 4 关`,`<div class="names"></div><div class="tiles" style="--n:${n}"></div>
   ${edge?lacquerEdge(eye):''}
   <p id="feedback">点按漆片，按顺序接通七宿</p>
   ${actions(button('撤回','undo','','undo'),button('重置','reset','','undo'),button('提示','hint','gold','bulb'))}<p id="progress" class="note"></p>`,'site:0','game compact stars'+(edge?' withEdge':''));
   const board=$('.tiles'), undo=$('[data-act=undo]');
   const dirs=path.map((k,i)=>[path[i-1],path[i+1]].filter(v=>v!==undefined).map(v=>[-n,1,n,-1].indexOf(v-k)));
   // 朱雀底行第 2、4 格各有一个朝下的接口，借箱沿的金线跨过缺口。
   if(edge){dirs[aPort]=[3,2];dirs[gap]=[];dirs[bPort]=[2,1]}
   function valid(i){return rot[i]%(dirs[i].length===2&&Math.abs(dirs[i][0]-dirs[i][1])===2?2:4)===0}
   // 光只沿相互接通的两条边传播。遇到顺序不对的星宿，停在前一格。
   function traceLight(){
    const powered=new Set([0]), links=dirs.map((list,i)=>list.map(d=>(d+rot[i])%4));
    let at=0,entry=-1,lit=0;
    for(let k=0;k<path.length;k++){
      const d=links[at].find(x=>x!==entry),pos=path[at];
      if(d==null||(d===1&&pos%n===n-1)||(d===3&&pos%n===0))break;
      let next=path.indexOf(pos+[-n,1,n,-1][d]);entry=(d+2)%4;
      if(edge&&d===2&&at===aPort&&eye===50){
        next=bPort;entry=2;
        if(links[next].includes(entry))powered.add(gap)
      }
      if(next<0||powered.has(next)||!links[next].includes(entry))break;
      const tag=tags.indexOf(next);
      if(edge&&tag===5&&!powered.has(gap))break;
      if(tag>=0&&tag!==lit)break;
      if(tag>=0)lit++;
      powered.add(next);at=next;
    }
    return {powered,lit}
   }
   function paint(mark=false){
    let end=path.findIndex((_,i)=>edge&&i===gap?eye!==50:!valid(i));if(end<0)end=path.length;
    const {powered,lit}=traceLight();
    $('.names').innerHTML=[...names].map((c,i)=>`<i class="${i<lit?'lit':''}">${c}</i>`).join('');
    board.innerHTML=Array.from({length:n*n},(_,k)=>{
      const i=path.indexOf(k),name=i?names[tags.indexOf(i)]||'':'斗';
      if(edge&&i===gap)return `<div class="lacquerSeal ${powered.has(gap)?'joined':''}" aria-label="箱沿机关">${icon('star',26)}<small>${eye===50?'合':'移'}</small></div>`;
      return `<button class="block ${i===0?'source':''} ${powered.has(i)?'on':''} ${mark&&i===end?'picked':''}" data-idx="${i}" aria-label="第${Math.floor(k/n)+1}行第${k%n+1}列 ${name}" ${i===0?'disabled':''}>${dirs[i].map(d=>`<i style="transform:rotate(${(d+rot[i])*90}deg)"></i>`).join('')}${name?`<span>${name}</span>`:''}</button>`
    }).join('');
    report(`已亮 ${lit} / 7　 · 　旋转 ${hist.length} 次　 · 　提示 ${hints} 次`);undo.disabled=!hist.length;
    feedback(mark&&lit<7?'点金框中的漆片，直到星光接通':'顺时针旋转漆片，让星光从「斗」出发');
    if(edge){
      projectEdge(eye,powered.has(gap));
      const need=eye!==50&&(end===gap||lit===5&&powered.has(aPort)&&valid(aPort));
      if(need)feedback('左右拖动朱红箱沿，让金线的两端对准上方缺口。');
      else if(eye===50&&end===bPort)feedback('金线已对齐，再把右侧接口转向下方。');
      else if(mark&&end===aPort)feedback('转动金框中的漆片，让光转向下方的箱沿。');
      report(`已亮 ${lit} / 7　 · 　操作 ${hist.length} 次　 · 　提示 ${hints} 次`);
    }
    state.star={lv,rot,hist,hints,eye};save();
    if(lit===7){
     won=true;reward();feedback('七宿已亮，星路贯通');
     later(()=>{
       const last=lv===3;
       modal(level.name+'归位','星归漆匣',`<div class="prize">${art(1)}</div><b>${[...names].join('　')}</b><p class="note">${level.note}</p>${actions(last?starCard():'',button(last?'收藏漆箱':'下一关 · '+RULES.stars[lv+1].name,'advance','gold','star'))}`,'','smallbox');
       $('[data-act=advance]').onclick=()=>{state.star=last?null:{lv:lv+1};save();if(last)complete();else runGame(id,step)}
     },600)
    }
   }
   board.onclick=e=>{const cell=e.target.closest('.block');if(won||!cell||cell.disabled)return;const i=+cell.dataset.idx;rot[i]++;hist.push(i);chime(valid(i)?720:380,.23);paint(!lv&&hist.length<2)};
   if(edge){
     const rail=$('#edgeRail');
     rail.oninput=()=>{
       if(won)return;
       const v=+rail.value;
       eye=Math.abs(v-50)<=5?50:v;
       projectEdge(eye,false);
       if(eye===50)feedback('金线对准了，松手让箱沿归位。');
       else feedback('向'+(eye>50?'左':'右')+'移，让两颗金珠对准箱盖。');
     };
     rail.onchange=()=>{
       if(won)return;
       if(beforeEye!==eye)hist.push({eye:beforeEye});
       beforeEye=eye;chime(eye===50?880:440,.34);paint()
     };
     const rim=$('.boxEdge');
     let drag=null;
     rim.onpointerdown=e=>{
       if(won||drag)return;
       rim.setPointerCapture(e.pointerId);
       drag={id:e.pointerId,x:e.clientX,w:rim.getBoundingClientRect().width};
     };
     rim.onpointermove=e=>{
       if(drag?.id!==e.pointerId||won)return;
       // 让投影随手指移动。松开时将整次拖动记为一步。
       rail.value=clamp(Math.round(beforeEye+(e.clientX-drag.x)*500/drag.w/2.35),0,100);
       rail.oninput()
     };
     rim.onpointerup=e=>{
       if(drag?.id!==e.pointerId)return;
       if(Math.abs(e.clientX-drag.x)<3){
        const r=rim.getBoundingClientRect();
        rail.value=clamp(Math.round((e.clientX-r.left)*100/r.width),0,100);rail.oninput();
       }
       drag=null;rail.onchange()
     };
     rim.onpointercancel=()=>{drag=null;eye=beforeEye;paint()};
     rail.onkeydown=e=>{
      if(won)return;
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault();rail.value=clamp(eye+(['ArrowRight','ArrowUp'].includes(e.key)?6:-6),0,100);
        rail.oninput();rail.onchange()
      }
     };
   }
   undo.onclick=()=>{if(!won&&hist.length){
     const last=hist.pop();
     if(typeof last==='number')rot[last]--;else eye=beforeEye=last.eye;
     paint()
   }};
   $('[data-act=reset]').onclick=()=>{if(!won){rot=turn.slice();hist=[];eye=beforeEye=78;paint()}};
   $('[data-act=hint]').onclick=()=>{if(!won){hints++;paint(true)}};
   paint(lv===0&&!hist.length);exit()
 }
}

