
// 图鉴的笔记与入藏状态独立。题目只取自现有展签，判定位置沿用器物的观察坐标。
const FIELD_CUES=[
 ['鹿角','尖喙','鸟足'],['斗字','龙虎','箱身'],['钟架','铜人','钟口'],['简端','墨迹','简文'],['瓶肩','瓶腹','瓶足'],['宝石','花苞','穿孔'],
 ['鸟喙','乐人'],['简端','墨迹'],['卧虎','鼓面'],['骏马','车轮'],['杯耳','折线'],['琴首','琴尾'],
 ['高足','龙首'],['活页','蓝宝石'],['壶嘴','壶底'],['锭腰','锭端'],['三足','长口'],['龙首','圈足']
];
const OBSERVATIONS=[
 '鹿角、鹤喙和鸟足在同一件青铜器上相遇。','箱盖中央是斗字，外围是二十八宿。','一口钟敲正鼓和侧鼓，能奏出两个不同的音。','细窄的竹片编在一起，墨字按纵列书写。','瓶肩有凤穿牡丹，瓶腹的四面各讲一个故事。','下层莲瓣间的小孔，是为了把帽顶缝在帽子上。',
 '盒腹的两幅漆画记录了乐舞场景。','包山出土的楚简记录过司法案件。','两只卧虎托着大鸟，两鸟之间悬着鼓。','漆奁上的车马出行图绕满外壁一周。','杯身和两耳由整块木料剜凿而成。','琴首宽厚，琴尾窄而上翘。',
 '杯身画青花龙纹，下方有又高又细的足。','两个半圆金片靠活页和插销开合。','金壶用于斟酒，金爵用来饮酒。','金锭正面的铭文把钟祥和郑和远航联系起来。','爵底的三足可以卡进托柱的凹槽。','矮圈足托着碗身，与龙纹高足杯正好对照。'
];
const fieldBook=()=>state.explore??={cleared:{},cases:{}};
const unlockedCases=()=>6*state.halls;
const foundCases=()=>Object.keys(state.explore?.cleared||{}).length;
const shuffled=a=>{
 const b=[...a];
 for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b
};
function exhibitCoords(id){
 return id<6?LOOKS[id][4].map(row=>row[1].slice(0,2)):WING_ITEMS[id-6][6].map(pair=>pair.slice(0,2))
}
function newCase(id){
 const chapter=Math.floor(id/6),ids=[0,1,2,3,4,5].map(k=>6*chapter+k);
 const choices=shuffled([id,...shuffled(ids.filter(x=>x!==id)).slice(0,2)]);
 const pieces=shuffled([0,1,2,3,4,5,6,7,8]);
 // 把恰好在原位的块也换走。任意两块可交换，无奇偶性限制。
 pieces.forEach((v,k)=>{if(v===k){const j=(k+1)%9;[pieces[k],pieces[j]]=[pieces[j],pieces[k]]}});
 const turns=Array(9).fill(0);
 for(const j of shuffled([0,1,2,3,4,5,6,7,8]).slice(0,chapter*2))turns[j]=1+Math.floor(Math.random()*3);
 return {phase:0,choices,pieces,turns,identifyOrder:shuffled(choices),identified:[],marks:[],order:shuffled(FIELD_CUES[id].map((_,i)=>i)),moves:0,help:0,wrong:[]}
}
function lockedBit(g,i){return g.pieces[i]===i&&!g.turns[i]}
function placeBit(g,a,b){
 if(![a,b].every(k=>Number.isInteger(k)&&k>=0&&k<9&&!lockedBit(g,k)))return false;
 if(a===b)g.turns[a]=(g.turns[a]+1)%4;
 else for(const p of [g.pieces,g.turns])[p[a],p[b]]=[p[b],p[a]];
 g.moves++;return true
}
function hintPair(g){
 const i=g.pieces.findIndex((_,k)=>!lockedBit(g,k));
 return i<0?null:[i,g.pieces.indexOf(i)]
}
function aidBit(g){
 const pair=hintPair(g);if(!pair)return false;
 const [a,b]=pair;
 if(a!==b)placeBit(g,a,b);else g.moves++;
 g.turns[a]=0;g.help++;return true
}
function discoverEntry(){
 return `<button class="findEntry" data-act="cases"><span>${icon('bulb',24)} 图鉴探秘</span><small>辨纹 · 拼合 · 落印</small><b>${foundCases()}/18 ›</b></button>`
}
function discoveryHub(){
 const d=fieldBook(),n=unlockedCases(),next=Array.from({length:n},(_,i)=>i).find(i=>d.cases[i])??Array.from({length:n},(_,i)=>i).find(i=>!d.cleared[i])??0;
 const group=h=>`<div class="line hallBand"><b>${HALLS[h]}</b><small>${h===0?'可提前探索':'常设展品'}</small></div>
 <div class="collection">${[0,1,2,3,4,5].map(x=>{
  const i=h*6+x;
  return button(`${itemArt(i)}<b>${itemLabel(i)}</b><small>${d.cases[i]?'继续 · '+['辨纹','拼合','落印'][d.cases[i].phase]:d.cleared[i]?'已盖印 ✓':'去探索'}</small>`,'explore:'+i,'tile')
 }).join('')}</div>`;
 modal('图鉴探秘',`印记 ${foundCases()} / 18　·　每件首通 +12 金币`,
  actions(button(d.cases[next]?'接着上次':'出一道题','explore:'+next,'gold','play'),button('随机一件','explore:'+Math.floor(Math.random()*n)))+
  Array.from({length:state.halls},(_,h)=>group(h)).join('')+
  (n<18?'<p class="note">拓建展厅后开放更多探索。</p>':''),'album','caseHub')
}
function openDiscovery(id){
 if(editing||visiting||!Number.isInteger(id)||id<0||id>=unlockedCases())return;
 const d=fieldBook(),g=d.cases[id]??=newCase(id);
 const points=exhibitCoords(id),labels=FIELD_CUES[id],pic=itemArt(id);
 let chosen=-1,clue=false,marked=-1,hold=null;
 const write=()=>save();
 const frame=()=>`<div class="inlay">${pic}</div>`;
 function title(){
  return `<div class="caseSteps">${['辨纹','拼合','落印'].map((s,k)=>`<span class="${g.phase===k?'current':''}">${k<g.phase?'✓':k+1} ${s}</span>`).join('')}</div>`
 }
 modal('图鉴探秘','荆楚藏馆',`<div id="caseZone"></div>`,'cases','caseGame');
 const zone=$('#caseZone');
 const feedback=s=>{$('.caseMsg').textContent=s};
 const announceStage=t=>{$('#title').textContent=t};
 const saveAndDraw=()=>{write();draw()};
 function draw(){
  hold=null;chosen=-1;clue=false;
  if(!g.phase)return identify();
  if(g.phase===1)return assemble();
  stamp()
 }
 function identify(){
  announceStage('这是谁的纹样？');
  const queue=g.identifyOrder??=shuffled(g.choices);
  const known=g.identified??=[];
  const target=queue[known.length];
  // 取器物上有辨识度的局部。猜错后逐步扩大视野。
  const at=[[39,15],[49,38],[67,61],[48,44],[52,44],[48,50],[34,25],[48,33],[23,77],[50,73],[47,57],[44,55],[42,32],[38,63],[43,63],[50,50],[52,43],[40,54]][target];
  const zoom=g.wrong.length?1.5:3;
  zone.innerHTML=title()+`<div class="sampleLens"><div class="evidence" style="transform:scale(${zoom}) translate(${50-at[0]}%,${50-at[1]}%)">${itemArt(target)}</div></div>
   <p class="caseMsg" role="status">${known.length+1} / 3　·　${g.wrong.length?'视野放大了，再找一找':'找出对应的文物'}</p>
   <div class="caseChoices">${g.choices.map(k=>`<button data-pick="${k}" ${g.wrong.includes(k)||known.includes(k)?'disabled':''}>${itemArt(k)}<b>${known.includes(k)?'✓ ':''}${itemLabel(k)}</b></button>`).join('')}</div>
   ${actions(button('放大视野','cluePhoto','mini','bulb'))}`;
  all('[data-pick]').forEach(b=>b.onclick=()=>{
   const v=+b.dataset.pick;
   if(v!==target){if(!g.wrong.includes(v))g.wrong.push(v);chime(175);saveAndDraw();return}
   known.push(v);g.wrong=[];
   if(known.length===3)g.phase=1;
   chime(523+known.length*70);saveAndDraw()
  });
  $('[data-act=cluePhoto]').onclick=()=>{$('.evidence').style.transform='none';feedback('对照轮廓与纹样')};
 }
 function assemble(){
  announceStage(itemLabel(id));
  zone.innerHTML=title()+`<div class="fragments"><div class="tesserae"></div><div class="caseModel" hidden>${frame()}</div></div>
    <p class="caseMsg" role="status">拖动交换，点两次可旋转</p>
    ${actions(button('看原图','modelPiece','mini'),button('转一格','rotatePiece','mini','undo'),button('提示','aidPiece','mini','bulb'))}`;
  const board=$('.tesserae'),model=$('.caseModel'),hint=$('[data-act=aidPiece]'),spin=$('[data-act=rotatePiece]'),preview=$('[data-act=modelPiece]');
  function tiles(){
   board.innerHTML=g.pieces.map((v,k)=>{
    const ready=lockedBit(g,k);
    return `<button data-frag="${k}" class="${ready?'fitted':''}" ${ready?'disabled':''} aria-label="第${k+1}格${ready?'已拼好':''}">
     <span style="transform:rotate(${90*g.turns[k]}deg)"><i class="tileWindow" style="left:${-100*(v%3)}%;top:${-100*Math.floor(v/3)}%">${frame()}</i></span>${ready?'<small>✓</small>':g.turns[k]?'<em>↻</em>':''}</button>`
   }).join('');
   spin.disabled=true;hint.textContent='提示';
   all('[data-frag]').forEach((el,k)=>{
    el.onpointerdown=e=>{
     if(hold||e.button>0||el.disabled||!model.hidden)return;
     el.setPointerCapture(e.pointerId);hold={id:e.pointerId,k,x:e.clientX,y:e.clientY};
    };
    el.onpointermove=e=>{
     if(hold?.id!==e.pointerId)return;
     const dx=e.clientX-hold.x,dy=e.clientY-hold.y;
     if(Math.abs(dx)+Math.abs(dy)<6)return;
     el.style.zIndex='4';el.style.pointerEvents='none';el.style.transform=`translate(${dx}px,${dy}px) scale(1.04)`;
    };
    el.onpointerup=e=>{
     if(hold?.id!==e.pointerId)return;
     const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-frag]');
     hold=null;el.style.zIndex='';el.style.pointerEvents='';el.style.transform='';
     if(!target||target.disabled)return;
     const j=+target.dataset.frag;
     if(k!==j)move(k,j);else choose(k)
    };
    el.onpointercancel=()=>{hold=null;tiles();chosen=-1};
    el.onclick=e=>{if(e.detail===0)choose(k)}
   });
  }
  function choose(k){
   if(lockedBit(g,k))return;
   clue=false;hint.textContent="提示";all(".litFit").forEach(b=>b.classList.remove("litFit"));
   if(chosen<0){
    chosen=k;spin.disabled=false;
    $(`[data-frag="${k}"]`).classList.add('picked');
    feedback('再选一块交换 · 再点原块旋转')
   }else move(chosen,k)
  }
  function move(a,b){
   if(placeBit(g,a,b))after()
  }
  function after(){
   chosen=-1;clue=false;
   const left=g.pieces.filter((_,j)=>!lockedBit(g,j)).length;
   if(!left){g.phase=2;chime(784);saveAndDraw();return}
   write();tiles();chime(380,.17);feedback(`已归位 ${9-left}/9　·　${g.moves} 步`)
  }
  hint.onclick=()=>{
   if(clue){aidBit(g);after();return}
   const [a,b]=hintPair(g);
   chosen=-1;tiles();clue=true;
   for(const k of [a,b])$(`[data-frag="${k}"]`).classList.add('litFit');
   hint.textContent='帮放一块';
   feedback(a===b?'这块在原位，转到正向即可':'交换发光的两块，有箭头的还要转正')
  };
  spin.onclick=()=>{if(chosen>=0)move(chosen,chosen)};
  preview.onclick=()=>{
   model.hidden=!model.hidden;preview.textContent=model.hidden?'看原图':'继续拼图';
   hint.disabled=!model.hidden;spin.disabled=!model.hidden||chosen<0
  };
  tiles()
 }
 function stamp(){
  announceStage(itemLabel(id));
  const current=g.order.find(i=>!g.marks.includes(i));
  if(current===undefined)return finish();
  const rest=g.order.filter(i=>!g.marks.includes(i));
  zone.innerHTML=title()+`<div class="sealField">${pic}
   ${points.map(([x,y],i)=>`<button style="left:${x}%;top:${y}%" data-land="${i}" class="landing ${g.marks.includes(i)?'pressedSeal':''}" aria-label="位置 ${i+1}" ${g.marks.includes(i)?'disabled':''}>${g.marks.includes(i)?'✓':'＋'}</button>`).join('')}</div>
   <p class="caseMsg" role="status">把展签拖到对应位置，也可以点选</p>
   <div class="sealRack">${rest.map(i=>`<button data-seal="${i}">${labels[i]}</button>`).join('')}</div>
   ${actions(button('提示','showSeal','mini','bulb'))}`;
  function select(i){
   marked=i;
   for(const el of all('[data-seal]'))el.setAttribute('aria-pressed',String(+el.dataset.seal===i));
   all('[data-land]').forEach(b=>b.classList.remove('sealHint'));
   feedback(`找一找「${labels[marked]}」`)
  }
  function send(where){
   if(marked<0||g.marks.includes(where))return;
   if(marked!==where){feedback('这里对不上，再试试其他位置');chime(175);return}
   g.marks.push(where);chime(523+g.marks.length*70);marked=-1;write();stamp()
  }
  for(const b of all('[data-seal]')){
   const i=+b.dataset.seal;
   b.onclick=e=>{if(e.detail===0)select(i)};
   b.onpointerdown=e=>{
    if(hold||e.button>0)return;
    select(i);b.setPointerCapture(e.pointerId);hold={id:e.pointerId,x:e.clientX,y:e.clientY}
   };
   b.onpointermove=e=>{
    if(hold?.id!==e.pointerId)return;
    b.style.transform=`translate(${e.clientX-hold.x}px,${e.clientY-hold.y}px)`;b.style.zIndex=5
   };
   b.onpointerup=e=>{
    if(hold?.id!==e.pointerId)return;
    hold=null;b.style.transform='';b.style.zIndex='';
    const board=$('.sealField').getBoundingClientRect();
    const dist=points.map(([x,y],j)=>g.marks.includes(j)?Infinity:Math.hypot(board.left+x*board.width/100-e.clientX,board.top+y*board.height/100-e.clientY));
    const d=Math.min(...dist);if(d<=Math.max(28,board.width*.12))send(dist.indexOf(d))
   };
   b.onpointercancel=()=>{b.style.transform='';b.style.zIndex='';hold=null}
  }
  all('[data-land]').forEach(b=>b.onclick=()=>send(+b.dataset.land));
  $('[data-act=showSeal]').onclick=()=>{$(`[data-land="${marked}"]`).classList.add('sealHint');feedback('放到发光的位置')};
  select(current)
 }
 function finish(){
  if(d.cases[id]!==g)return;
  const first=!d.cleared[id];
  if(first){state.gold+=12;announce(itemLabel(id)+'探秘完成，得到一枚印记。')}
  d.cleared[id]=true;delete d.cases[id];
  save();home();reward();
  const next=Array.from({length:unlockedCases()},(_,k)=>(id+1+k)%unlockedCases()).find(j=>!d.cleared[j]);
  modal(itemLabel(id)+' · 已盖印',`图鉴探秘 ${foundCases()}/18${first?'　+12 金币':''}`,
   `<div class="doneRelic">${pic}</div><p class="oneFact">${OBSERVATIONS[id]}</p>`+
   actions(button('回展厅','close'),button('细看',id<6?'look:'+id:'specimen:'+(id-6)),next===undefined?button('图鉴','album','gold'):button('下一件','explore:'+next,'gold')),'cases','smallbox')
 }
 write();draw()
}

