
// 布展只修改草稿。库房也保留文物的入藏、文保和讲解进度。
const stored=i=>state.placements[i]?.hall===-1;
const allStored=()=>count()>0&&ids().every(stored);
const canHost=()=>!!publicIds().length||state.halls>1;
const hallName=h=>h===-1?'馆藏库房':HALLS[h];
const keyFor=id=>id<6?String(id):'s'+(id-6);
const idFor=k=>inStudy(k)?+k.slice(1)+6:+k;
const primaryList=(h=state.hall)=>inHall(h).filter(i=>areaOf(i)!==office().closed);
const inventory=h=>[...primaryList(h),...wingIds(h).map(i=>6+i)];
const displayed=()=>onWall()?wingIds(state.hall).map(i=>6+i):primaryList();
const stockLabel=i=>i<6?ITEMS[i].name:WING_ITEMS[i-6][3];
const provenance=i=>i<6?ITEMS[i].era+' · '+SITES[ITEMS[i].site].at+' · '+SITES[ITEMS[i].site].name:(i<12?'战国':'明')+' · '+WING_ITEMS[i-6][4];
let priorView=-1,initialVisitors=0,lightSession=null;
function preparePlan(){
 priorView=loanView;initialVisitors=forecast().guests;lightSession=null
}
function guestChange(){
 const n=forecast().guests,d=n-initialVisitors;
 return `预计 ${n} 人${d?'（'+(d>0?'+':'')+d+'）':''}`
}
function finishPlan(saveIt){
 if(!editing)return;
 if(saveIt){
  const initial=JSON.parse(beforeEdit);
  const changes=ids().filter(i=>initial.placements[i].hall!==state.placements[i].hall);
  const msg=changes.map(i=>itemLabel(i)+(stored(i)?'回库':'调至'+HALLS[state.placements[i].hall])).join('、');
  announce(msg?msg+'。':HALLS[state.hall]+'完成布展，'+guestChange()+'。');save()
 }else{state=JSON.parse(beforeEdit);loanView=priorView}
 lightSession=null;selected=null;editing=false;beforeEdit=null;closePanel();home();if(saveIt)toast('布展已保存')
}
const CROSS_EXHIBITS=[
 [8,'角与翼','立鹤把鹿角和鸟身合在一起。鼓架把鸟放在哪种动物背上？','卧虎','游鱼','两只卧虎稳住鼓架，两只长腿鸟之间悬着鼓。'],
 [9,'漆上画卷','漆箱把星图画在盖上。要看完整幅车马图，得看漆奁的哪里？','一圈外壁','盒底','画师沿外壁画了一整圈，用柳树分隔出行和迎宾场景。'],
 [6,'听见漆画','编钟能演奏。哪件漆器把撞钟击磬的场面画了下来？','鸳鸯盒','车马漆奁','鸳鸯盒腹部两面的漆画，分别表现撞钟击磬和击鼓舞蹈。'],
 [7,'简上断案','一边是云梦的秦简，一边是荆门的楚简。哪批竹简里有《法律答问》？','睡虎地秦简','包山楚简','睡虎地秦简有《法律答问》，包山楚简中有记录具体案件的司法文书。'],
 [12,'元明青花','梅瓶上有四幅人物画，高足杯上画的是什么？','龙','鹤','元代梅瓶用人物画讲四爱，明代高足杯上则是青花龙纹。'],
 [13,'王府金工','帽顶要缝在帽子上，金镯的两个半圆靠什么扣合？','插销','丝线','帽顶有穿线孔。金镯一端是活页，另一端用插销。']
];
const crossRoom=i=>wingOf(CROSS_EXHIBITS[i][0]-6);
const linksIn=h=>primaryList(h).filter(i=>h===crossRoom(i));
function crossPage(id){
 const ids=linksIn(state.hall);
 if(!ids.includes(id))id=ids[0];
 if(id==null||editing||visiting)return;
 const [peer,title,question,correct,wrong,note]=CROSS_EXHIBITS[id];
 const options=shuffled([correct,wrong]);
 modal(title,HALLS[state.hall]+'　·　对照展',`<div class="dualArt">${[id,peer].map(i=>`<div>${itemArt(i)}<b>${itemLabel(i)}</b><small>${provenance(i)}</small></div>`).join('')}</div>
 <p class="compareAsk">${question}</p><div class="actions">${options.map(x=>`<button class="compareChoice">${x}</button>`).join('')}</div>
 <p id="compareNote" role="status"></p>`+(ids.length>1?button('下一组','paired:'+ids[(ids.indexOf(id)+1)%ids.length],'mini','right'):'') ,'','smallbox contrastShow');
 all('.compareChoice').forEach((el,k)=>el.onclick=()=>{
  const right=options[k]===correct;
  $('#compareNote').textContent=right?note:'再看看这两件展品。';
  if(right){el.classList.add('gold');reward();all('.compareChoice').forEach(b=>b.onclick=null)}
  else{el.disabled=true;chime(196)}
 })
}
function movePanel(focusId){
 if(!editing)return;
 const focus=focusId??($('.stockList')?+$('.stockList').dataset.top:(selected&&!inStudy(selected)&&!selected.startsWith('d')?+selected:null));
 const stock=ids().sort((a,b)=>Number(b===focus)-Number(a===focus));
 const rooms=[...HALLS.slice(0,state.halls), '库房'];
 const scroll=$('.stockList')?.scrollTop||0;
 const rows=stock.map(id=>{
  const h=state.placements[id].hall,link=crossRoom(id),match=link<state.halls;
  const [peer,title]=CROSS_EXHIBITS[id];
  const note=office().closed===areaOf(id)?'检修中 · 今天不接待':match?(h===link?'对照展 · '+title+'　+2 人':HALLS[link]+'可与'+itemLabel(peer)+'对照'):h<0?'已回库 · 保留等级':SITES[ITEMS[id].site].name;
  const tabs=rooms.map((name,j)=>{
   const dest=j<state.halls?j:-1;
   return `<button data-act="relocate:${id},${dest}" aria-pressed="${h===dest}" ${h===dest?'disabled':''}>${h===dest?'✓ ':''}${name}</button>`
  }).join('');
  return `<section class="stockItem"><div>${art(id)}<div><b>${itemLabel(id)}</b><small>${note}</small></div></div><div class="stockTabs">${tabs}</div></section>`
 }).join('');
 modal('展品调度',`布展预览　·　合展 ${exhibitions().length} 组 · 回库后停展`,
 `<div class="planTotals"><span>寻珍在展 ${publicIds().length}　库房 ${inHall(-1).length}</span><strong>${guestChange()}</strong></div>`+
 `<div class="stockList" data-top="${stock[0]}">${rows}</div>`+
 `<small class="loanRule">${state.halls===1?'集齐六件拓建云梦厅，即可跨厅调展':'专厅常设品留在原厅，调入品可在联展区查看'}</small>`+
 actions(button('继续布展','close','gold','ok')),'','dispatch');
 $('.stockList').scrollTop=scroll
}
function transfer(id,h){
 if(!editing||!earned(id)||!Number.isInteger(h)||h< -1||h>=state.halls)return;
 const p=state.placements[id],old=p.hall;if(old===h)return;
 p.hall=h;
 if(old>=0&&inHall(old).every(i=>state.placements[i].wide===undefined))autoPlace(old);
 if(h>=0){
  const peers=inHall(h).filter(i=>i!==id);
  if(peers.every(i=>state.placements[i].wide===undefined))autoPlace(h);
  else{
   // 保留其他展柜的手调位置，在空隙最大的标准位补展。
   const options=inHall(h).map((_,j)=>defaultPlace(peers.length+1,j));
   const score=q=>Math.min(...peers.map(i=>{
    const a=state.placements[i];return Math.hypot(a.x-q.x,(a.y-q.y)*.55)
   }));
   const slot=options.sort((a,b)=>score(b)-score(a))[0];
   delete p.arc;delete p.wide;Object.assign(p,slot)
  }
 }
 if(h===state.hall&&h>0)loanView=h;
 if(!inHall().length)loanView=-1;
 selected=h===state.hall?String(id):null;
 home()
}
// 每个展厅分别记住常设区和联展区的布光，色彩不作用于背景原画。
const lightKey=()=>state.hall+(onWall()?'wall':'loans');
const lampPlan=()=>state.lighting?.[lightKey()]||{mode:0,level:55,focus:null};
const validFocus=()=>lampPlan().mode===2&&displayed().includes(lampPlan().focus)?lampPlan().focus:null;
function setLamp(patch){
 const plans=state.lighting??={};
 plans[lightKey()]={...lampPlan(),...patch}
}
function lightsOn(){
 const plan=lampPlan(),level=plan.level*.01,target=validFocus();
 const mode=plan.mode===2&&target===null?0:plan.mode;
 main.style.setProperty('--output',String(level));
 main.style.setProperty('--lit',String(.86+level*.39));
 main.style.setProperty('--pool',String(.15+level*.55));
 for(const el of all('.piece')){
  const id=idFor(el.dataset.piece),focus=target===id;
  const fragile=[1,3,6,7,8,9,10,11].includes(id);
  el.setAttribute('data-light',focus?'focus':mode===1?'side':mode===2?'fill':'even');
  el.style.setProperty('--exposure',String(((id===0?1.2:1)+(focus?.11:mode===2?-.07:0))*(fragile?.98:1)));
 }
}
function startLights(){
 if(!editing)return;
 if(!displayed().length)return toast('当前没有开放展出的文物');
 lightSession={prior:JSON.stringify(state.lighting||{}),selected};
 if(lampPlan().mode===2&&validFocus()==null)setLamp({focus:displayed()[0]??null});
 home()
}
function lightingBar(){
 const p=lampPlan(),m=p.mode,which=validFocus();
 const pick=which??(selected&&!selected.startsWith('d')?idFor(selected):null);
 const names=['均匀柔光','斜侧光','重点照明'];
 const tip=which!==null?itemLabel(which)+' · 游客先问这件，点展品可换':m===2?'点一件在展文物设为主展':m===1?'侧光勾出器物的棱线与起伏':'均匀铺光，观察器形和色彩';
 $('#guide').innerHTML=`<span>${displayed().length?tip:'本区暂无在展文物'}</span>`;
 dock.innerHTML=`<div class="lightConsole">
 <div class="lightOptions">${names.map((n,i)=>`<button data-act="beam:${i}" aria-pressed="${m===i}">${icon(['sun','sideBeam','spot'][i],19)}${n}</button>`).join('')}</div>
 <label class="dimmer">${icon('sun',16)}<input type="range" min="0" max="100" value="${p.level}" aria-label="展品补光强度"><output>${p.level}%</output></label>
 <div class="lampButtons">${circle('undoLight','undo','撤销本次布光')}${button('完成','keepLight','gold','ok')}</div></div>`;
 const range=$('.dimmer input');
 range.oninput=()=>{setLamp({level:+range.value});$('.dimmer output').textContent=range.value+'%';lightsOn()};
 all('[data-act]', $('.lightOptions')).forEach((b,i)=>b.onclick=()=>{
  const focus=displayed().includes(pick)?pick:displayed()[0];
  setLamp({mode:i,focus:focus??null});home()
 })
}
function pickLight(k){
 const id=idFor(k);
 if(!displayed().includes(id))return toast('请选择一件开放展出的文物');
 setLamp({mode:2,focus:id});selected=k;home()
}
function editTools(){
 const entry=(k,name,ic,css='')=>button(name,k,css,ic);
 return `<div class="editbar curatorTools">
 ${entry('cancelEdit','取消','close','plainAction')}${entry('auto','自动规划','edit','autoKey')}${entry('themes','合展','themed','exhibitKey')}
 ${entry('light','布光','spot')}${entry('decor','设施','kiosk')}${entry('pull','调展','shift')}${entry('saveEdit','保存','ok','gold')}</div>`
}


