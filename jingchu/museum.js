const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>Array.from(p.querySelectorAll(s));
const main=$('#museum'), panel=$('#panel'), floor=$('#floor'), head=$('#head'), dock=$('#dock');
const KEY='jingchu.museum.moon.v1';
const fresh=()=>({gold:0, visitors:0, day:0, hall:0, halls:1, audio:true,
  office:freshOffice(), placements:{}, decor:[[],[],[]], lighting:{}, star:null, steps:{}, finished:false});
let currentVisit=null;
let state=fresh(), volatile=false, editing=false, visiting=false, selected=null, beforeEdit, visitTimer, noticeTimer;
try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved?.placements)state={...state,...saved}}catch{volatile=true}
normalizeKits();
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{volatile=true}}
function toast(msg){const el=$('#notice');el.textContent=msg;el.classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('visible'),2400)}
const ids=()=>Object.keys(state.placements).map(Number);
const inHall=(h=state.hall)=>ids().filter(i=>state.placements[i].hall===h);
const count=()=>ids().length;
const earned=i=>!!state.placements[i];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const button=(label,act,css='',ic='',title='')=>`<button type="button" data-act="${act}" class="${css}" ${title?`aria-label="${title}" title="${title}"`:''}>${ic?icon(ic):''}${label}</button>`;
const circle=(act,ic,title)=>button('',act,'circle',ic,title);
const actions=(...list)=>`<div class="actions">${list.join('')}</div>`;
let ctx, cleanup=null;
function audioReady(){
 if(!state.audio)return;
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
}
function chime(f=523,time=.46,delay=0,amp=.065){
 if(!state.audio||!ctx)return;
 [1,2.01,3.98,5.43].forEach((multiple,i)=>{
   const osc=ctx.createOscillator(), vol=ctx.createGain(), start=ctx.currentTime+delay;
   osc.frequency.value=f*multiple; vol.gain.value=0;
   vol.gain.setValueAtTime(0,start);vol.gain.linearRampToValueAtTime(amp/(i*2+1),start+.01);
   vol.gain.exponentialRampToValueAtTime(.0001,start+time/(1+.26*i));
   osc.connect(vol);vol.connect(ctx.destination);osc.start(start);osc.stop(start+time+.01);
 })
}
function reward(){[392,493.88,587.33,784].forEach((f,i)=>chime(f,1.3,i*.105))}
function clean(){if(cleanup)cleanup();cleanup=null;window.speechSynthesis?.cancel();$('#notice').classList.remove('visible')}
function closePanel(){clean();document.body.append(document.getElementById('notice'));panel.close();panel.innerHTML=''}
function modal(title,meta,body,back='',style=''){
 clean();document.body.append(document.getElementById('notice'));panel.className=style;
 panel.innerHTML=`<div class="heading">${back?circle(back,'left','返回'):'<span></span>'}<div><small>${meta}</small><h2 id="title">${title}</h2></div>${circle('close','close','关闭')}</div><div class="content">${body}</div>`;
 panel.append(document.getElementById('notice'));if(!panel.open)panel.showModal(); panel.scrollTop=0;$('#title').setAttribute('tabindex','-1');$('#title').focus({preventScroll:true});
}
panel.oncancel=e=>{e.preventDefault();closePanel()};
panel.addEventListener('click',e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()}});
function updateHead(){
 const h=state.hall;
 head.innerHTML=`<div class="brand">${icon('museum',42)}<div><h1>荆楚藏馆</h1><small>湖北文物 · 馆藏之旅</small></div></div>
 <div class="halltitle">${circle('prev','left','上一展厅')}<div><small>第${'一二三'[h]}展厅${h?' · '+WING_NAMES[h]:''}</small><h2>${HALLS[h]}</h2></div>${circle('next','right','下一展厅')}</div>
 <div class="stats"><span title="金币">${icon('coin')}${state.gold}</span><span title="累计游客">${icon('person')}${state.visitors}</span>${circle('audio',state.audio?'sound':'mute','音效')}${circle('help','help','玩法与存档')}</div>`;
}
function home(){
 updateHead();officeHome();pathHome();const h=state.hall, here=inHall(), primary=here.length>0,permanent=onWall();
 main.className=`hall${h} ${planner?'planning':''} ${state.decor[h].length?'outfitted':''} ${lightSession?'lighting':''} ${permanent?'permanent':''} ${editing?'editing':''} ${visiting?'visiting':''}`;
 let pieces='';
 if(!permanent&&count()&&!here.length&&!editing){
  pieces=`<button class="empty" data-act="manageStock" aria-label="${count()?'调入展品':'出发考古'}"><span>${icon('plus',28)}</span>${stand}</button>`;
 }
 const row=permanent?wingIds(h).map(i=>['s'+i,wingObject(i)]):here.map(i=>[String(i),state.placements[i]]);
 for(const [k,p] of row){
   const fixed=inStudy(k),slot=+k.slice(1);
   const arc=p.arc&&row.length>=4;
   const pos=arc?`--arc-x:${p.arc[0]}%;--arc-y:${p.arc[1]}%;`:'';
   pieces+=`<button class="piece ${fixed?'fixedPiece':office().closed===areaOf(+k)?'offline':''} ${arc?'arc':''} ${editing&&selected===k?'selected':''}" style="${pos}left:${p.x}%;top:${p.y}%;z-index:${Math.round(p.y)}" data-piece="${k}" aria-label="${fixed?WING_ITEMS[slot][3]:ITEMS[k].name}">${fixed?sectionArt(slot):`${pieceBadge(+k)}${art(+k)}${+k===2?bellStand:stand}<span>${ITEMS[k].short}</span>`}</button>`;
 }
 floor.innerHTML=pieces+(planner?'<div id="walkLine"></div>':'');
 $('#planCount').innerHTML='';
 if(row.length>=2)main.classList.add('manyCases');
 lightsOn();showKits();
 const switcher=h&&primary&&!visiting?button(permanent?'联展区 · '+here.length+' ›':'‹ 常设展 · 6','wingSwitch','mini wingSwitch'):'';
 const links=linksIn(h);
 $('#wingBar').innerHTML=h&&!visiting&&!lightSession&&!planner?switcher+(!editing?(links.length?button('对照展 · '+links.length,'paired:'+links[0],'mini crossLink'):permanent?button(h===1?'循车马找漆奁':'循航船找金锭',h===1?'specimen:3':'specimen:9','mini muralLink'):''):''):'';
 $('#guide').innerHTML=`<span>${editing?'拖动调整位置，点选后可调往其他展厅':!count()?'任选一条路 · 都能入藏':permanent?`${h===1?'荆门 · 枣阳 · 随州':'钟祥 · 武汉'}　常设 6 件　细读 ${wingIds(h).filter(i=>stampLevel(i)===3).length}/6`:!primary?'点空展台，从库房或其他厅调入藏品':count()===6&&!state.finished?(state.halls<3?`六珍齐聚 · ${state.gold>=RULES.hallCost[state.halls]?'拓建':'开馆攒钱建'}${HALLS[state.halls]}`:'六珍齐聚，再迎一批游客吧'):state.day?`第 ${state.day+1} 天  ·  已收藏 ${count()} 件文物`:'布置就绪，开馆迎接第一批游客吧'}</span>`;
 if(editing){
  dock.innerHTML=editTools();
  paintExhibitions();if(lightSession)lightingBar();if(planner)plannerBar();
 }else if(!visiting){
   dock.innerHTML=`<div class="menu">${button(`藏品图鉴<sup>${h?totalHoldings()+'/18':count()+'/6'}</sup>`,'album','navitem','book')}${button(count()?'自由布展':'六珍细看',count()?'edit':'look:0','navitem',count()?'edit':'book')}
    ${button(!count()?'随机启程':canHost()?'开馆迎客':allStored()?'从库房上展':'闭馆整备',!count()?'lucky':!canHost()&&allStored()?'manageStock':'visit','gold primary',count()?'museum':'map')}
    ${button('考古地图','map','navitem','dig')}${button('拓建展厅','expand','navitem','add')}</div>`;
 }
}
$('.motes').innerHTML=Array.from({length:38},()=>`<i style="left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*12}s;animation-duration:${5+Math.random()*6}s"></i>`).join('');
function defaultPlace(n,i){
 const layout=[
  [],[[50,54]],[[31,54],[69,54]],[[21,57],[50,36],[79,57]],
  [[30,16],[70,16],[70,69],[30,69]],[[30,16],[70,16],[82,69],[50,69],[18,69]],
  [[18,16],[50,16],[82,16],[82,69],[50,69],[18,69]]
 ][n];
 const [x,y]=layout[i],p={x,y};
 if(n>=4){const u=i/(n-1);p.arc=[9+82*u,39+22*(2*u-1)**2]}
 return p
}
function autoPlace(h=state.hall){
 const list=inHall(h);
 list.forEach((id,i)=>{
  const p=state.placements[id];delete p.arc;delete p.wide;
  Object.assign(p,defaultPlace(list.length,i))
 });
}
function paintExhibitions(){
 if(onWall()){$('#guide').innerHTML='<span>常设展品留在本厅 · '+guestChange()+'</span>';return}
 const here=THEMES.filter(t=>themeHall(t)===state.hall);
 const current=all('.piece');
 for(const node of current){
  const lit=here.some(t=>t.ids.includes(+node.dataset.piece));
  if(lit&&!node.matches('.partner'))node.classList.add('partner');
  if(!lit)node.classList.remove('partner');
 }
 const msg=!inHall().length?'点「调展」安排上展':here.length?here.length+' 组主题展':inHall().length===1?'可布光、添设施或调展':'相邻摆放可合展';
 $('#guide').innerHTML='<span>'+msg+'　·　'+guestChange()+'</span>';
 const key=$('.exhibitKey');if(key&&here.length)key.classList.add('liveTheme');else if(key)key.classList.remove('liveTheme')
}
function enterEdit(id=null){
 closePanel();preparePlan();if(id!==null&&state.hall)loanView=state.hall;beforeEdit=JSON.stringify(state);editing=true;selected=id===null?null:String(id);home()
}
function changeHall(dir){
 if(planner)return planner.all?planStep(dir):toast('在「范围」选择全部展厅，可逐厅预览');
 if(visiting||editing)return toast('请先完成当前操作');
 const h=(state.hall+dir+3)%3;
 if(h>=state.halls)return expand();
 loanView=-1;state.hall=h;save();home()
}
let drag=null;
floor.onpointerdown=e=>{
 const el=e.target.closest('[data-piece]');if(!el||drag||visiting)return;
 const k=el.dataset.piece, obj=inStudy(k)?wingObject(+k.slice(1)):state.placements[k];
 drag={id:e.pointerId,el,k,x:e.clientX,y:e.clientY,obj,ox:el.offsetLeft/floor.clientWidth*100,oy:el.offsetTop/floor.clientHeight*100}; floor.setPointerCapture(e.pointerId);
};
floor.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||!editing||lightSession||planner)return;
 const d=drag, r=floor.getBoundingClientRect(), x=e.clientX-d.x,y=e.clientY-d.y;
 if(Math.hypot(x,y)<3&&!d.moved)return;
 if(!d.moved&&!d.k.startsWith('d')){
  const view=$('#scene').getBoundingClientRect();
  d.obj.wide=view.width>=1.7*view.height;
 }
 d.moved=true;delete d.obj.arc;d.el.classList.remove('arc');
 const min=Math.min(16,50*d.el.offsetWidth/r.width+1);
 d.obj.x=clamp(d.ox+100*x/r.width,min,100-min);d.obj.y=clamp(d.oy+100*y/r.height,10,73);
 d.el.style.left=d.obj.x+'%';d.el.style.top=d.obj.y+'%';d.el.style.zIndex=120;
 if(!d.k.startsWith('d'))paintExhibitions()
};
function finishDrag(e){
 if(!drag||e.pointerId!==drag.id)return;
 const {k}=drag;drag=null;
 if(e.type==='pointercancel')return;if(planner)return planSelect(k);if(lightSession)return pickLight(k);if(editing){selected=k;home()}else inStudy(k)?showStudy(+k.slice(1)):story(+k)
}
floor.onpointerup=finishDrag;floor.onpointercancel=finishDrag;
floor.onclick=e=>{const k=e.target.closest('[data-piece]')?.dataset.piece;if(e.detail===0&&k&&!visiting){if(planner)return planSelect(k);if(lightSession)return pickLight(k);if(editing){selected=k;home()}else inStudy(k)?showStudy(+k.slice(1)):story(+k)}};
// 遗址只依赖寻珍进度。已开放旧馆的玩家保留原有遗址。
const siteReady=i=>SITES[i].hall<state.halls||count()>=RULES.siteNeeds[i];
function showMap(){
 modal('选择考古地点',`考古手记　·　已入藏 ${count()} / 6`,`<div class="sites">${SITES.map((s,i)=>{
  const lock=!siteReady(i);
  return `<button class="site ${lock?'locked':''}" data-act="${lock?'showNeed:'+i:'site:'+i}">${scenery(i)}<span class="badge">${lock?icon('lock',15)+' 待解锁':s.ids.filter(earned).length+'/'+s.ids.length+' 入藏'}</span><small>${s.era}</small><strong>${s.at} · ${s.name}</strong><span>${lock?'收集 '+RULES.siteNeeds[i]+' 件开启':s.sub+'　›'}</span></button>`
 }).join('')}</div>${actions(button('守馆','guard'),button('回廊','maze'),button('拓建展厅','expand','','add'))}`)
}
function site(i){
 const s=SITES[i];
 modal(`${s.at} · ${s.name}`,`${s.era}　·　${s.sub}`,s.ids.map(id=>`<button class="row" data-act="start:${id}">${art(id)}<div><b>${ITEMS[id].name}</b><small>${ITEMS[id].games.map(k=>TASK[k]).join(' → ')}</small></div><em>${earned(id)?'重玩':state.steps[id]||id===1&&state.star?'继续':'出发'} ›</em></button>`).join('')+`<p class="note">游戏模拟考古与修复，展品按出土地点分组。</p>`,'map','smallbox')
}
function album(tab=0){
 const grid=ITEMS.map((item,i)=>`<button class="tile ${earned(i)?'':'missing'}" data-act="${earned(i)?'story:'+i:siteReady(item.site)?'site:'+item.site:'map'}">${art(i)}<b>${item.short}</b><small>${earned(i)?hallName(state.placements[i].hall)+' · L'+levelOf(i):SITES[item.site].name+' ›'}</small></button>`).join('');
 const book=SITES.map((s,i)=>`<div class="chapter"><b>${['战国','秦','元','明'][i]}　·　${s.sub}</b><p>${s.ids.some(earned)?s.text:'在'+s.name+'收集一件文物即可阅读。'}</p></div>`).join('');
 modal('藏品图鉴',`全馆　·　${totalHoldings()} / 18`,discoverEntry()+actions(button('全馆藏品','album',!tab?'active':''),button('文明四卷','scrolls',tab?'active':''),button('六珍细看','look:0','mini'))+(tab?book:`<div class="collection">${grid}</div>${wingAlbum()}`)+actions(button('考古地图','map','','map'),button('自由布展','edit','gold','edit')))
}
function story(id,isNew=false){
 const a=ITEMS[id],s=SITES[a.site], era=id<3?'战国早期':a.era+'代';
 modal(a.name,`${isNew?'新藏品入馆':'文物自述'}　·　${era}`,`<div class="story"><div class="portrait"><button class="ring detailRing" data-act="detail:${id}" aria-label="细看${a.short}，对照展览实拍">${art(id)}<b>放大细看 ›</b></button><span>${icon('pin',16)} 湖北${s.at}${s.name}</span><a href="${a.url}" target="_blank" rel="noopener noreferrer">查阅文物资料 ↗</a></div>
 <div class="qa"><div class="line"><b id="question">一眼识珍</b>${button('听讲述','speak','mini','sound')}</div>
 <p id="answer">${FACTS[id]}</p><details class="moreTalk"><summary>故事与问答</summary><div class="chips">${a.qa.map(([q],i)=>button(q,'ask:'+i)).join('')}${button('完整故事','ask:3')}</div>
 <form class="ask"><input maxlength="80" placeholder="问问我，例如我来自哪里？" aria-label="向文物提问"><button aria-label="提问">${icon('right')}</button></form><small>本地问答 · 设备语音</small></details></div></div>
 ${!isNew?button('图鉴探秘','explore:'+id,'mini toChallenge','bulb'):''}
 ${actions(opBtn(labStage(id),'inspect-'+id,'','book'),button(isNew?'换条路':'重玩任务',isNew?'paths':'start:'+id,'','play'),button(isNew?'放入展厅':stored(id)?'上展':'调整位置',isNew?'close':'adjust:'+id,'gold','edit'))}`,'album','wide');
 function reply(q,v){window.speechSynthesis?.cancel();$('#question').textContent=q;$('#answer').textContent=v}
 all('.chips button').forEach((b,i)=>b.onclick=()=>i<3?reply(a.qa[i][0],a.qa[i][2]):reply('听我讲故事',a.story));
 $('.ask').onsubmit=e=>{
   e.preventDefault();const input=$('.ask input'),q=input.value.trim();if(!q)return;input.value='';
   const hit=a.qa.find(([title])=>title.replace('？','')===q.replace(/[?？]/g,''))||a.qa.find(([,re])=>new RegExp(re).test(q));
   reply('馆藏问答',/来自|哪儿|哪里|出土|地点|哪个墓/.test(q)?`我出土于湖北${s.at}${s.name}，属于${era}。`:/时代|年代|朝代|什么时候/.test(q)?`我的年代是${era}。`:/故事|介绍|你是谁/.test(q)?a.story:hit?.[2]||'这条问题我还答不上来。可以试试下方的问题，或点开文物资料继续查阅。')
 };
 $('[data-act="speak"]').onclick=()=>{
   if(!window.speechSynthesis)return toast('当前浏览器不支持朗读，请阅读文字');
   const t=window.speechSynthesis;if(t.speaking){t.cancel();return}
   const u=new SpeechSynthesisUtterance($('#answer').textContent);u.lang='zh-CN';u.rate=.94;
   u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))toast('设备暂时无法朗读中文，请阅读文字')};t.speak(u)
 }
}

