
/* 原馆六件的编号和存档键保持不变。专厅编号 s0…s11 永远属于各自展厅。 */
const WING_NAMES=['','荆楚简漆','明藩珍宝'];
const LACQUER='https://www.hbww.org.cn/hhfz70n/p/9135.html';
const PORCELAIN='https://www.hbww.org.cn/hhfz70n/p/9138.html';
const ROYAL='https://artsandculture.google.com/story/LQXBlNFSg33YLg?hl=zh-CN';
const WING_ITEMS=[
 // 图集、象限、短名、品名、出土地点、资料、观察点（百分比坐标与半径）
 ['lac',1,'鸳鸯盒','彩绘鸳鸯形盒','随州 · 曾侯乙墓',LACQUER,
  [[30,22,17,'鸳鸯的喙','这件水鸟形漆器其实是个盒子，鸳鸯的身体用来装东西。'],[52,67,23,'腹部的乐人','实物两侧的漆画，一面画撞钟击磬，一面画击鼓舞蹈。']]],
 ['mix',0,'包山楚简','包山楚简','荆门 · 包山二号墓','https://hbww.org.cn/zhujian/p/5369.html',
  [[50,12,17,'最长一枚简的顶端','包山二号墓出土的有字简牍共 278 枚。'],[45,59,26,'简上的墨迹','这批楚简里有司法文书，记录的是楚国处理的具体案件。插画仅示意墨迹。']]],
 ['lac',0,'虎座鸟架鼓','虎座鸟架鼓','枣阳 · 九连墩二号墓','https://m-www.hbww.org.cn/p/6913.html',
  [[23,79,20,'左边的卧虎','两只背向而坐的卧虎托住长腿大鸟，稳住鼓架。'],[49,39,19,'两鸟之间的鼓面','两只鸟把鼓悬在中间。鼓架用黑漆打底，再用红、黄彩绘。']]],
 ['lac',2,'车马漆奁','彩绘人物车马出行图漆奁','荆门 · 包山楚墓','https://www.hbww.org.cn/zgzb/p/6914.html',
  [[40,70,20,'车前的马','展墙的车马取材于这只漆奁。原画沿着外壁绕了一整圈。'],[61,74,13,'伞盖下的车轮','原画展开长 87.4 厘米。画师用五棵柳树隔开出行和迎宾等场景。']]],
 ['mix',1,'双耳杯','彩绘双耳杯','随州 · 曾侯乙墓',LACQUER,
  [[13,48,15,'左边的杯耳','两只扁柄对称伸出。杯身和杯耳由整块木料剜凿而成。'],[49,53,16,'杯身朱红折线','黑漆打底，朱漆勾线。杯身有波折纹，柄上则是回旋纹。']]],
 ['lac',3,'十弦琴','曾侯乙十弦琴','随州 · 曾侯乙墓','https://www.chnmus.net/sitesources/hnsbwy/page_pc/dzjp/mzyp/lwhxs/list1.html',
  [[24,77,19,'宽厚的琴首','琴首宽厚，尾端狭薄。这是战国早期的半箱式琴。'],[83,21,16,'窄而上翘的琴尾','从琴首望向琴尾，琴身逐渐收窄。十弦琴的弦数也与后世常见的七弦琴不同。']]],
 ['tre',0,'高足杯','青花龙纹高足杯','钟祥 · 梁庄王墓',PORCELAIN,
  [[51,74,20,'杯下的高足','碗状的杯身下面接着高足。梁庄王墓中还出土了画仕女赏月的高足杯。'],[37,26,16,'杯壁的龙首','这件永乐青花杯入藏王府后，又配了银盏托和金盖。']]],
 ['mix',3,'宝石金镯','金镶宝石镯','钟祥 · 梁庄王墓','https://artsandculture.google.com/story/VwUBLS7siu-nLg?hl=zh-CN',
  [[47,25,16,'后缘的连接处','镯子由两个半圆形金片合成。一端用活页，另一端用插销，可以开合。'],[31,66,17,'镯上的蓝色宝石','这对金镯出土于王妃棺内的漆匣中。红宝石、蓝宝石和祖母绿都能在实物上找到。']]],
 ['tre',1,'金执壶','金壶','钟祥 · 梁庄王墓',ROYAL,
  [[23,26,16,'细长的壶嘴','这种斟酒用的壶在明代称作酒注，与饮酒的金爵配套。'],[50,91,15,'壶底','底部铭文指向宫廷作坊银作局。壶体和盖分开捶打成形，再焊接起来。']]],
 ['mix',2,'永乐金锭','永乐金锭','钟祥 · 梁庄王墓','https://www.hbww.org.cn/xwdt/p/6897.html',
  [[46,48,15,'金锭收窄的腰部','这里画的是背面。正面铭文中的“西洋等处买到”，让人把钟祥出土的金锭与郑和远航联系起来。'],[69,77,19,'右下较宽的一端','铭文说这块金锭重五十两，纪年永乐十七年，正是郑和第五次下西洋返航的那一年。']]],
 ['tre',2,'金爵','金爵','钟祥 · 梁庄王墓',ROYAL,
  [[49,74,21,'爵底的三足','三只足让爵稳稳地立起。梁庄王还用带槽的托柱来固定爵足。'],[17,18,17,'向左伸出的长口','金壶用来斟，金爵用来饮。明代金制酒具的使用与身份有关。']]],
 ['tre',3,'云龙碗','青花云龙纹碗','武汉 · 流芳明墓',PORCELAIN,
  [[32,50,15,'云中的龙首','这只碗带有“天顺年置”款，为判断同一时期的青花瓷提供了年代依据。'],[50,79,16,'碗下的矮圈足','同样是青花龙纹，武汉出土的碗用矮圈足，钟祥出土的杯却有细长的高足。']]]
];
const wingOf=i=>1+Math.floor(i/6);
const wingIds=h=>h?[0,1,2,3,4,5].map(i=>(h-1)*6+i):[];
const stampLevel=i=>1+(state.study?.[i]||0);
const wingArt=i=>`<i aria-hidden="true" class="art exhibitArt sheet${WING_ITEMS[i][0]} cell${WING_ITEMS[i][1]} crop${i}"></i>`;
const totalHoldings=()=>count()+6*(state.halls-1);
const inStudy=k=>k?.[0]==='s';
const studyBonus=()=>[1,2].reduce((n,h)=>h>=state.halls?n:n+Math.floor(wingIds(h).filter(i=>stampLevel(i)===3).length/2),0);
let loanView=-1;
const onWall=()=>state.hall>0&&(loanView!==state.hall||!inHall().length);
function wingPositions(h,reset=false){
 const records=(state.cases??={});
 if(!records[h]||reset){
  const places=records[h]={};
  wingIds(h).forEach((i,j)=>places[i]=defaultPlace(6,j));
 }
 return records[h]
}
function wingObject(i){
 const h=wingOf(i);
 return wingPositions(h)[i]
}
function sectionArt(i){
 const level=stampLevel(i);
 return `${level===1?'':`<em class="levelTag">L${level}</em>`}${wingArt(i)}${stand}<span>${WING_ITEMS[i][2]}</span>`
}
function wingAlbum(){
 return [1,2].map(h=>`<div class="line hallBand"><b>${HALLS[h]} · ${WING_NAMES[h]}</b>
  ${button(h<state.halls?'进厅 ›':'拓建解锁',h<state.halls?'hall:'+h:'expand','mini')}</div><div class="collection">${wingIds(h).map(i=>
    button(`${wingArt(i)}<b>${WING_ITEMS[i][2]}</b><small>${h<state.halls?'常设 · L'+stampLevel(i):'未开放'}</small>`,h<state.halls?'specimen:'+i:'expand','tile '+(h<state.halls?'':'missing'))).join('')}</div>`).join('')
}
function completeLook(id,step){
 if(wingOf(id)>=state.halls||stampLevel(id)!==step+1||step>1)return false;
 (state.study??={})[id]=step+1;
 if(step===1)announce('新展签 · '+WING_ITEMS[id][2]+'的两处细节已经收录。');
 save();home();return true
}
function showStudy(id){
 const h=wingOf(id),info=WING_ITEMS[id];
 if(!info||h>=state.halls||visiting||editing)return;
 const [, ,short,name,place,source,marks]=info;
 let page=stampLevel(id)===2?1:0,pointer=null;
 modal(name,`${h===1?'战国':'明'}　·　${place}`,`<div class="focusTop"><b></b><button class="mini detailPage"></button></div>
 <div class="focusBoard" tabindex="0" role="group" aria-label="拖动观察镜。方向键移动，回车确认。">
 ${wingArt(id)}<i class="lookAim"></i><div class="focusGlass">${wingArt(id)}</div></div>
 <div class="focusNote" role="status"></div>
 <div class="line focusLinks"><a href="${source}" target="_blank" rel="noopener noreferrer">插画示意 · 查资料 ↗</a>${button('提示','aidMark','mini')}${button('去探秘','explore:'+(id+6),'mini goCase')}<button class="nextMark gold mini"></button></div>`,'album','smallbox focusStudy');
 const board=$('.focusBoard'),lens=$('.focusGlass'),hint=$('.lookAim'),next=$('.nextMark'),msg=$('.focusNote'),aid=$('[data-act="aidMark"]');
 let pos=[50,50];
 function aim(x,y){
  pos=[clamp(x,0,100),clamp(y,0,100)];
  lens.style.left=pos[0]+'%';lens.style.top=pos[1]+'%';
  const art=$('.exhibitArt',lens);
  art.style.left=(50-pos[0]*5)+'%';art.style.top=(50-pos[1]*5)+'%';
  lens.className='focusGlass'+(near()?' found':'')
 }
 function near(){
  const [x,y,r]=marks[page];return Math.hypot(x-pos[0],y-pos[1])<=r
 }
 function pageView(){
  const [x,y,,target,fact]=marks[page],done=stampLevel(id)>page+1;
  $('.focusTop b').textContent=(done?'已识 · ': '找一找 · ')+target;
  $('.detailPage').textContent=(page+1)+' / 2　L'+stampLevel(id)+(stampLevel(id)>1?' ⇄':'');
  $('.detailPage').disabled=stampLevel(id)===1;
  msg.textContent=done?fact:'拖动观察镜，找到后松手';
  hint.style.left=x+'%';hint.style.top=y+'%';hint.hidden=true;
  aid.hidden=done;next.hidden=!done;
  $('.goCase').hidden=!done&&page===1;
  next.textContent=page?'下一件 ›':'另一处 ›';
  aim(...(done?[x,y]:[70,42]))
 }
 function drop(){
  if(near()){
   if(completeLook(id,page))chime(750,.5);
   pageView()
  }else if(stampLevel(id)===page+1)msg.textContent='再找找 · '+marks[page][3]
 }
 function point(e){
  const r=board.getBoundingClientRect();
  aim((e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height)
 }
 board.onpointerdown=e=>{if(pointer!==null||e.button>0)return;pointer=e.pointerId;board.setPointerCapture(pointer);point(e)};
 board.onpointermove=e=>{if(pointer===e.pointerId)point(e)};
 board.onpointerup=e=>{if(pointer!==e.pointerId)return;point(e);pointer=null;drop()};
 board.onpointercancel=()=>pointer=null;
 board.onkeydown=e=>{
  const d={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];
  if(d){e.preventDefault();aim(pos[0]+d[0],pos[1]+d[1])}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();drop()}
 };
 aid.onclick=()=>hint.hidden=!hint.hidden;
 next.onclick=()=>{if(page)showStudy(id%6===5?id-5:id+1);else{page=1;pageView()}};
 $('.detailPage').onclick=()=>{if(stampLevel(id)>1){page=1-page;pageView()}};
 pageView()
}

