
// 图鉴中的器物编号 0–5 为寻珍藏品，6–17 为两厅常设品。每道题用独立的要点判定。
const itemArt=id=>id<6?art(id):wingArt(id-6);
const itemLabel=id=>id<6?ITEMS[id].short:WING_ITEMS[id-6][2];
const VOICES=['摄影师','老先生','研学生','插画师'];
const ASK_BANK=[
 [
  ['这只鸟把哪两种动物的特征合在了一起？','鹿和鹤','看看角和长喙。','鹤|鸟|仙鹤','鹿'],
  ['立鹤的哪一处刻着主人的名字？','喙的右侧','想想鸟用什么啄食。','喙|嘴|鸟口']
 ],[
  ['箱盖正中的那个大字是什么？','斗','它也在北斗七星的名字里。','斗'],
  ['箱盖两侧画了哪两种动物？','青龙和白虎','一种能腾云，一种是山林猛兽。','龙','虎']
 ],[
  ['敲同一口钟，怎么奏出两个不同的音？','分别敲正鼓和侧鼓','想想刚才敲的是同一处吗？','不同(的)?(位|部|地|点|面|区|敲击点)|换(一个|个|一|个敲击)?(地方|位置|部位|落点)|二(个|种|处)(不同的|不同|不同的敲击|敲击)?(地方|位置|部位|点|面)|二处|敲击点|正(鼓|面|中)|中间|中心|中央|敲击(部位|位置)不同','不同|换|侧|旁|边|偏|二处|二(个|种)(敲击)?(位置|地方|部位|点|面)'],
  ['整套曾侯乙编钟共有多少件？','六十五件','比六十多五。',65],
  ['整套钟分几层悬挂？','三层','最上面的是小钟，最下面是大钟。',3]
 ],[
  ['秦人把这些字写在什么材料上？','竹片','把一根竹子剖开，削成窄条。','竹'],
  ['睡虎地这座墓的主人叫什么？','喜','他的名字只有一个字，和高兴有关。','喜']
 ],[
  ['梅瓶上，陶渊明爱什么花？','菊花','秋天的花，常在重阳节赏。','菊'],
  ['梅瓶上，周敦颐爱什么花？','莲花','它从池塘中长出。','莲|荷花|芙蕖|芙蓉'],
  ['梅瓶上，王羲之爱什么花？','兰花','花名和幽兰的“兰”相同。','兰']
 ],[
  ['这颗叫蓝宝石的宝石，实物是什么颜色？','淡黄色','接近浅浅的蜂蜜色。','黄|香槟|蜜色'],
  ['莲瓣之间为什么留着小孔？','穿线缝到帽子上','想想它该怎么固定在帽子顶上。','缝|穿线|固定|系上|绣|穿针|绑|钉在']
 ],[
  ['这个装东西的盒子做成了什么水鸟？','鸳鸯','常用来比喻成双成对的水鸟。','鸳鸯|鸳鸯鸟'],
  ['鸳鸯盒腹部的画，记录了什么活动？','演奏乐器和舞蹈','看看画中人手里的乐器。','乐舞|舞蹈|跳舞|奏乐|演奏|击鼓|敲鼓|撞钟|击磬|乐器|敲钟|音乐']
 ],[
  ['包山这批竹简出土于湖北哪座城市？','荆门','城市名字的第二个字是“门”。','荆门'],
  ['包山楚简记录过哪类公务？','处理司法案件','和审理纠纷有关。','司法|案件|案子|办案|审案|诉讼|判案|断案|法律|审判']
 ],[
  ['这面鼓的底座是用什么动物的造型？','老虎','两只猛兽背对背趴着。','虎'],
  ['两只鸟之间悬着什么乐器？','鼓','用鼓槌敲击它。','鼓']
 ],[
  ['画师用哪种树来分隔故事场景？','柳树','它的枝条细长，会随风低垂。','柳'],
  ['车马出行图画在漆奁的什么部位？','外壁','要转着盒子才能看完。','外壁|盒身|侧面|侧壁|四周|侧边|外面|外侧|一周|外圈|器身|周围|外围|奁身|盒子外|盒壁']
 ],[
  ['杯子两侧对称伸出的部分，有几个？','两个','一左一右。',2],
  ['黑色杯身上的折线是什么颜色？','朱红色','和朱砂的颜色接近。','红|朱|赤']
 ],[
  ['这张战国琴原有几根弦？','十根','两只手的手指总数。',10],
  ['比较琴首和琴尾，哪一端更宽厚？','琴首','对面是上翘的窄端。','首|头|前端|左下']
 ],[
  ['这种杯和普通的碗相比，底下多了什么？','一段高足','看盛水的部分下面。','高脚|高足|长脚|长足|柄|长腿|底座|支柱|杯脚|细长的脚|高底|高台'],
  ['这件青花杯上画的是什么动物？','龙','它有角、有鳞，能腾云。','龙']
 ],[
  ['这只镯子由几个半圆形金片合成？','两片','看看活页和插销把它分成几段。',2],
  ['金镯一端是活页，另一端用什么来扣合？','插销','是一根可以插入的小金属杆。','插销|销子|销钉|插针|插栓|金销']
 ],[
  ['这把金壶在席间用来做什么？','斟酒','细长的壶嘴方便把酒注入爵中。','斟|倒酒|酒倒|盛酒|装酒|注酒|沏酒|分酒|添酒|酌酒'],
  ['金壶底部的铭文指向哪个宫廷作坊？','银作局','名字里有另一种贵金属。','银作局|银做局']
 ],[
  ['这块金锭和哪位航海家下西洋有关？','郑和','他曾七下西洋。','郑和|郑合|三宝太监'],
  ['金锭铭文说它重多少两？','五十两','一百两的一半。',50]
 ],[
  ['这种金爵有几只足？','三只','两只在侧边，中间还有一只。',3],
  ['和金壶配套，金爵是拿来做什么的？','饮酒','壶负责斟，爵负责什么？','饮酒|喝酒|喝的|酒杯|盛酒|装酒|饮用|用来喝|用来饮']
 ],[
  ['碗上的云朵之间画了什么动物？','龙','注意长须和鳞片。','龙'],
  ['和钟祥的高足杯相比，这只碗的圈足是高还是低？','低矮','看碗底离展台有多近。','矮|短|低']
 ]
];
function spokenNumber(s){
 const v=c=>'零一二三四五六七八九'.indexOf(c);
 if(/^\d+$/.test(s))return Number(s);
 if(s.includes('十')){
  const [a,b]=s.split('十');return 10*(a?v(a):1)+(b?v(b):0)
 }
 return Number([...s].map(v).join(''))
}
function assess(row,raw){
 let value=String(raw).normalize('NFKC').toLowerCase().replace(/[兩]/g,'两').replace(/([零一二三四五六七八九十\d])两/g,'$1').replace(/[两俩]/g,'二')
  .replace(/[龍鶴鳥側紅黃蘭蓮鐘銀鄭門鳶鴛鴦銷腳筆]/g,c=>'龙鹤鸟侧红黄兰莲钟银郑门鸢鸳鸯销脚笔'['龍鶴鳥側紅黃蘭蓮鐘銀鄭門鳶鴛鴦銷腳筆'.indexOf(c)])
  .replace(/[\s，。！？、.!?,：:；;“”"《》]/g,'');
 value=value.replace(/^.*(?:而是|应该是|改成|我改口|正确答案是)/,'');
 value=value.replace(/^不是.+?是(?=.+)/,'');
 if(!value||/不认识|不知道|不清楚|没想好|不确定|不是|并非|不对|没有|不叫|不在|不含|不可能|或者|还是|不属于|不是说|不记得|不要|不需要|不能|不应该|不可以|没用/.test(value))return {ok:false,matched:0};
 const parts=row.slice(3);
 if(/^(不|没|无|非)/.test(value)&&!value.includes('不同'))return {ok:false,matched:0};
 if(/(蓝色|红色|绿色).*(黄色)|黄色.*(蓝色|红色|绿色)/.test(value))return {ok:false,matched:0};
 if(typeof parts[0]==='number'){
  // “五十两”里的第二个“两”是单位。“两个”里的“两”是数量。
  const n=value.replace(/(一共|一套|一整套|一架|一只|一个是|一口|一对|这一组|这一面|这一张|这一件|这一个|这一块|一个(镯子|金镯|杯子|半圆|爵)|一张琴)/g,'');
  const numbers=n.match(/[0-9]+|[零一二三四五六七八九十]+/g)||[];
  const ok=numbers.length===1&&!/[百千万零点]|\d点\d/.test(n)&&spokenNumber(numbers[0])===parts[0];
  return {ok,matched:ok?1:0}
 }
 const matched=parts.filter(r=>new RegExp(r).test(value)).length;
 return {ok:matched===parts.length,matched}
}
function visitorTopics(t){
 const pool=onWall()?wingIds(state.hall).map(i=>i+6):t.cards.filter(i=>state.placements[i].hall===state.hall);
 const seen=state.answers||{},list=[];
 const planned=state.itinerary?.[lightKey()];
 const items=planned&&pool.length?stationRoute().map(p=>p.id):pool.length?pool:t.cards;
 for(let j=0;j<items.length;j++){
  const id=items[(j+state.day)%items.length];
  const rec=seen[id]||{},index=(rec.next||0)%ASK_BANK[id].length;
  list.push({id,index,tries:0,coins:0,done:false,review:!!rec.review})
 }
 const focus=validFocus(),featured=focus??(planned?items[0]:null);
 const order=id=>(items.indexOf(id)-items.indexOf(featured)+items.length)%items.length;
 const questions=list.sort((a,b)=>Number(b.id===featured)-Number(a.id===featured)||Number(b.review)-Number(a.review)).slice(0,3);
 return planned?questions.sort((a,b)=>order(a.id)-order(b.id)):questions
}
const replyPay=t=>(t.quiz||[]).reduce((n,v)=>n+v.coins,0);
function settleReplies(t){
 const touched=(t.quiz||[]).filter(q=>q.done||q.tries);
 if(!touched.length)return '';
 const records=state.answers??={};
 for(const q of touched){
  const r=records[q.id]??={solved:0};
  if(q.correct)r.solved++;
  r.review=!q.correct||q.help||q.tries>1;
  r.next=r.review?q.index:(q.index+1)%ASK_BANK[q.id].length
 }
 const n=touched.filter(q=>q.correct).length;
 return `<p class="replyResult">游客问答　答对 ${n} / ${touched.length}　·　+${replyPay(t)} 金币</p>`
}
function guestMarkup(t){
 const entry=state.itinerary?.[lightKey()];
 const n=Math.min(7,t.guests),places=t.quiz.length===1?[Math.min(n-1,Math.floor(n/2)+1)]:t.quiz.length===2?[1,n-2]:[1,Math.floor(n/2),n-2];
 return Array.from({length:n},(_,j)=>{
  const k=places.indexOf(j),q=t.quiz[k],person=(state.day+(k<0?3+j/2:k))%4|0;
  if(q)q.person=person;
  const x=(entry?.right?n-j-.5:j+.5)*100/n;
  const style=`left:${x}%;--entry-x:${entry?(entry.right?110-x:-10-x):0}cqw;--lag:${.09*j}s;bottom:${k<0?10+j%2*3:6}%`;
  const personArt=`<span class="guestPic quadrant${person}"></span>`;
  if(!q)return `<div class="patron passing" aria-hidden="true" style="${style}">${personArt}</div>`;
  return `<button class="patron asking" style="${style}" data-act="visitor:${k}" aria-label="${VOICES[person]}想提问">${personArt}<b class="queryBubble">？</b></button>`
 }).join('')
}
function visitProgress(t){
 const n=t.quiz.filter(q=>!q.done).length;
 const pay=replyPay(t);
 $('#guide').innerHTML=`<span>${n?'点问号回答游客 · 还有 '+n+' 位':'提问已结束'}${pay?'　+'+pay+' 金币':''}</span>`;
 for(const [i,q] of t.quiz.entries()){
  const el=$(`[data-act="visitor:${i}"]`);
  if(!el||!q.done)continue;
  el.disabled=true;el.classList.add('answered');
  $('.queryBubble',el).textContent=q.correct?'✓':'♡';
  el.setAttribute('aria-label',q.correct?'已答对':'已学习')
 }
}
// 浏览器可能会把音频提交给识别服务。点击后才调用，转写只保留到本次接待结束。
function replySpeech(mic,box,note){
 const Engine=window.SpeechRecognition||window.webkitSpeechRecognition;
 let active=null,timeout;
 function stop(){
  const rec=active;active=null;clearTimeout(timeout);
  if(rec)try{rec.abort()}catch{}
  mic.textContent='语音输入';mic.setAttribute('aria-pressed','false')
 }
 function fail(code){
  stop();
  note.textContent=({'not-allowed':'未获得麦克风权限','service-not-allowed':'浏览器未开放语音服务',network:'语音服务连接失败','no-speech':'没有听清，请再说一遍','audio-capture':'没有检测到麦克风',unsupported:'当前浏览器无语音识别'})[code]||'语音识别暂不可用';
  note.textContent+='，可用键盘听写或打字。';box.focus()
 }
 mic.onclick=()=>{
  if(active){const r=active;try{r.stop()}catch{stop()}return}
  if(!Engine)return fail('unsupported');
  let rec;
  try{
   rec=new Engine();active=rec;rec.lang='zh-CN';rec.interimResults=true;rec.continuous=false;
   const prefix=box.value.trim();
   rec.onresult=e=>{
    if(active!==rec)return;
    let answer='';
    for(let i=0;i<e.results.length;i++)answer+=e.results[i][0].transcript;
    box.value=(prefix+answer).slice(0,160);
    note.textContent='可修改文字，确认后再回答。'
   };
   rec.onerror=e=>{if(active===rec)fail(e.error)};
   rec.onend=()=>{if(active===rec){active=null;stop();note.textContent=box.value?'请确认文字后回答。':'没有听清，可重试或打字。'}};
   rec.start();mic.textContent='停止聆听';mic.setAttribute('aria-pressed','true');
   note.textContent='正在听，请用普通话回答…';timeout=setTimeout(()=>{if(active===rec)stop()},25000)
  }catch{fail('unsupported')}
 };
 box.oninput=()=>{if(active)stop()};
 return stop
}
function askVisitor(k){
 const t=currentVisit,q=t?.quiz?.[k];
 if(!visiting||!q||q.done)return;
 clearTimeout(visitTimer);$('.visitbar').classList.add('paused');
 const row=ASK_BANK[q.id][q.index];
 modal(VOICES[q.person]+'提问','开馆迎客　·　已暂停计时',
 `<div class="askScene"><i class="guestPic quadrant${q.person}"></i><div><strong>${row[0]}</strong></div></div>
 <div class="questionRelic">${itemArt(q.id)}</div>
 <div class="replyLine"><b>我的回答</b><button class="mini speakReply" aria-pressed="false">语音输入</button></div>
 <form class="replyForm"><textarea maxlength="160" rows="2" placeholder="用自己的话说说看…" aria-label="我的回答"></textarea>
 <small id="micNote" role="status">语音由浏览器识别，可能联网。也可以直接打字。</small>
 <div id="replyFeedback" role="status"></div>
 <div class="actions"><button class="mini hintReply" type="button">线索</button><button type="button" class="mini giveUp">看答案</button><button type="submit" class="gold sendReply">回答</button></div></form>`,'','smallbox interview');
 const box=$('.replyForm textarea'),feedback=$('#replyFeedback'),mic=$('.speakReply'),note=$('#micNote');
 box.value=q.draft||'';
 const stop=replySpeech(mic,box,note);
 cleanup=()=>{stop();if(!q.done)q.draft=box.value};
 const hint=()=>{q.help=true;feedback.textContent='线索 · '+row[2]};
 if(q.help)hint();
 $('.hintReply').onclick=hint;
 const resolve=correct=>{
  if(q.done||currentVisit!==t)return;
  stop();q.done=true;q.correct=correct;q.draft='';
  q.coins=correct?(q.help||q.tries>1?4:8):0;
  if(correct)reward();visitProgress(t);
  $('.replyLine').innerHTML='';
  const another=t.quiz.findIndex(v=>!v.done);
  $('.replyForm').innerHTML=`<div class="responseStamp">${correct?'谢谢你！　+'+q.coins+' 金币':'记下了，下次再试'}</div><p>${itemLabel(q.id)} · ${row[1]}</p>`+
   actions(button('回展厅','close'),another<0?button('完成接待','checkOut','gold'):button('下一位','visitor:'+another,'gold'));
  if(another<0)$('[data-act=checkOut]').onclick=()=>settle(t)
 };
 $('.giveUp').onclick=()=>resolve(false);
 $('.replyForm').onsubmit=e=>{
  e.preventDefault();stop();
  if(q.done||currentVisit!==t)return;
  if(!box.value.trim()){feedback.textContent='先说一句或写下答案吧。';return}
  q.tries++;
  const result=assess(row,box.value);
  if(result.ok)return resolve(true);
  feedback.textContent=result.matched?'答出一部分了，再补一个要点。':'还没对上，换个说法再试试。';
  if(q.tries>=2)hint();
  box.focus()
 };
 box.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('.replyForm').requestSubmit()}}
}