function expand(){
 modal('拓建展厅',`现有 ${state.halls} 座展厅　·　${state.gold} 金币`,
 HALLS.map((name,i)=>{
   const open=i<state.halls,blocked=!open&&(i!==state.halls||count()<RULES.hallNeeds[i]);
   return `<button class="row hallEntry ${blocked?'needPieces':''}" data-act="${open?'hall:':'unlock:'}${i}"><div class="roomMini light${i}"></div><div><b>${name}</b><small>${open?(i?WING_NAMES[i]+' · 6 件常设'+(inHall(i).length?' + '+inHall(i).length+' 件联展':''):inHall(i).length+' 件展品'):`${WING_NAMES[i]} · ${i===1?'第一厅 '+count()+'/6 件':state.halls<2?'先建云梦厅':'6 件常设'}`}</small></div><em>${open?'进入 ›':(blocked?icon('lock',15)+' ':'')+RULES.hallCost[i]+' 金币'}</em></button>`
 }).join('')+`<p class="note">${state.halls===1&&count()<6?'集齐第一厅六件，才能拓建云梦厅。':state.halls===3?'点展厅进入，查看本厅藏品。':'每次拓建新增六件常设展品。'}</p>`+actions(button('出发考古','map','','dig'),count()?button('开馆迎客','visit','gold','museum'):button('任选路线','paths','gold','museum')),'','smallbox')
}
function unlock(h){
 if(h<1||h>=HALLS.length)return;
 if(h!==state.halls)return toast('请先拓建'+HALLS[state.halls]);
 if(count()<RULES.hallNeeds[h])return toast((h===1?'第一厅还差 ':'还需收集 ')+(RULES.hallNeeds[h]-count())+' 件文物');
 if(state.gold<RULES.hallCost[h])return toast('还差 '+(RULES.hallCost[h]-state.gold)+' 金币，先去开馆迎客吧');
 state.gold-=RULES.hallCost[h];state.halls++;loanView=-1;state.hall=h;announce(HALLS[h]+'落成，'+WING_NAMES[h]+'六件常设展品到馆。');save();home();reward();
 modal(HALLS[h]+'落成','新展厅开放',`<div class="panorama light${h}"></div><p class="note">${WING_NAMES[h]} · 6 件常设藏品已就位</p>`+actions(button('藏品图鉴','album','','book'),button('看新展','close','gold')),'','smallbox')
}
function visit(){
 if(visiting)return;
 if(!count()){allPaths();return toast('先带回第一件文物')}
 if(!canHost()){if(allStored()){enterEdit();return movePanel()}return newsPage()}
 if(!onWall()&&!primaryList().length){
  if(!state.hall){state.hall=publicIds().length?state.placements[publicIds()[0]].hall:1;loanView=publicIds().length?state.hall:-1}
  else loanView=-1
 }
 closePanel();visiting=true;home();
 const t=currentVisit=visitTicket(),guests=t.guests;
 t.quiz=visitorTopics(t);
 t.seconds=RULES.visitSeconds+(installed(state.hall,'audio')?10:0);
 $('#guests').innerHTML=guestMarkup(t);visitProgress(t);
 dock.innerHTML=`<div class="visitbar"><div>${guests} 位游客 · ${t.seconds} 秒<div class="meter"><i style="animation:fill ${t.seconds}s linear forwards"></i></div></div>${t.cards.length?button('亲自导览','tour','gold','book'):''}${button('完成接待','finish')}</div>`;
 visitTimer=setTimeout(()=>settle(t),t.seconds*1000);
 $('[data-act="finish"]').onclick=()=>settle(t)
}
function settle(t){
 if(!visiting||t!==currentVisit)return;
 clearTimeout(visitTimer);visiting=false;currentVisit=null;$('#guests').innerHTML='';
 const score=scoreTalk(t.wishes,t.played,t.active),pay=t.base+score.extra+replyPay(t),n=t.guests;
 const questionResult=settleReplies(t);
 if(t.played.length)state.tours=(state.tours||0)+1;
 state.visitors+=n;state.day++;state.gold+=pay;
 const events=completeOfficeDay(t,pay);
 const win=count()===6&&state.halls===3&&!state.finished;
 if(win)state.finished=true;
 save();home();reward();
 const expandNow=state.halls<3&&count()>=RULES.hallNeeds[state.halls]&&state.gold>=RULES.hallCost[state.halls];
 modal(win?'三厅十八珍':'今日闭馆',`第 ${state.day} 天　·　经营结算`,
 `<div class="parade">${t.cards.length?t.cards.map(art).join(''):displayed().map(itemArt).join('')}</div>
 <div class="tally"><div>${icon('person')} +${n}<small>接待游客</small></div><div>${icon('coin')} +${pay}<small>今日收益</small></div></div>
 ${questionResult}${events.length?`<p class="note">${events[0]}</p>`:''}<details class="moreTalk"><summary>客流与馆讯</summary>${tourSummary(t,score)}${dayReport(t,events)}</details>`+actions(button('回展厅','close'),opBtn('馆长室','news'),button(expandNow?'拓建展厅':'换条路',expandNow?'expand':'paths','gold')),'','smallbox')
}
function help(){
 modal('馆长手记','荆楚藏馆',`<div class="chapter">
 <b>三厅十八珍，再开馆迎客</b>
 <p>守馆滑牌，回廊转景，考古寻珍。任选一条出发。</p>
 <details class="moreTalk"><summary>守馆与回廊</summary><p>器灵是从展品细节想象出的角色。守馆点按普攻，上划发招，下划护灯。回廊拖动转景，沿亮路引灯集印。每关单独记进度，首次过关得 30 金币。收齐同一列双印，两件同时在展多来两人。</p></details>
 <details class="moreTalk"><summary>考古与布展</summary><p>拂土拼鹤，按星宿次序转漆片，拖动箱沿接金线。转瓶合纹，描金后移灯照影。展品可拖到相邻展柜组成主题展。点「六珍细看」对照实拍。</p></details>
 <details class="moreTalk"><summary>开馆与拓建</summary><p>收集 2 件开放郢靖王墓，4 件开放梁庄王墓。第一厅集齐 6 件后花 ${RULES.hallCost[1]} 金币开云梦厅，再花 ${RULES.hallCost[2]} 金币开明月阁。云梦厅与明月阁各有六件常设藏品。六件寻珍藏品和三厅齐备后，再开馆完成旅程。</p></details>
 <details class="moreTalk"><summary>展陈与调展</summary><p>选「自动规划」可预览三种方案。点范围保留手动设置，或规划所有已开厅。应用后仍可微调，保存才生效。</p><p>布光时点展品设为主展，开馆优先接受提问。设施可拖动换位，保存后点它听导览、查路线、看展签或体验互动台。调展可回库或跨厅对照，回库不影响入藏进度。</p></details>
 <details class="moreTalk"><summary>图鉴探秘</summary><p>从藏品图鉴进入，辨认三处局部，再拼好器物，把展签拖回对应部位。拼图可拖动交换或依次点选两块，连点一块可旋转。点「提示」看下一步，再点「帮放一块」可代拼。</p></details>
 <details class="moreTalk"><summary>游客提问</summary><p>点头顶问号暂停接待。可打字或用浏览器转写，确认后提交。首答正确加 8 金币，提示或重试后答对加 4。看答案不扣钱，下次再练。按要点识别答案，录音功能可能需要联网。</p></details>
 <details class="moreTalk"><summary>专厅与细读</summary><p>在云梦厅和明月阁拖动观察镜，每件各找两处。每厅每读完两件，开馆多来一人。常设柜能拖动换位，调入的藏品在联展区。</p></details>
 <details class="moreTalk"><summary>经营与传讲</summary><p>把员工拖到各区值班。委托专家，闭馆后可升至 L2，守馆起手多一格能量，最多两格。选展签，亲自讲解或派研学老师代讲，收录 L3 讲笺。</p></details>
 <details class="moreTalk"><summary>进度与声音</summary><p>${volatile?'浏览器未允许存档，请保持此页面打开。':'入藏、结算、星路和完成的任务会自动保存在当前浏览器。更换文件位置、浏览器或设备可能看不到原存档。'}右上角可切换音效，文物朗读单独控制。</p></details>
 <small>本作为独立制作的教育小游戏。插画、考古、修复与声音均为模拟，非馆方产品。展柜按画面缩放了文物，实际尺寸见「六珍细看」。</small></div>`+actions(button('存档迁移','transfer'),button('图像来源','credits'),button('知道了','close','gold')),'','smallbox')
}
document.addEventListener('pointerdown',audioReady,{passive:true});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el||el.disabled)return;
 audioReady();const [a,arg]=el.dataset.act.split(':'),i=Number(arg);
 if(!['audio','speak','finish','bellFront','bellSide'].includes(a)&&!arg?.startsWith('tone-'))chime(660,.1,0,.018);
 switch(a){
  case 'op':officeAction(arg);break;
  case 'transfer':transferPanel();break;
  case 'exportSave':downloadSave();break;
  case 'pickSave':$('#pickSave').click();break;
  case 'close':closePanel();break;
  case 'help':if(planner)toast('左右切换全馆预览，点展品设为主展');else if(editing)toast('调节布光、设施和展位，保存后生效');else if(visiting)toast(currentVisit.cards.length?'点游客头顶的问号回答，也可选「亲自导览」':'点游客头顶的问号回答');else help();break;
  case 'prev':case 'next':changeHall(a==='prev'?-1:1);break;
  case 'audio':state.audio=!state.audio;audioReady();chime();toast(state.audio?'音效已开启':'已静音');updateHead();if(!editing)save();break;
  case 'lucky':{
   const lane=Math.floor(Math.random()*3);
   if(lane===2)runGame(0,state.steps[0]||0);else openPath(lane,0);
   break
  }
  case 'paths':allPaths();break;
  case 'guard':openPath(0);break;
  case 'maze':openPath(1);break;
  case 'way':case 'resetWay':openPath(Math.floor(i/3),i%3,a==='resetWay');break;
  case 'map':showMap();break;
  case 'showNeed':toast('再入藏 '+(RULES.siteNeeds[i]-count())+' 件，开放'+SITES[i].name);break;
  case 'site':if(siteReady(i))site(i);break;
  case 'album':case 'scrolls':album(a==='scrolls'?1:0);break;
  case 'story':story(i);break;
  case 'look':viewRelic(i);break;
  case 'credits':artSources();break;
  case 'detail':viewRelic(i,'story:'+i);break;
  case 'compare':viewRelic(i,'op:inspect-'+i);break;
  case 'start':runGame(i,earned(i)?0:state.steps[i]||0);break;
  case 'adjust':if(stored(i)){enterEdit();movePanel(i)}else{state.hall=state.placements[i].hall;save();enterEdit(i)}break;
  case 'edit':if(!count()){allPaths();toast('先带回第一件藏品')}else enterEdit();break;
  case 'saveEdit':finishPlan(true);break;
  case 'cancelEdit':finishPlan(false);break;
  case 'light':startLights();break;
  case 'undoLight':if(lightSession){state.lighting=JSON.parse(lightSession.prior);selected=lightSession.selected;lightSession=null;home()}break;
  case 'keepLight':lightSession=null;home();break;
  case 'auto':openPlanner();break;
  case 'planMode':case 'entrance':case 'rangePlan':case 'scope':case 'reach':case 'applyPlan':case 'cancelPlan':planAction(a,arg);break;
  case 'wingSwitch':loanView=onWall()?state.hall:-1;selected=null;home();break;
  case 'specimen':showStudy(i);break;
  case 'paired':crossPage(i);break;
  case 'themes':themesPanel();break;
  case 'decor':fitPanel();break;
  case 'put':installKit(arg);break;
  case 'stow':if(editing){state.decor[state.hall].splice(i,1);selected=null;closePanel();home();toast('设施已收起，可随时重新放置')}break;
  case 'manageStock':enterEdit();movePanel();break;
  case 'pull':movePanel();break;
  case 'relocate':{const [id,h]=arg.split(',').map(Number);transfer(id,h);movePanel();break}
  case 'expand':expand();break;
  case 'unlock':unlock(i);break;
  case 'hall':if(i<0||i>=state.halls)return;loanView=-1;state.hall=i;save();closePanel();home();break;
  case 'visit':visit();break;
  case 'visitor':askVisitor(i);break;
  case 'explore':openDiscovery(i);break;
  case 'cases':discoveryHub();break;
  case 'tour':if(visiting&&currentVisit.cards.length)showTour(currentVisit);break;
 }
});
home();if(volatile)toast('当前浏览器无法存档');



