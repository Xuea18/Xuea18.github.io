// 展柜间距按厅内坐标计算。自动布展的弧形展台与双排展台共用一条参观顺序。
const THEMES=[
 {title:'曾侯乙墓专题展',ids:[0,1,2],text:'看鹤喙上的名字，再听编钟或看漆箱。'},
 {title:'古人的声音与星空',ids:[2,1],text:'编钟的余音里，漆箱上的星宿一一亮起。'},
 {title:'王府珍宝展',ids:[4,5],text:'从郢靖王墓的青花，看到梁庄王墓的金工。'},
 {title:'古人的文字与符号',ids:[3,1],text:'读过竹简上的文字，再看漆箱上的星宿名。'}
];
const ROUTES=[
 {from:0,to:2,theme:0,label:'同墓合展',summary:'立鹤与编钟',who:'老师',ask:'哪件乐器与立鹤同墓出土？',answer:'鹤喙上的名字是线索。编钟和立鹤都出自曾侯乙墓。'},
 {from:0,to:1,theme:0,label:'同墓合展',summary:'立鹤与漆箱',who:'考古迷',ask:'谁的墓里有鹤，也有星图？',answer:'漆箱与立鹤出自同一座墓，鹤喙上能读到曾侯乙的名字。'},
 {from:2,to:1,theme:1,label:'钟声入夜',who:'乐迷',ask:'想在钟声里看星空。',answer:'钟声渐弱，漆箱上的四方星宿亮了。'},
 {from:3,to:1,theme:3,label:'简上星名',who:'书法迷',ask:'读完简牍，再找找星宿名。',answer:'竹简记下日常，漆箱盖上则记录着星宿的名字。'},
 {from:4,to:5,theme:2,label:'两墓寻珍',who:'旅行者',ask:'看完青花，哪座王墓还有金器？',answer:'梅瓶来自郢靖王墓，金镶宝石帽顶来自梁庄王墓。'}
];
const SHOWS=[
 ['铭文溯源','小记者','想读读鹤嘴上的字。','放大鹤喙，看看铭文里藏着谁的名字。'],
 ['星宿显现','观星迷','想看看古人画的星空。','以「斗」为中心，点亮东西南北四组星宿。'],
 ['一钟双音','小乐手','一口钟能奏出两个音吗？','点钟面圆点敲正鼓，点菱形敲侧鼓。'],
 ['简牍释读','学生','秦人把律令写在哪儿？','展开简册，看看竹片上记下了什么。'],
 ['四景赏鉴','画师','一只瓶能藏下几幅画？','左右翻看瓶腹实拍，选一面青花讲给大家听。'],
 ['宝光流转','工艺迷','想看金莲上的宝石。','左右移动灯盏，让七片花影聚拢。']
];
function neighbours(a,b){
 const p=state.placements[a],q=state.placements[b];
 if(!p||!q||p.hall<0||p.hall!==q.hall)return false;
 const n=inHall(p.hall).length;
 if(n>=4&&p.arc&&q.arc)return Math.abs(p.arc[0]-q.arc[0])<=82/(n-1)+.01;
 // 手动拖动后，以当时的实际展台为参照。旋转设备不会改变已经取得的合展。
 const wide=n>=4&&(p.wide||q.wide);
 const [x,y]=wide&&p.arc?p.arc:[p.x,p.y], [u,v]=wide&&q.arc?q.arc:[q.x,q.y];
 const d=Math.hypot(x-u,(y-v)*(wide?.26:.55));
 const radius=wide?Math.min(RULES.guide.radius,1.48*82/(n-1)):RULES.guide.radius;
 return d>=8&&d<=radius;
}
function themeHall(theme){
 const members=theme.ids;
 if(!members.every(earned))return -1;
 const group=new Set([members[0]]);
 for(const a of group)for(const b of members)if(neighbours(a,b))group.add(b);
 return group.size===members.length?state.placements[members[0]].hall:-1;
}
const exhibitions=()=>THEMES.filter(t=>themeHall(t)>=0);
function themesPanel(){
 modal('主题合展','自由布展　·　全馆 '+exhibitions().length+' / 4',
 `<p class="exhibitHelp">把同组展品在同一厅相邻摆放。每组多迎来 1 位游客，按顺序讲解还有 ${RULES.guide.theme} 金币合展奖励。</p>`+
 THEMES.map(t=>{
  const h=themeHall(t),missing=t.ids.filter(i=>!earned(i)),separated=t.ids.some(i=>state.placements[i]?.hall!==state.hall);
  return `<div class="theme ${h>=0?'ready':''}"><div class="line"><b>${t.title}</b><small>${h>=0?HALLS[h]+' ✓':missing.length?'还缺 '+missing.length+' 件':separated?'请调入同一厅':'把展柜移近'}</small></div>
  <div class="miniRow">${t.ids.map(i=>`<span class="${earned(i)?'':'unowned'}">${art(i)}${ITEMS[i].short}</span>`).join('<i>＋</i>')}</div><p>${t.text}</p></div>`;
 }).join('')+actions(button('继续布展','close','gold','edit')),'','smallbox themes');
}
// 从已有展品中选出可完成的心愿。每次只选一条要求先后次序的路线。
function planWishes(collection,day){
 const options=ROUTES.filter(r=>collection.includes(r.from)&&collection.includes(r.to));
 const route=options.length?options[day%options.length]:null, solo=id=>({id,who:SHOWS[id][1],ask:SHOWS[id][2]});
 const wishes=[];
 if(route)wishes.push(solo(route.to),{id:route.to,who:route.who,ask:route.ask,route});
 const rest=collection.filter(i=>i!==route?.from&&i!==route?.to);
 for(let j=0;j<rest.length&&wishes.length<RULES.guide.maxMoves;j++)wishes.push(solo(rest[(j+day)%rest.length]));
 return wishes;
}
const readyLinks=(played,id)=>ROUTES.filter(r=>r.to===id&&played.includes(r.from));
function scoreTalk(wishes,played,active){
 const done=wishes.map(w=>played.includes(w.id)&&(!w.route||played.indexOf(w.route.from)>=0&&played.indexOf(w.route.from)<played.indexOf(w.id)));
 const links=played.flatMap((id,j)=>readyLinks(played.slice(0,j),id));
 const special=[...new Set(links.map(r=>THEMES[r.theme]).filter(t=>active.includes(t)))];
 const hits=done.filter(Boolean).length,rule=RULES.guide;
 return {done,links,special,hits,extra:hits*rule.wish+links.length*rule.link+special.length*rule.theme};
}
function visitTicket(){
 const plan=forecast();
 return {...plan,played:[],wishes:planWishes(plan.cards,state.tours||0),manual:false};
}
function tourSummary(ticket,score){
 if(!ticket.manual||!ticket.played.length)return '';
 const {hits,extra,links,special}=score;
 return `<div class="tourNote"><b>${hits===ticket.wishes.length?'精彩导览':hits?'用心讲解':'初次尝试'}　·　+${extra} 金币</b>
 <div>心愿 ${hits}/${ticket.wishes.length}　连携 ${links.length}　合展讲解 ${special.length}</div>
 ${links.length?`<small>${links.map(r=>r.summary||r.label).join('　·　')}</small>`:''}</div>`;
}
function showTour(t){
 if(!visiting||t!==currentVisit)return;
 clearTimeout(visitTimer);
 t.manual=true;
 $('.visitbar').classList.add('paused');
 $('#guide').innerHTML='<span>亲自导览中　·　不计时</span>';
 $('[data-act=tour]').textContent='继续导览';
 let selectedWish=-1;
 const cards=t.cards,limit=Math.min(cards.length,RULES.guide.maxMoves);
 modal('馆长导览',`第 ${state.day+1} 天　·　在展 ${cards.length} 件珍藏`,
 '<div id="wishes"></div><div id="talkStage" aria-live="polite"></div><div id="deck"></div><div id="talkTools"></div>','','tour');
 function draw(message=''){
  const score=scoreTalk(t.wishes,t.played,t.active);
  const remaining=limit-t.played.length;
  $('#guide').innerHTML=`<span>导览暂停计时　·　讲解奖励 +${score.extra} 金币</span>`;
  const objective=t.wishes[selectedWish];
  const aim=objective?.route&&!t.played.includes(objective.route.from)?objective.route.from:objective?.id;
  $('#wishes').innerHTML=t.wishes.map((w,i)=>`<button class="wish ${score.done[i]?'happy':''} ${selectedWish===i?'focusWish':''}" data-wish="${i}">
  <b>${score.done[i]?'✓ ':''}${w.who}</b><span>${w.ask}</span></button>`).join('');
  const route=t.wishes.find(w=>w.route)?.route;
  let tip=route?`${ITEMS[route.from].short} → ${ITEMS[route.to].short}　·　${route.label}`:'';
  if(selectedWish>=0)tip=objective.route?`先讲${ITEMS[objective.route.from].short}，再展示${ITEMS[objective.id].short}。`:`试试「${SHOWS[aim][0]}」。`;
  const next=t.played.length?cards.find(i=>!t.played.includes(i)&&readyLinks(t.played,i).length):undefined;
  if(!remaining)tip=score.hits===t.wishes.length?'游客的心愿全部实现了！':'可以撤回一步，换个次序试试。';
  else if(score.done[selectedWish])tip='这位游客已经满意了。';
  else if(t.played.includes(aim))tip='这张卡已讲过，试试撤回一步。';
  else if(selectedWish<0&&next!==undefined)tip='金边卡可以接着讲，触发连携。';
  $('#talkStage').innerHTML=`<div class="talkRecap"><strong>${remaining?`余 ${remaining} 讲`:'本轮导览结束'}<i>✦</i> 心愿 ${score.hits}/${t.wishes.length}</strong>
  <p>${message||'选卡演示，回应心愿'}</p><small>${tip}</small></div>`;
  $('#deck').innerHTML=cards.map(id=>{
   const links=readyLinks(t.played,id),used=t.played.indexOf(id);
   const enhanced=links.some(l=>t.active.includes(THEMES[l.theme]));
   return `<button data-card="${id}" class="showCard ${links.length&&used<0?'linked':''} ${aim===id?'aim':''}" ${used>=0||!remaining?'disabled':''}>
    ${pieceBadge(id)}${art(id)}<b>${ITEMS[id].short}</b><span>${SHOWS[id][0]}</span>
    <small>${used>=0?'第 '+(used+1)+' 讲':enhanced?'合展连携':links.length?'可连携':HALLS[state.placements[id].hall]}</small></button>`;
  }).join('');
  $('#talkTools').innerHTML=`<div class="line"><small>讲解奖励 +${score.extra} 金币</small><div>${button('撤回','undoShow','mini','undo')}${button('完成接待','checkOut','gold','ok')}</div></div>`;
  all('[data-wish]').forEach((b,i)=>b.onclick=()=>{selectedWish=selectedWish===i?-1:i;draw()});
  all('[data-card]').forEach(b=>b.onclick=()=>{
   const id=+b.dataset.card;
   if(!remaining||t.played.includes(id))return;
   const links=readyLinks(t.played,id);
   all('[data-card]').forEach(el=>{el.classList.remove('presenting')});b.classList.add('presenting');
   const risky=route&&id===route.to&&!t.played.includes(route.from);
   presentCard(id,links,risky?`先讲${ITEMS[route.from].short}可以触发「${route.label}」。`:'',()=>{
    if(!visiting||currentVisit!==t||t.played.includes(id))return;
    t.played.push(id);selectedWish=-1;
    const gain=scoreTalk(t.wishes,t.played,t.active).extra-score.extra;
    if(gain){chime(659,.7);chime(880,.9,.11)}
    const enabled=cards.filter(i=>!t.played.includes(i)&&ROUTES.some(r=>r.from===id&&r.to===i));
    const recap=links.length?links.map(l=>l.answer).join(' '):enabled.length
     ?`${ITEMS[id].short}讲完了。接着讲${enabled.map(i=>ITEMS[i].short).join('或')}可以连携。`
     :`${ITEMS[id].short} · ${SHOWS[id][0]} 已展示。`;
    const stamp=links.length?`<span class="award">${links.map(l=>l.label).join(' · ')}</span>`:'';
    draw(stamp+recap+(gain?`　+${gain} 金币`:''));

   });
  });
  const undo=$('[data-act=undoShow]');
  undo.disabled=!t.played.length;
  undo.onclick=()=>{t.played.pop();selectedWish=-1;draw()};
  $('[data-act=checkOut]').onclick=()=>settle(t);
 }
 draw()
}
function presentCard(id,links,warning,commit,station=false){
 const finishText=station?'体验完成':'讲给游客';
 const stage=$('#talkStage'),[skill,,,desc]=SHOWS[id];
 const commentary=station?'':office().labels[id]?NOTES[id].labels[NOTES[id].match]:levelOf(id)>1?NOTES[id].clue:office().job===id?'保护中，使用数字替身介绍。':'';
 const demo=[
  ()=>`<div class="beak">${art(0)}</div>`,
  ()=>`<div class="skyExhibit">${art(1)}<svg class="skyMap" viewBox="0 0 180 160"><circle cx="90" cy="80" r="70" fill="none" stroke="#caad744d"/>${RULES.stars.map((lvl,i)=>`<g transform="rotate(${i*90} 90 80)">${loops(7,j=>`<circle class="skyDot" cx="${49+13*j}" cy="${18+4*(j%3)+Math.abs(j-3)*3}" r="${j%3?2:3.2}" style="--delay:${(i*7+j)*.045}s"/>`)}</g>`).join('')}<text x="90" y="93" text-anchor="middle" font-size="36" fill="#ffdf9e">斗</text></svg></div>`,
  ()=>`<div class="demoBell">${singleBell()}</div>`,
  ()=>`<div class="bamboo">${art(3)}${['秦律十八种','法律答问','编年记'].map(s=>`<span>${s}</span>`).join('')}</div>`,
  ()=>`<div class="miniVase"><div class="tourPicture">${vasePhoto(0)}</div>${sideControls(1,'梅瓶')}</div>`,
  ()=>lotusScene()
 ][id]();
 stage.innerHTML=`<div class="demoRow"><div class="sample">${demo}</div><div class="demoText"><b>${links.length?links.map(l=>l.label).join(' · '):skill}</b>
 <p id="showDesc">${desc}</p>${commentary?`<small class="learnLine">${commentary}</small>`:''}${warning?`<small>${warning}</small>`:''}
 <div id="toolsDemo">${id===2?button('正鼓','bellFront','mini')+button('侧鼓','bellSide','mini'):''}${button(id===0?'看铭文':id===1?'点亮星图':id===3?'展简':finishText,'explain','gold')}</div></div></div>`;
 const ok=$('[data-act=explain]'),text=$('#showDesc');
 ok.onclick=commit;
 const ready=msg=>{text.textContent=msg;ok.textContent=finishText;ok.disabled=false;ok.onclick=commit};
 if(id===0)ok.onclick=()=>{ready('喙侧释文 · 曾侯乙作持用终');text.classList.add('inscription');$('.beak').classList.add('closeup')};
 if(id===1)ok.onclick=()=>{if(links.some(link=>link.from===2))chime(329.63,2.2,0,.075);stage.querySelector('.skyMap').classList.add('shining');ready('箱盖上写有二十八宿名。亮点示意四方各七宿。')};
 if(id===2){
  const hits=new Set();ok.disabled=true;
  ['bellFront','bellSide'].forEach((key,i)=>{
   const b=$(`[data-act=${key}]`);b.onclick=()=>{
    all('.strike')[i].classList.add('pulse');
    chime(i?329.63:261.63,1.4,0,.14);b.classList.add('lit');hits.add(i);
    text.textContent=i?'侧鼓清亮，再敲正鼓。':'正鼓低沉，再敲侧鼓。';
    if(hits.size===2)ready('同一口钟，两个不同的音。')
   };
  });
  all('.strike').forEach((key,i)=>key.onclick=$('[data-act='+(i?'bellSide':'bellFront')+']').onclick)
 }
 if(id===3)ok.onclick=()=>{$('.bamboo').classList.add('unrolled');ready('《法律答问》连偷采桑叶的小案都写进了简里。')};
 if(id===4){
  let face=0;
  const faces=()=>[face,face,face];
  const show=(i,d)=>{face=wrapFace(face+d);$('.tourPicture').innerHTML=vasePhoto(face);ready(FOUR[face][1]+'　'+['兰叶细长，向两侧舒展。','垂枝下的菊花是线索。','留意水面的莲叶。','梅枝下有一只长颈鹤。'][face])};
  all('[data-turn]').forEach(b=>b.onclick=()=>show(1,b.matches('.turnLeft')?1:-1));
  dragVase($('.miniVase'),()=>({rings:faces(),joined:true}),show);
  ok.disabled=true;
 }
 if(id===5){
  ok.disabled=true;
  bindLamp(()=>ready('花影合拢，淡黄的宝石亮了。'),(d,dir)=>text.textContent=`向${dir}移动灯盏，对准莲瓣。`);
 }
}