// 旧存档中的通用物品和付费物品保留栏位、所有权及购入价格。
const BASIC_KITS={
 label:['图文展签','对照器形和出处，点展签读细节',0],
 audio:['语音导览','听本厅讲解，接待延长 10 秒',1],
 route:['导览图','按展位生成路线，点站点看文物',2]
};
const kitInfo=k=>BASIC_KITS[k]||[...GOODS[+k.slice(1)].slice(0,2),3];
function kitArt(k){
 const id=k.startsWith('g')?kitTarget(k):k==='label'?(validFocus()??displayed()[0]):null;
 const insert=id!=null&&(id!==2||k==='label');
 return `<i class="kitArt kit${kitInfo(k)[2]}" aria-hidden="true">${insert?'<i class="screenInlay">'+itemArt(id)+'</i>':''}</i>`
}
const kitOwned=k=>!!BASIC_KITS[k]||office().owned.includes(+k.slice(1));
const kitTarget=k=>k.startsWith('g')?GOODS[+k.slice(1)][3]:null;
const kitWorks=(h,k)=>kitTarget(k)===null?!!inventory(h).length:primaryList(h).includes(kitTarget(k));
const installed=(h,k)=>state.decor[h].some(d=>d.key===k);
const slotOrder=[0,3,1,2];
function normalizeKits(){
 for(const list of state.decor){
  const used=new Set();
  for(const d of list){
   if(d.key==='plant')d.key='label';
   if(d.key==='lantern')d.key='audio';
   if(!Number.isInteger(d.slot)||d.slot<0||d.slot>3||used.has(d.slot))d.slot=slotOrder.find(j=>!used.has(j));
   used.add(d.slot)
  }
 }
}
function kitSpot(h,key){
 return {key,slot:slotOrder.find(j=>!state.decor[h].some(d=>d.slot===j))}
}
function serviceScore(){
 let decor=0,extraDecor=0,duets=0;
 for(let h=0;h<state.halls;h++){
  const stock=inventory(h);
  if(!stock.length)continue;
  const installedHere=new Set(state.decor[h].map(d=>d.key));
  if(installedHere.has('label'))decor++;
  if(installedHere.has('route')&&stock.length>=2)decor++;
  for(const k of installedHere)if(k.startsWith('g')&&kitWorks(h,k))extraDecor++;
  duets+=linksIn(h).length*2
 }
 return {decor,extraDecor,duets}
}
function fitPanel(){
 if(!editing)return;
 const h=state.hall,list=state.decor[h];
 const tech=GOODS.slice(4).map((_,j)=>'g'+(j+4)).filter(k=>installed(h,k)||kitOwned(k)||primaryList(h).includes(kitTarget(k)));
 const kitRow=k=>{
  const [label,desc]=kitInfo(k),owned=kitOwned(k),fee=owned?0:GOODS[+k.slice(1)][2],target=kitTarget(k);
  const j=list.findIndex(d=>d.key===k);
  const effect=k==='label'?'有展品时 +1 人':k==='audio'?'开馆时生效':k==='route'?'两件起 +1 人':kitWorks(h,k)?'同厅展出 +1 人':'需同厅展出'+itemLabel(target);
  return `<div class="kitRow ${j!==-1?'hasKit':''}">${kitArt(k)}<div><b>${label}</b><p>${desc}</p><small>${effect}</small></div>`+
   (j!==-1?button('收起','stow:'+j,'mini'):button(owned?'放置':`${money(fee)} 购置`,'put:'+k,'mini '+(owned?'kitPlace':'gold')))+`</div>`
 };
 modal('展陈设施',`${HALLS[h]}　·　${list.length}/4　·　${state.gold} 金币`,
 `<div class="kitList">${Object.keys(BASIC_KITS).map(kitRow).join('')}
 ${tech.length?`<div class="line kitHdr"><b>专题互动台</b><small>购入后全馆可用</small></div>${tech.map(kitRow).join('')}`:''}</div>`+
 `<small class="kitFoot">拖动设施换位，保存布展后点设施体验</small>`,'','smallbox fitPanel')
}
function installKit(k){
 const h=state.hall,list=state.decor[h],w=office();
 if(!editing||(!BASIC_KITS[k]&&!/^g[4-9]$/.test(k)))return;
 if(installed(h,k))return toast('本厅已有这套设施');
 if(list.length>=4)return toast('四处展位已满，请先收起一件设施');
 if(!kitOwned(k)){
  const id=+k.slice(1),price=GOODS[id][2];
  if(state.gold<price)return toast(`还差 ${price-state.gold} 金币`);
  state.gold-=price;w.owned.push(id);announce('购入'+GOODS[id][0]+'，花费 '+price+' 金币。')
 }
 list.push(kitSpot(h,k));selected=null;closePanel();home();chime(784);toast(`已放置${kitInfo(k)[0]} · ${guestChange()}`)
}
function useKit(key){
 const h=state.hall;
 if(planner||visiting||!installed(h,key))return;
 if(editing)return fitPanel();
 if(!kitWorks(h,key))return toast(kitTarget(key)===null?'先在本厅安排展品':'请在本厅展出'+itemLabel(kitTarget(key)));
 if(key.startsWith('g')){
  const id=kitTarget(key);
  modal(kitInfo(key)[0],HALLS[h]+'　·　互动演示','<div id="talkStage"></div>','','kioskDemo');
  presentCard(id,[],'',()=>{closePanel();chime(784)},true);
  return
 }
 readStation(key)
}
function showKits(){
 const list=state.decor[state.hall],stage=$('#fitments'),busy=!list.length;
 if(busy){stage.innerHTML='';return}
 stage.innerHTML=Array.from({length:4},(_,slot)=>{
  const j=list.findIndex(d=>d.slot===slot),k=list[j]?.key;
  if(!k)return `<div data-home="${slot}" class="bay freeBay"></div>`;
  const name=kitInfo(k)[0],online=kitWorks(state.hall,k);
  return `<div data-home="${slot}" class="bay"><button data-piece="d${j}" class="floorKit ${online?'':'sleeping'}" title="${name}" ${visiting?'disabled':''} aria-label="${name}${editing?' · 拖动换位或点按管理':''}">${kitArt(k)}<strong>${online?name:'待展 · '+name}</strong></button></div>`
 }).join('');
 const bays=all('.bay',stage);
 all('.floorKit',stage).forEach(el=>{
  const obj=list[+el.dataset.piece.slice(1)];
  let hand=null,swapped=false;
  el.onclick=e=>{if(!swapped||e.detail===0)useKit(obj.key);swapped=false};
  el.onpointerdown=e=>{
   if(!editing||lightSession||planner||e.button>0)return;
   swapped=false;el.setPointerCapture(e.pointerId);hand={id:e.pointerId,x:e.clientX,y:e.clientY}
  };
  el.onpointermove=e=>{
   if(hand?.id!==e.pointerId)return;
   const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
   if(Math.hypot(dx,dy)<6&&!swapped)return;
   swapped=true;stage.classList.add('shiftKit');el.style.transform=`translate(${dx}px,${dy}px)`;el.parentElement.style.zIndex='3';
   const distance=bays.map(node=>{const r=node.getBoundingClientRect();return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)});
   const min=Math.min(...distance);
   hand.to=min<Math.max(45,bays[0].getBoundingClientRect().width)?distance.indexOf(min):-1;
   bays.forEach((b,i)=>b.classList[i===hand.to?'add':'remove']('readyBay'))
  };
  el.onpointercancel=el.onpointerup=e=>{
   if(hand?.id!==e.pointerId)return;
   const dest=hand.to;hand=null;
   if(!swapped)return;
   if(e.type!=='pointercancel'&&dest>=0){
    const other=list.find(d=>d.slot===dest);if(other)other.slot=obj.slot;obj.slot=dest
   }
   showKits()
  }
 })
}
// 从实际展柜坐标搜索从入口或主展出发的短路线，至多检查 6! 条路径。
function stationRoute(){
 const view=$('#scene').getBoundingClientRect(),wide=view.width>=1.7*view.height;
 const settings=state.itinerary?.[lightKey()]||{};
 const row=displayed(),size=onWall()?6:inHall().length;
 const list=row.map(i=>{
  const p=i<6?state.placements[i]:wingObject(i-6);
  const [x,y]=wide&&size>=4&&p.arc?p.arc:[p.x,p.y];
  return {id:i,x:9+x*.82,y:10+y*.98}
 });
 const start={x:settings.right?100:0,y:0},first=list.find(p=>p.id===settings.first);
 const cost=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*(wide?.26:.55));
 let shortest=Infinity,order=[];
 function search(prev,left,trail,length){
  if(length>=shortest)return;
  if(!left.length){order=trail;shortest=length;return}
  for(const next of left)search(next,left.filter(v=>v!==next),[...trail,next],length+cost(prev,next))
 }
 if(first)search(first,list.filter(v=>v!==first),[first],0);
 else search(start,list,[],0);
 return order
}
function readStation(key,start){
 const path=stationRoute(),map=key==='route',spoken=key==='audio';
 if(!path.length)return toast('本区暂无在展文物，请切换展区');
 let i=Math.max(0,path.findIndex(p=>p.id===(start??(map?null:validFocus()))));
 let voice=null;
 modal(kitInfo(key)[0],HALLS[state.hall]+(state.hall&& !onWall()?' · 联展区':''),'<div id="station"></div>','','smallbox stationCard');
 const zone=$('#station');
 function stopVoice(){
  if(voice){voice.onend=voice.onerror=null;window.speechSynthesis?.cancel();voice=null}
 }
 cleanup=stopVoice;
 function show(){
  stopVoice();
  const id=path[i].id;
  const fact=OBSERVATIONS[id],detail=id<6?FACTS[id]:WING_ITEMS[id-6][6][1][4];
  const line=spoken?detail:fact;
  zone.innerHTML=(map?`<div class="floorPlan"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${path.map(p=>p.x+','+p.y).join(' ')}" fill="none" stroke="#edc48a" stroke-width=".7" stroke-dasharray="2 2"/></svg>`+
   path.map((p,j)=>`<button class="mapPoint" aria-pressed="${i===j}" style="left:${p.x}%;top:${p.y}%" aria-label="第${j+1}站 ${itemLabel(p.id)}">${itemArt(p.id)}<b>${j+1}</b></button>`).join('')+`</div>`:
   `<div class="kitObject">${itemArt(id)}</div>`)+
   `<div class="stationName"><h2>${stockLabel(id)}</h2><small>${provenance(id)}</small></div>
   <p>${line}</p>
   <div class="stationControls">${path.length>1?circle('kitPrev','left','上一件'):''}
   ${spoken?button('播放讲解','playGuide','gold','sound'):button('看细节',id<6?'look:'+id:'specimen:'+(id-6),'gold','book')}
   ${path.length>1?circle('kitNext','right','下一件'):''}</div>
   <small class="trackNo">第 ${i+1} / ${path.length} ${map?'站':'件'}</small>`;
  all('.mapPoint').forEach((b,j)=>b.onclick=()=>{i=j;show()});
  if(path.length>1){
   $('[data-act=kitPrev]').onclick=()=>{i=(i+path.length-1)%path.length;show()};
   $('[data-act=kitNext]').onclick=()=>{i=(i+1)%path.length;show()}
  }
  if(spoken){
   const play=$('[data-act=playGuide]');
   play.onclick=()=>{
    if(voice){stopVoice();play.textContent='播放讲解';return}
    const fail=()=>{voice=null;play.textContent='重试朗读';toast('设备暂时无法朗读，可直接看展签')};
    if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined')return fail();
    try{
     voice=new SpeechSynthesisUtterance(stockLabel(id)+'。'+line);
     voice.lang='zh-CN';voice.rate=.95;voice.onend=()=>{voice=null;play.textContent='再听一次'};voice.onerror=fail;
     play.textContent='停止播放';window.speechSynthesis.speak(voice)
    }catch{fail()}
   };
   play.onclick()
  }
 }
 show()
}

