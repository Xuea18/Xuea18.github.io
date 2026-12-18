/* 新路线与考古共用入藏、陈列和收益。六个记录槽互不覆盖。 */
const PATHS=[[2,3,5],[0,1,4]];
const FACTS=[
 '鹤身与鹿角，合成一只想象中的鸟。',
 '箱盖中央写着“斗”，周围是二十八宿名。',
 '同一口钟，敲正鼓和侧鼓能听到两个音。',
 '秦简上的《法律答问》连偷采桑叶也问到了。',
 '四面开光，分别画着兰、菊、莲、梅鹤。',
 '下层莲瓣间的小孔，能穿线把帽顶缝在帽上。'
];
function progressBook(){
 return state.routes||(state.routes={best:{},runs:{},last:[0,0]})
}
const routeWin=id=>!!state.routes?.best?.[id];
const routeCount=mode=>PATHS[mode].filter(routeWin).length;
function routeBonus(cards){
 return PATHS[0].filter((a,i)=>[a,PATHS[1][i]].every(k=>routeWin(k)&&cards.includes(k))).length*2
}
function routeSave(id,run){
 const diary=progressBook();
 if(run)diary.runs[id]=run;else delete diary.runs[id];
 save()
}
function acquire(id){
 if(earned(id))return false;
 state.placements[id]={hall:state.hall};autoPlace();delete state.steps[id];
 if(id===1)state.star=null;
 if(id===4)delete state.vase;
 announce(ITEMS[id].short+'入藏，'+zoneName(areaOf(id))+'开放参观。');
 return true
}
function routeEnd(mode,lv,score){
 const id=PATHS[mode][lv],pair=PATHS[1-mode][lv],r=progressBook();
 const first=!r.best[id],newPiece=acquire(id);
 if(first)state.gold+=30;
 r.best[id]=Math.min(score,r.best[id]||Infinity);delete r.runs[id];
 if(first)announce(ITEMS[id].short+'点印 · 获得 30 金币');
 const together=first&&routeWin(pair);
 if(together)announce('双印合展 · '+ITEMS[id].short+'与'+ITEMS[pair].short+'同时在展，多来两人。');
 save();home();reward();
 const unit=mode?' 转':' 回合';
 modal(ITEMS[id].name,`${newPiece?'新藏品入馆':'点印成功'}　·　${score}${unit}${first?'　+30 金币':'　最佳 '+r.best[id]+unit}`,
 `<button class="returnArt" data-act="look:${id}" aria-label="看实拍">${art(id)}<span>实拍 ›</span></button>
 <p class="oneFact">${FACTS[id]}</p>
 <button class="matchSeal" data-act="way:${(1-mode)*3+lv}">${art(pair)}${together||routeWin(pair)?'双印 · 同展 +2 人':`再取${ITEMS[pair].short} · 同展 +2 人`} ${icon('right',16)}</button>
 ${actions(button('回馆','close'),button('换一关','way:'+(mode*3+(lv+1)%3)),button('开馆','visit','gold','museum'))}`,'paths','smallbox routeReward')
}
function routeFail(lv){
 const id=PATHS[0][lv];routeSave(id,null);
 modal('灯火暂熄','守馆 · '+ITEMS[id].short,
 `<div class="returnArt">${art(id)}</div><p class="oneFact">先驱散反击最强的器灵身上的雾，或下划一张牌护灯。</p>`+
 actions(button('换条路','paths'),button('再战','way:'+lv,'gold')),'paths','smallbox routeReward')
}
function pathSymbol(k){
 const artwork=[
 `<circle cx="80" cy="64" r="48" fill="url(#wax)" opacity=".6"/>
 ${[0,1,2].map(i=>`<g transform="translate(80 92) rotate(${(i-1)*26}) translate(-26 -76)"><rect width="52" height="76" rx="7" stroke="#eac785" stroke-width="2" fill="${['#286463','#913e2c','#363560'][i]}"/><rect x="5" y="5" width="42" height="66" rx="4" fill="none" stroke="#deb667"/><circle cx="26" cy="37" r="15" stroke="#f2d380" fill="#e79c4d33"/><path fill="#ffdf95" d="M26 12Q26 37 42 37Q26 37 26 62Q26 37 10 37Q26 37 26 12Z"/></g>`).join('')}`,
 `<g stroke="#f3c278" stroke-linejoin="round">${[[78,88,16],[45,70,32],[78,52,51],[111,34,64]].map(([x,y,h])=>`<g transform="translate(${x} ${y})"><path d="M-33 0V${h}l33 16 33-16V0" fill="#163858"/><path d="M0 17V${h+16}L33 ${h}V0" fill="#245d67"/><path d="M-33 0 0-17 33 0 0 17Z" fill="#e3be88"/><path d="M-23 0 0-11 23 0 0 11Z" fill="#357175"/></g>`).join('')}<path d="M99 35V11h24v24M88 15 111 2 134 15Z" stroke-width="3" fill="#9d492e"/></g>`,
 `<circle cx="80" cy="62" r="46" stroke="#f5d392" fill="#d77e3b44" stroke-width="2"/><path d="M18 88 55 41 78 73 99 49 144 88Z" fill="#386371" stroke="#c4b67c"/><path d="M38 109 115 26M98 18l26 25" stroke="#fff0c4" stroke-linecap="round" stroke-width="9"/><path d="M29 85l31 24-24 7Q11 113 29 85" fill="#d6914d" stroke="#ffe097"/>`
 ];
 return `<svg viewBox="0 0 160 126" aria-hidden="true"><defs><radialGradient id="wax"><stop stop-color="#ee9c50"/><stop offset="1" stop-color="#ee9c50" stop-opacity="0"/></radialGradient></defs>${artwork[k]}</svg>`
}
function pathGates(){
 return `<div class="gates">${['守馆','回廊','考古'].map((s,i)=>`<button class="gate gate${i}" data-act="${['guard','maze','map'][i]}">${pathSymbol(i)}<b>${s}</b><small>${['滑牌破雾','转景引灯','拼合寻珍'][i]}</small></button>`).join('')}</div>`
}
function allPaths(){
 modal('今夜去哪里','荆楚藏馆',pathGates()+actions(button('细看实物','look:0'),button('馆长室','op:news'),button('回展厅','close','gold')),'','pathHub')
}
function pathHome(){
 const root=$('#pathDock');
 root.innerHTML=editing||visiting?'':count()?`<div class="pathQuick">${button(`守馆 <i>${routeCount(0)}/3</i>`,'guard')}${button(`回廊 <i>${routeCount(1)}/3</i>`,'maze')}</div>`:pathGates()
}
function openPath(mode,lv=progressBook().last[mode],restart=false){
 if(editing||visiting)return;
 const book=progressBook(),id=PATHS[mode][lv];
 if(restart)delete book.runs[id];
 book.last[mode]=lv;
 const slots=PATHS[mode].map((key,i)=>`<button data-act="way:${mode*3+i}" aria-pressed="${lv===i}" class="scenePick" aria-label="${ITEMS[key].short}">${art(key)}<span>${['立鹤','漆箱','编钟','秦简','梅瓶','帽顶'][key]}</span>${routeWin(key)?'<i>✓</i>':book.runs[key]&&lv!==i?'<i>…</i>':''}</button>`).join('');
 const head=`<div class="routeTop"><div class="routeTabs">${button('守馆','guard',!mode?'litTab':'')}${button('回廊','maze',mode?'litTab':'')}${button('考古','map')}</div><div class="routeBtns">${circle('rules'+mode,'help','玩法')}${circle('again:'+ (3*mode+lv),'undo','重开本关')}${circle('close','close','回馆')}</div></div>`;
 modal(ITEMS[id].short,'',head+`<div class="routeSlots">${slots}</div><div id="rPlay"></div><div class="howBar" hidden></div>`,'','night '+(mode?'corridor':'combat'));
 const tip=$('.howBar');
 $('[data-act=rules'+mode+']').onclick=()=>{
  tip.hidden=!tip.hidden;
  tip.innerHTML=(mode?'拖空处转景，发光的石路可以走。拖灯或点落脚处，集印后入门。':'每张每轮用一次。点按普攻，上划发亮的牌放技能，下划护馆。长按看招式。')+'<button class="mini">收起</button>';
  $('button',tip).onclick=()=>tip.hidden=true
 };
 const reset=$('[data-act="again:'+(3*mode+lv)+'"]');
 reset.onclick=()=>{
  tip.hidden=false;tip.innerHTML='重开当前一关？'+button('重开','resetWay:'+(3*mode+lv),'mini')+'<button class="mini stayPath">继续</button>';
  $('.stayPath').onclick=()=>tip.hidden=true
 };
 if(mode)runGallery(lv,book.runs[id]);else runWatch(lv,book.runs[id])
}
