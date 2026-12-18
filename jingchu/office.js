// 每次闭馆推进一天。排班、工程和委托均使用同一份本地存档。
function freshOffice(){
 return {news:[],crew:{},age:[0,0,0,0],closed:-1,levels:{},labels:{},job:null,answered:null,owned:[],floors:[0,0,0]};
}
const office=()=>state.office,areaOf=i=>NOTES[i].area,zoneName=z=>ZONES[z][0]+' · '+ZONES[z][1];
const inZone=z=>ids().filter(i=>!stored(i)&&areaOf(i)===z);
const publicIds=()=>ids().filter(i=>!stored(i)&&areaOf(i)!==office().closed);
const levelOf=i=>office().levels[i]||1;
const activeWorker=(i,z)=>office().crew[i]===z&&z!==office().closed;
const overdue=z=>office().age[z]>=4&&!activeWorker(2,z);
const opBtn=(label,act,css='',ic='')=>button(label,'op:'+act,css,ic);
const money=n=>`${icon('coin',15)} ${n}`;
const linkSource=i=>`<a href="${NOTES[i].site}" target="_blank" rel="noopener noreferrer">${NOTES[i].source} ↗</a>`;
function announce(msg,day=state.day+1){
 const list=office().news;
 list.unshift([day,msg]);if(list.length>32)list.length=32
}
function dailyItem(){
 const open=publicIds();
 if(!open.length)return null;
 if(open.includes(office().answered))return office().answered;
 return open[state.day%open.length]
}
function forecast(){
 const w=office(),cards=publicIds(),today=dailyItem(),study=today!==null&&today===w.answered?2:0;
 let staff=0,delay=0;
 ZONES.forEach((_,z)=>{
  if(w.closed===z||!inZone(z).length)return;
  if(activeWorker(0,z))staff+=inZone(z).length+(today!==null&&areaOf(today)===z?2:0);
  if(overdue(z))delay++;
 });
 const learned=cards.filter(i=>levelOf(i)===3).length;
 const floorBonus=w.floors.filter((f,h)=>f&&h<state.halls&&inventory(h).length).length;
 const {decor,extraDecor,duets}=serviceScore();
 const active=exhibitions().filter(t=>t.ids.every(i=>cards.includes(i)));

 const baseGuests=RULES.baseVisitors+cards.length*RULES.perObject+(state.halls-1)*RULES.perRoom;
 const pairs=routeBonus(cards),readers=studyBonus();
 const guests=cards.length||state.halls>1?baseGuests+pairs+readers+active.length+decor+staff+study+learned+floorBonus+extraDecor+duets-delay:0;
 return {guests,pairs,readers,base:guests*RULES.ticket,active,decor,cards,staff,delay,learned,study,extraDecor,floorBonus,duets,today,closed:w.closed}
}
// 轮到同一件展品时换一个问题。选项只描述游戏里的导览操作。
const MAIL=[
 ['摄影师想拍出这件青铜器最特别的组合，画面里要留下什么？',['只拍脚下的底板','让鹿角和鹤身同时入镜'],1,'有鹿角，也有鹤的长腿和长喙。两种动物组成了一件青铜器。','试着从头到脚看一遍。'],
 ['馆员要把二十八宿分成四组，给每组做同样多的名字牌。每组几张？',['七张','四张'],0,'东、北、西、南各有七宿。游戏里每接通一条星路，就点亮其中一组。','回想星路上方那排星宿名。'],
 ['模型师要还原编钟全貌，钟架上的钟分几层？',['三层','一层'],0,'全套 65 件分在三层，钟架转了个弯。导览小游戏简化了这个大场面。','注意看展品上横梁的层次。'],
 ['一份简册散开了。哪幅示意图适合讲解「一枚简」？',['一整本装订的纸书','一片细长的竹片'],1,'一枚简是一片细长的书写材料。多枚编联在一起，就能组成简册。','看看每一枚简之间的缝隙。'],
 ['摄影师想让观众看出「四爱」，还缺哪张照片？',['绕到瓶身背面再拍','只拍瓶口俯视图'],0,'四幅故事环绕瓶腹，正面一张照片看不全。转动展示能让人看到更多。','回想「转瓶合纹」最后一步。'],
 ['小小策展人要给宝石配色，顶端该留哪种颜色？',['深蓝色','淡黄色'],1,'这颗蓝宝石是淡黄色的。名字给了我们线索，观察实物又带来新的发现。','帽顶最高处是哪一抹颜色？']
];
function mailFor(id){
 const n=NOTES[id];
 if(!n||!(office().rounds?.[id]%2))return n;
 const [question,pick,key,why,clue]=MAIL[id];
 return {...n,question,pick,key,why,clue}
}
function showFinding(i){
 const mark=NOTES[i],second=office().rounds?.[i]%2;
 if(i===2&&!second)return `<div class="echoKeys">${opBtn('正鼓','tone-0','mini')}${opBtn('侧鼓','tone-1','mini')}</div>`;
 if(i===4)return `<div class="echoKeys">${opBtn('转过来看看','spin-0','mini','right')}</div>`;
 if(i===1)return `<div class="miniStars">${[...RULES.stars[0].names].map(s=>`<i>${s}</i>`).join('')}</div>`;
 return `<small>${second?mark.title:mark.spot+' · '+mark.title}</small>`
}
function completeOfficeDay(t,pay){
 const visitNote=t.study?mailFor(t.today).why:'';
 if(t.today!=null){
  office().rounds??={};
  office().rounds[t.today]=(office().rounds[t.today]||0)+1
 }
 const w=office(),events=[];
 const log=msg=>{announce(msg,state.day);events.push(msg)};
 if(t.guests)announce(`接待 ${t.guests} 位观众，收入 ${pay} 金币。`,state.day);
 if(t.study)log('研学团带走的发现　'+visitNote);
 for(const id of t.cards){
  if(levelOf(id)===2&&w.labels[id]&&(t.played.includes(id)||activeWorker(1,areaOf(id)))){
   w.levels[id]=3;
   log(`「${ITEMS[id].short}」讲笺已收录，达到 L3。以后展出时多吸引 1 人。`);
  }
 }
 if(w.job!==null){
  const id=w.job;w.levels[id]=2;w.job=null;
  log(`${ITEMS[id].short}保护档案完成。${NOTES[id].clue}`);
 }
 ZONES.forEach(([label],z)=>{
  if(w.closed===z||activeWorker(2,z)){
   w.age[z]=0;
   if(w.closed===z)log(`${label}检修完成，明日恢复开放。`);
  }else if(inZone(z).length){
   w.age[z]=Math.min(5,w.age[z]+1);
   if(w.age[z]===4)log(`${label}展柜待巡检，可派展务员或安排停展一天。`);
  }
 });
 if(!w.volume&&ids().filter(i=>levelOf(i)===3).length===6){w.volume=true;log('六篇讲笺集齐，馆长的《荆楚六珍》已成卷。');events.unshift(events.pop())}
 w.closed=-1;w.answered=null;
 return events
}
function dayReport(t,events){
 const rows=[['专厅细读',t.readers],['双印',t.pairs],['主题合展',t.active?.length],['展签与导览图',t.decor],['对照展',t.duets],['主题地板',t.floorBonus],['专题互动台',t.extraDecor],['讲解员',t.staff],['研学团',t.study],['讲笺',t.learned],['待巡检',-t.delay]];
 const detail=rows.filter(([,n])=>n).map(([s,n])=>s+(n>0?' +':' ')+n).join('　');
 return `<p class="note">门票 ${t.base} 金币 · 每人 ${RULES.ticket} 金币${detail?'<br>客流　'+detail:''}</p>`+
 (events.length?`<div class="dayNews"><b>闭馆快讯</b>${events.slice(0,3).map(e=>`<p>${e}</p>`).join('')}${events.some(e=>e.includes('档案完成'))?opBtn('去选展签','lab','mini','book'):events.some(e=>e.includes('讲笺'))?opBtn('翻阅讲笺','book','mini','book'):''}</div>`:'');
}
function officeHome(){
 const w=office(),id=dailyItem(),busy=editing||visiting;
 const waiting=ids().find(i=>levelOf(i)===2&&!w.labels[i]);
 const alert=w.closed>=0?`${ZONES[w.closed][0]}检修 · 今日停展`:w.job!==null?`${ITEMS[w.job].short} · 保护中`:
  waiting!==undefined?ITEMS[waiting].short+' · 待选展签':ZONES.some((_,z)=>overdue(z))?'有展柜待巡检':!count()?'馆讯 · 排班':id===w.answered?'研学团已预约':`${ITEMS[id].short} · 有人提问`;
 $('#officeDoor').innerHTML=busy?'':opBtn(`<span>馆长室</span><small>第 ${state.day+1} 天 · ${alert}</small>`,'news','dailyDoor','book');
 $('#newFloor').innerHTML=floorPattern(w.floors[state.hall]);
}
function pieceBadge(id){
 const w=office(),lv=levelOf(id);
 const label=areaOf(id)===w.closed?'停展':w.job===id?'保护中':lv>1?'L'+lv:'';
 return label?`<em class="levelTag">${label}</em>`:''
}
function room(title,content,tab='news',back=''){
 const tabs=[['news','馆讯'],['zone','分区'],['staff','员工'],['lab','文保'],['shop','营造']];
 modal(title,`馆长室　·　第 ${state.day+1} 天　·　${state.gold} 金币`,
 `<nav class="officeTabs" aria-label="馆长室">${tabs.map(([k,name])=>opBtn(name,k,k===tab?'active':'')).join('')}</nav>${content}`,back?'op:'+back:'','bureau');
}
function newsPage(long=false){
 const w=office(),t=forecast(),id=t.today,n=mailFor(id),finished=t.study>0;
 const logs=w.news.slice(0,long?32:1);
 const note=long?'':n?`<div class="todayBox">
  <div class="newsCover">${finished&&id===4?'<div class="snapVase">'+vessel()+'</div>':art(id)}<div><em>${ZONES[n.area][0]} · ${ITEMS[id].short}</em>${finished?showFinding(id):''}</div></div>
  <div><small>${finished?'明白了！研学团 +2 人':'今日来信'}</small>
  <h3>${finished?n.title:n.question}</h3>
  ${finished?`<p>${n.why}</p>${linkSource(id)}`:n.pick.map((s,j)=>opBtn(s,'reply-'+id+'-'+j,'opChoice')).join('')+'<p id="opFeedback" role="status"></p>'}</div></div>`:
  `<div class="dayNews"><b>${t.guests?'专厅开放':allStored()?'藏品已回库':count()?'展柜检修中':'第一封来信'}</b><p>${t.guests?'常设展厅可接待参观，调展后可恢复寻珍导览。':allStored()?'从展品调度中选一件上展。':count()?'全区停展 · 可闭馆整备':'先带回一件文物，就能开馆迎客。'}</p></div>`;
 const pending=ids().find(i=>levelOf(i)===2&&!w.labels[i]);
 const tomorrow=w.job!==null?`${ITEMS[w.job].short}保护中，闭馆交档。`:
 (ZONES.some((_,z)=>overdue(z))?'展柜待巡检。可安排展务员值班或让对应分区休整。':
 !Object.keys(w.crew).length&&state.gold>=56?'可以招募第一位讲解员，安排到今天的来访区。':'');
 const sub=long?'':`<div class="openStrip"><div><b>${t.guests?'预计 '+t.guests+' 人 · 门票 '+t.base+' 金币':count()?'全馆暂未开放':'等待新藏品'}</b>
 <small>${w.closed>=0?ZONES[w.closed][0]+'检修，今日停展。':tomorrow||''}</small></div>
 ${count()?(t.guests?button('开馆迎客','visit','gold'):allStored()?button('从库房上展','manageStock','gold'):opBtn('闭馆整备','rest','gold')):button('出发考古','map','gold')}</div>`;
 room(long?'馆讯存档':'荆楚馆讯',note+sub+
 (!long&&pending!==undefined?opBtn(`${art(pending)}<div><b>保护档案已交付</b><small>为${ITEMS[pending].short}选一句展签</small></div><em>去看看 ›</em>`,'inspect-'+pending,'row workDue'):'')+
 `<section class="journal"><div class="line"><b>${long?'最近动态':'馆内动态'}</b>${!long&&logs.length?opBtn('看往期','history','mini'):''}</div>
 ${logs.length?logs.map(([d,msg])=>`<div><time>第 ${d} 天</time><span>${msg}</span></div>`).join(''):'<p>东湖序厅落成。这里将记录馆里的变化。</p>'}</section>`,'news',long?'news':'')
 if(!long&&finished&&id===4)decorateVase([1,1,1])
}
function zonePage(){
 const w=office(),t=forecast();
 const cards=ZONES.map(([side,title,subject,color],z)=>{
  const items=inZone(z),closed=w.closed===z,team=CREW.filter((_,i)=>w.crew[i]===z),on=activeWorker(2,z);
  const status=!items.length?(ids().some(i=>areaOf(i)===z)?'已回库':'待入藏'):closed?'暂停营业':on?'巡检值守':overdue(z)?'待巡检 −1人':'开放中';
  return `<section class="district ${closed?'stopped':''}" style="--district:${color}">
   <div class="line"><b>${side} · ${title}</b><small>${status}</small></div>
   <div class="districtArt">${NOTES.map((n,i)=>n.area===z?`<div class="${earned(i)&&!stored(i)?'':'dimItem'}">${art(i)}<small>${ITEMS[i].short}</small></div>`:'').join('')}</div>
   <p>${items.length?(team.length?team.map(a=>a[0]).join('、')+(closed?' · 休整':'值班'):'馆长兼顾'):'待寻回 · '+subject}</p>
   <div class="line">${items.length?`<small>${closed?'闭馆后重开':on?'有人巡检':`连续开放 ${w.age[z]>=4?'4+':w.age[z]} 天`}</small>${opBtn(closed?'取消检修':'检修一天','repair-'+z,'mini')}`:button('考古地图','map','mini','map')}</div></section>`;
 }).join('');
 room('四区值守',`<p class="brief">四天一巡检 · 检修当天停展</p><div class="sectorGrid">${cards}</div>
 <div class="openStrip"><b>${t.cards.length+6*(state.halls-1)} 件在展 · ${t.guests} 位游客</b>${opBtn('安排员工','staff','mini')}${t.guests?button('开馆','visit','gold'):count()?allStored()?button('从库房上展','manageStock','gold'):opBtn('闭馆整备','rest','gold'):button('考古','map','gold')}</div>`,'zone')
}
function crewPage(){
 const w=office(),roles=['引客','代讲','巡检','修复'];
 room('招募与排班',`<div class="dutyHeader">拖头像到展区 · 换区免费</div>
 <div class="dutyGrid">${CREW.map(([name,role,cost],i)=>{
  const pos=w.crew[i];
  return `<button data-staff="${i}" data-act="op:choose-${i}" class="staffToken" aria-label="${role}${name} ${pos===undefined?'招募'+cost+'金币':'调配'}">
   ${portrait(i)}<b>${name}</b><small>${roles[i]}</small><em>${pos===undefined?money(cost):ZONES[pos][0]+' ›'}</em>
  </button>`
 }).join('')}</div>
 <div class="dropZones">${ZONES.map(([name,title,,color],z)=>{
  const staff=CREW.map((r,i)=>w.crew[i]===z?portrait(i):'').join('');
  return `<div data-zone="${z}" class="${inZone(z).length?'':'vacant'}" style="--zone:${color}">
  <b>${name} · ${title}</b><div>${staff||inZone(z).map(art).join('')||'未开放'}</div>${w.closed===z?'<small>检修</small>':''}</div>`
 }).join('')}</div><small id="shiftStatus">拖入即招募　·　点头像查看能力</small>`,'staff');
 let drag,skip;
 const boxes=all('[data-zone]');
 const dest=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-zone]');
 all('[data-staff]').forEach((el,i)=>{
  el.onclick=e=>{if(skip&&e.detail!==0){e.preventDefault();e.stopPropagation()}skip=false};
  el.onpointerdown=e=>{
   if(drag||e.button>0)return;
   skip=false;el.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId};
   $('#shiftStatus').textContent=CREW[i][3]
  };
  el.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!skip&&Math.hypot(dx,dy)<9)return;
   skip=true;
   const svg=$('.staffArt',el);
   svg.style.transform=`translate(${dx}px,${dy}px) scale(1.12)`;
   el.classList.add('moving');
   const box=dest(e);
   boxes.forEach(b=>b.classList[b===box?'add':'remove']('landing'));
   if(box)$('#shiftStatus').textContent=inZone(+box.dataset.zone).length?`${CREW[i][0]} → ${ZONES[+box.dataset.zone][0]} · ${w.crew[i]===undefined?'−'+CREW[i][2]+' 金币':'免费'}`:'此区尚无藏品'
  };
  el.onpointerup=el.onpointercancel=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const target=skip&&dest(e);
   drag=null;el.classList.remove('moving');$('.staffArt',el).style.transform='';
   boxes.forEach(b=>b.classList.remove('landing'));
   if(e.type==='pointercancel'||!target)return;
   if(!inZone(+target.dataset.zone).length){toast('此区尚无藏品');return}
   officeAction('post-'+i+'-'+target.dataset.zone)
  }
 })
}
function assignPage(i){
 const [name,role,cost,desc]=CREW[i],w=office(),hired=w.crew[i]!==undefined;
 room(hired?'调整排班':'选择工作区',`<div class="introStaff">${portrait(i)}<div><b>${name}　·　${role}</b><p>${desc}</p></div></div>`+
 ZONES.map(([side,title],z)=>{
  const items=inZone(z);if(!items.length)return '';
  const where=w.crew[i]===z?'当前值守':w.closed===z?'今日停展':dailyItem()!==null&&z===areaOf(dailyItem())?'今日来访':'';
  return opBtn(`<div><b>${side} · ${title}</b><small>${items.map(id=>ITEMS[id].short).join('、')}　${where}</small></div><em>${hired?'派驻 ›':'招募 '+cost+' 金币'}</em>`,'post-'+i+'-'+z,'row');
 }).join('')+(!count()?'<p>先寻回文物，才有可以派驻的区域。</p>':'')+
 (i===3&&w.job!==null?'<p class="brief">已有委托进行中，交档后可调整专家工作区。</p>':''),'staff','staff')
}
function labStage(id){
 const lv=levelOf(id);
 return lv===3?'L3 · 讲笺成卷':lv===2?office().labels[id]?'L2 · 待讲解':'L2 · 写展签':office().job===id?'保护中 · 闭馆交档':'L1 · 待细读'
}
function labPage(){
 const w=office(),master=ids().filter(i=>levelOf(i)===3).length;
 room('保护修复室',`<div class="line labTitle"><b>馆长讲笺　${master} / 6</b>${opBtn('翻阅讲笺','book','mini','book')}</div>
 <p class="brief">L1 入藏 → L2 细读 → L3 传讲 · 模拟文保</p>
 <div class="collection">${ITEMS.map((it,id)=>button(`${art(id)}<b>${it.short}</b><small>${earned(id)?labStage(id):'尚未入藏'}</small>`,earned(id)?'op:inspect-'+id:'map','tile '+(earned(id)?'':'missing'))).join('')}</div>
 <div class="openStrip"><div><b>${w.crew[3]===undefined?'可单次委托或招募驻馆专家':'驻馆专家 · '+ZONES[w.crew[3]][0]}</b><small>${w.job!==null?ITEMS[w.job].short+'正在保护，闭馆后交档。':'每次委托一件，展厅用数字替身讲解。'}</small></div>${w.job!==null?button('开馆','visit','gold'):opBtn('文保专家','choose-3','mini')}</div>
 <p class="note"><a target="_blank" rel="noopener noreferrer" href="https://whlyw.cq.gov.cn/zwgk_221/fdzdgknr/lzyj/gjbwgz/201504/t20150414_9152076.html">为什么修复前后要留记录？查阅《博物馆藏品管理办法》 ↗</a></p>`,'lab')
}
function protectionFee(id){return office().crew[3]===areaOf(id)?28:78}
function inspectPage(id){
 if(!earned(id))return;
 const w=office(),n=NOTES[id],lv=levelOf(id),fee=protectionFee(id);
 const spotted=w.observed?.[id],ready=w.labels[id],work=w.job===id;
 const marker=(pos,j)=>`<button class="spotlight" style="${leader(id,...pos)}" data-act="op:zoom-${id}-${j}" aria-label="观察${j?n.other:n.spot}">${icon('plus',18)}</button>`;
 const picture=`<div><div class="studyPic">${art(id)}${lv===1&&!spotted?marker(n.xy,0)+marker(n.alt,1):''}</div><small>${ZONES[n.area][0]}　·　${labStage(id)}</small></div>`;
 let task='';
 if(lv===1&&!spotted)task=`<small>第一步 · 留下原貌记录</small><h3>请找到${n.spot}</h3><p>点金线标记。</p><p id="opFeedback" role="status"></p>`;
 else if(lv===1){
  const busy=w.job!==null;
  task=`<small>${work?'正在保护修复':'观察记录 · '+n.spot}</small><h3>${n.title}</h3><p>${n.clue}</p>
   <p class="record">专家方案　${n.work}</p>`+
   (busy?`<p>${ITEMS[w.job].short}的保护工作正在进行，闭馆交档后可继续委托。</p>${button('开馆迎客','visit','gold')}`:
    `${opBtn(`委托专家 · ${fee} 金币`,'commission-'+id,'gold')}<small>${fee===28?'本区驻馆专家接手':'驻馆专家派到本区后仅需 28 金币'}，一天交档。</small>`);
 }else if(lv===2&&!ready){
  task=`<small>保护档案已完成 · 选一句展签</small><h3>${n.prompt}</h3><p>${n.clue}</p><p class="record">文保记录　${n.work}</p>
  ${n.labels.map((label,j)=>opBtn(label,'label-'+id+'-'+j,'opChoice')).join('')}<p id="opFeedback" role="status"></p>`;
 }else if(lv===2){
  task=`<small>展签定稿 · 等待分享</small><h3>${n.labels[n.match]}</h3><p>${n.reason}</p>
   <p class="record">${w.closed===n.area?'本区检修中，重开后再讲解。':activeWorker(1,n.area)?'研学老师已排班，本轮闭馆时可收录讲笺。':'开馆后点「亲自导览」，演示这张卡并完成接待。也可以派研学老师来代讲。'}</p>
   ${w.closed===n.area?opBtn('查看分区','zone','gold'):button('开馆迎客','visit','gold')}`;
 }else{
  task=`<small>馆长讲笺 · 已收录</small><h3>${n.title}</h3><p>${n.clue}</p><p>${n.reason}</p><p class="record">${n.takeaway}</p>${opBtn('翻阅讲笺','book','gold','book')}`;
 }
 room(ITEMS[id].short,`<div class="study">${picture}<div class="studyText">${task}</div></div>
 <div class="openStrip">${linkSource(id)}${button('对照实拍','compare:'+id,'mini')}${button('文物自述','story:'+id,'mini','book')}</div>`,'lab','lab')
}
function notebook(){
 const list=ids().filter(i=>levelOf(i)===3);
 room(list.length===6?'荆楚六珍':'馆长讲笺',`<p class="brief">已收录 ${list.length} / 6　·　每收录一篇，该文物在展时多吸引 1 人。</p>`+
 (list.length?list.map(i=>`<div class="leaf">${art(i)}<div><small>${ITEMS[i].short}　·　${ITEMS[i].era}</small><h3>${NOTES[i].title}</h3><p>${NOTES[i].takeaway}</p>${linkSource(i)}</div></div>`).join(''):'<div class="dayNews">先为一件文物建立保护档案，选好展签，再讲给游客听。第一张讲笺就会出现在这里。</div>')+actions(opBtn('回保护修复室','lab','gold')),'lab','lab')
}
function shopPage(h=state.hall,tab=0){
 const w=office();
 const owned=i=>!i||w.owned.includes(i);
 const floor=tab===0;
 const info=floor?'买下后可在任意展厅换铺。有展品的厅换上新地板，每天多来 1 人。':'展品与互动台同厅，每台多来 1 人。点展厅里的设备就能体验。';
 const rooms=HALLS.slice(0,state.halls).map((s,i)=>opBtn(s,'shop-'+i+'-'+tab,'mini '+(i===h?'active':''))).join('');
 const goods=GOODS.map(([title,text,cost,id],i)=>{
  if((i<4)!==floor)return '';
  const same=floor&&w.floors[h]===i,stock=owned(i);
  const preview=floor?`<div class="floorSwatch">${floorPattern(i)||`<div class="panorama light${h}"></div>`}</div>`:kitArt('g'+i);
  const btn=!floor&&installed(h,'g'+i)?'<small>本厅已布置</small>':same?'<small>本厅使用中</small>':opBtn(stock?(floor?'换铺':'安装'):`${money(cost)} ${floor?'换铺':'安装'}`,'buy-'+h+'-'+i,'mini '+(stock?'':'gold'));
  return `<section class="good"><div class="product">${preview}</div><h3>${title}</h3><p>${text}</p>${floor?'':'<small>'+(kitWorks(h,'g'+i)?'同厅展出 +1 人':'需展出'+ITEMS[id].short)+'</small>'}${btn}</section>`;
 }).join('');
 room('展厅营造',`<div class="switches">${rooms}</div>
 <div class="line retail"><div>${opBtn('地板','shop-'+h+'-0',floor?'active':'')}${opBtn('互动台','shop-'+h+'-1',floor?'':'active')}</div>${count()?opBtn('调整位置','arrange-'+h,'mini','edit'):''}</div>
 <p class="brief">${info}</p><div class="goodsGrid">${goods}</div><div class="note">购买后全馆通用，收起后可重新布置。</div>`,'shop')
}
function buyItem(h,i){
 const w=office(),[title,,cost]=GOODS[i],owned=!i||w.owned.includes(i),list=state.decor[h];
 if(i>=4&&installed(h,'g'+i))return toast('本厅已经装好这台设备');
 if(i>=4&&list.length>=4)return toast('本厅四处展位已满，可先收起一件设施');
 if(!owned&&state.gold<cost)return toast(`还差 ${cost-state.gold} 金币，先去开馆迎客吧`);
 if(!owned){state.gold-=cost;w.owned.push(i)}
 state.hall=h;
 if(i<4)w.floors[h]=i;
 else{
  list.push(kitSpot(h,'g'+i))
 }
 const message=`${HALLS[h]}${i<4?'换铺':'添置'}「${title}」${owned?'':'，花费 '+cost+' 金币'}。`;
 announce(message);save();closePanel();home();chime(780);toast(message)
}
function restDay(){
 if(canHost()||!count()||office().closed<0)return;
 state.day++;
 const events=completeOfficeDay({cards:[],played:[],guests:0},0);
 save();home();modal('检修完成','闭馆整备　·　第 '+state.day+' 天',`<p>今天没有售票，馆藏和账户余额不受影响。</p><div class="dayNews">${events.map(e=>`<p>${e}</p>`).join('')}</div>`+actions(opBtn('查看馆讯','news'),button('开馆迎客','visit','gold')),'','smallbox')
}
function officeAction(arg){
 if(editing||visiting)return;
 const [action,...values]=arg.split('-'),[i,j]=values.map(Number),w=office(),n=action==='reply'?mailFor(i):NOTES[i];
 function update(refresh,msg=''){
  if(msg)announce(msg);
  save();home();refresh();if(msg)toast(msg)
 }
 switch(action){
  case 'news':return newsPage();
  case 'tone':chime(i?329.63:261.63,1.4,0,.13);return;
  case 'spin':{
   const face=wrapFace(i+2);
   decorateVase([face,face,face]);
   $('.echoKeys').innerHTML=opBtn(VIEWS[face][1],'spin-'+(i+1),'mini','right');
   return
  }
  case 'history':return newsPage(true);
  case 'reply':
   if(i!==dailyItem()||w.answered===i)return;
   if(j!==n.key){$('#opFeedback').textContent=n.clue+' 再试一下。';return}
   w.answered=i;
   if(i===2&&!(w.rounds?.[i]%2)){chime(261.63,1.2);chime(329.63,1.4,.65)}else chime(880);
   return update(newsPage,'研学团预约成功，今天多来两位游客。');
  case 'zone':return zonePage();
  case 'repair':{
   if(w.closed>=0&&w.closed!==i)return toast('一次检修一个区，请先取消原安排');
   if(w.closed!==i&&!inZone(i).length)return;
   const cancel=w.closed===i;w.closed=cancel?-1:i;
   return update(zonePage,ZONES[i][0]+(cancel?'取消检修，恢复开放。':'今日检修，暂停营业。'))
  }
  case 'rest':return restDay();
  case 'staff':return crewPage();
  case 'choose':return assignPage(i);
  case 'post':{
   const [name,role,cost]=CREW[i],newHire=w.crew[i]===undefined;
   if(!inZone(j).length)return;
   if(i===3&&w.job!==null)return toast('请等专家交档后再调配');
   if(w.crew[i]===j)return crewPage();
   if(newHire&&state.gold<cost)return toast(`还差 ${cost-state.gold} 金币`);
   if(newHire)state.gold-=cost;
   w.crew[i]=j;
   return update(crewPage,`${role}${name}${newHire?'入职，花费 '+cost+' 金币，':'调动，'}派往${ZONES[j][0]}。`)
  }
  case 'lab':return labPage();
  case 'book':return notebook();
  case 'inspect':return inspectPage(i);
  case 'zoom':
   if(j!==0){$('#opFeedback').textContent=`你找到了${n.other}。再看另一处。`;return}
   w.observed??={};w.observed[i]=true;chime(824);return update(()=>inspectPage(i));
  case 'commission':{
   if(!earned(i)||levelOf(i)!==1||w.job!==null||!w.observed?.[i])return;
   const cost=protectionFee(i);
   if(state.gold<cost)return toast(`还差 ${cost-state.gold} 金币`);
   w.job=i;state.gold-=cost;
   return update(()=>inspectPage(i),`已委托专家保护${ITEMS[i].short}，支出 ${cost} 金币。`)
  }
  case 'label':
   if(levelOf(i)!==2||w.labels[i])return;
   if(j!==n.match){$('#opFeedback').textContent=n.reason+' 再选一次。';return}
   w.labels[i]=true;chime(920);return update(()=>inspectPage(i),`${ITEMS[i].short}展签定稿，等待讲解。`);
  case 'shop':return shopPage(i,j);
  case 'buy':return buyItem(i,j);
  case 'arrange':state.hall=i;save();return enterEdit();
 }
}
