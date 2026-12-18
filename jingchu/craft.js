// 梅瓶的三个转环共用一张画稿。开光的上下尖跨过接缝，四面各有不同的偏移和花叶。
const VIEWS=[
 ['兰','王羲之爱兰','兰叶细长，向两边舒展。'],
 ['菊','陶渊明爱菊','竹篱旁，菊花开成一簇。'],
 ['莲','周敦颐爱莲','圆叶托着莲花，水面泛起波纹。'],
 ['梅鹤','林和靖爱梅鹤','梅枝横斜，白鹤引颈。']
];
const loops=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function petalFlower(x,y,r,n=6){
 return `<g transform="translate(${x} ${y}) scale(${r})">${loops(n,i=>`<ellipse cy="-5" rx="2.6" ry="5" fill="#f8fbef" stroke-width="1.3" transform="rotate(${i*360/n})"/>`)}<circle r="2.5" fill="#1a5297"/></g>`;
}
function scenePaint(face){
 const shift=[-18,14,-6,24][face];
 const foliage=[
  `<path d="M143 174Q121 123 129 121Q133 148 143 174Q143 131 161 122Q150 145 143 174Q153 142 167 147Q151 154 143 174Q140 141 132 140" fill="#2d609e"/>${petalFlower(131,122,.78,5)}${petalFlower(162,124,.65,5)}`,
  `<path d="M118 155l52-7m-50 13 48-7m-42-8 1 23m12-25 1 25m11-26 1 20m-15 14q-6-32-6-43m11 38q12-28 19-38m-18 40q-4-45 5-55"/>${[[131,134],[156,142],[162,131],[148,121]].map(([x,y])=>petalFlower(x,y,1,10)).join('')}`,
  `<path d="M114 168q22-6 46 0m-36 5h23m-5-7q6-15 0-32m0 29q12-3 17-14m-22 15-9-15"/><path d="M143 138q-16 0-19-14l11 4 7-13 7 13 10-5q-5 17-16 15Zm-2 12q-23 10-26-4 16-8 26 4m10 3q8-16 21-11-1 15-21 11" fill="#5781b0"/><path d="M133 125l10 12 8-11" stroke="white"/>`,
  `<path d="M184 174q-12-23-10-46l-15-10-13 2m28 15-6-22m-4 10-12-9m-42 57q15 2 34-13m-4 1-5 15m12-13-5 13"/><path d="M121 160q7-10 22-6 12 0 5-13-2-7 5-8l9 3-10 2c7 19-3 28-31 22Z" fill="#fff"/><path d="M122 159l13-4 5 4z" fill="#144177"/>${[[157,117],[169,123],[168,111],[145,120],[173,143]].map(([x,y])=>petalFlower(x,y,.58,5)).join('')}`
 ][face];
 const frame=`M${120+shift} 78 Q${124+shift} 101 173 109Q174 132 199 151Q177 166 167 182Q${126+shift} 188 ${120+shift} 227Q${112+shift} 192 73 181Q67 163 41 151Q64 126 65 110Q${112+shift} 101 ${120+shift} 78Z`;
 return `<g fill="none" stroke="#174984" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
 <path d="M96 18q24 4 48 0m-50 6q26 5 52 0M94 38q26 5 52 0M63 55q64 8 114 0M46 69q68 11 148 0M58 226q62 16 124 0M51 231q69 18 138 0M67 266q53 10 106 0m-106 6q53 10 106 0M60 284q60 8 120 0" stroke-width="3"/>
 ${loops(9,i=>`<path d="M${41+i*19} 62q7 11 14 0q-1-5-6 0M${45+19*i} 240q0 9 8 24q10-21 6-24l-6 11Z" fill="#315f97"/>`)}
 ${loops(7,i=>petalFlower(30+i*30,86+5*(i%2),1.06,8)+petalFlower(37+i*28,213-(i%2)*5,.96))}
 <path d="M40 102q21-20 39-11t45 0t72-4M42 222q28-28 55-4t59-7t40 4" stroke-width="3"/>
 <path d="${frame}" stroke-width="8" fill="#edf5f0"/><path d="${frame}" stroke="#f9fcf4"/>
 <path d="M53 152q22-2 29-14t14 8l13-14q10 2 16 10m-55 14 39 3 11-4m-31 20q32-6 66 2m-43 5h28" stroke="#729abd" stroke-width="1.4"/>
 <g transform="translate(${face%2*5} 0)"><path d="M76 166l11-28q7-9 17 1l11 12 10-1-13 11-9-4 8 12q-19 6-35-3Z" fill="#527ca9"/>
 <path d="M87 160l9-19q10 23 20 15m-35 9 21 1" stroke="white"/><path d="M93 135q-12-13 1-16 6-3 8 5l4 4-3 1-1 6Z" fill="#faf9eb"/>
 <path d="M87 128l-3-10 5-1-3-7 9 1 2 6 6 4-11 2Z" fill="#133f74"/><path d="M100 125v1m-6 7 7 11 2-13" stroke-width="2.6"/></g>
 ${foliage}
 <path d="M${120+shift} 76v10m0 133v13" stroke-width="4"/>
 </g>`;
}
function vessel(){
 const body='M96 12Q120 8 144 12L143 22Q130 27 136 40C144 55 201 44 207 104C211 149 162 234 174 274L179 289Q120 302 61 289L66 274C78 234 29 149 33 104C39 44 96 55 104 40Q110 27 97 22Z';
 return `<svg class="vessel" viewBox="0 0 240 308" aria-label="四爱图梅瓶纹样示意" role="img">
 <defs><clipPath id="bodyClip"><path d="${body}"/></clipPath><linearGradient id="glaze"><stop stop-color="#12334f" stop-opacity=".68"/><stop offset=".19" stop-color="#446285" stop-opacity=".23"/><stop offset=".32" stop-color="#fff" stop-opacity=".18"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset=".83" stop-color="#275264" stop-opacity=".27"/><stop offset="1" stop-color="#12334f" stop-opacity=".85"/></linearGradient>
 ${loops(4,i=>`<g id="painting${i}">${scenePaint(i)}</g>`)}
 ${loops(3,i=>`<clipPath id="band${i}"><rect x="20" y="${[0,104,198][i]}" width="200" height="${[104,94,110][i]}"/></clipPath>`)}</defs>
 <ellipse cx="120" cy="292" rx="96" ry="13" fill="#050d26" opacity=".5"/>
 <path fill="#f4f8ed" stroke="#ffebc3" stroke-width="2" d="${body}"/>
 <g clip-path="url(#bodyClip)">${loops(3,i=>`<g clip-path="url(#band${i})"><g class="enamel"></g></g>`)}
 <path d="${body}" fill="url(#glaze)"/><path d="M68 68Q39 88 55 140" stroke="#fff" opacity=".37" stroke-width="7" fill="none" stroke-linecap="round"/>
 <path class="joints" stroke="#081736" stroke-width="2" stroke-dasharray="4 2" d="M30 104H210M30 198H210"/></g><ellipse cx="120" cy="13" rx="24" ry="3" fill="#163962" stroke="#c6dfeb"/></svg>`;
}
const wrapFace=i=>(i%4+4)%4;
function decorateVase(rings,offset=[0,0,0]){
 all('.enamel').forEach((el,i)=>{
  const x=offset[i];
  el.innerHTML=[-1,0,1].map(k=>`<use href="#painting${wrapFace(rings[i]+k)}" x="${k*178+x}"/>`).join('');
 });
}
function sideControls(key,label){
 return `<button class="turnLeft" data-turn="${key}" aria-label="向左转${label}">${icon('left')}</button><button class="turnRight" data-turn="${key}" aria-label="向右转${label}">${icon('right')}</button>`;
}
// 只在松手后换面。拖动时画稿在釉色高光之下连续移动。
function dragVase(el,read,onTurn){
 let drag;
 el.onpointerdown=e=>{
  if(drag||e.target.closest('button'))return;
  const rect=($('.vessel',el)||el).getBoundingClientRect(),v=(e.clientY-rect.top)/rect.height;
  drag={id:e.pointerId,layer:v<104/308?0:v<198/308?1:2,x:e.clientX,w:rect.width};
  el.setPointerCapture(e.pointerId);
 };
 el.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const data=read(),dx=clamp(240*(e.clientX-drag.x)/drag.w,-178,178);
  decorateVase(data.rings,data.rings.map((_,i)=>data.joined||drag.layer===i?dx:0));
 };
 el.onpointerup=el.onpointercancel=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {layer,x,w}=drag;drag=null;
  if(e.type!=='pointercancel'&&Math.abs(e.clientX-x)>w*.1)onTurn(layer,e.clientX<x?1:-1);
  else decorateVase(read().rings);
 };
}
function vasePhoto(face,detail=true){
 const [cx,cy,factor]=FOUR[face][3];
 const transform=detail?'scale('+factor+') translate('+(50-cx)+'%,'+(50-cy)+'%)':'none';
 return `<div class="realFace"><i role="img" aria-label="${FOUR[face][1]}展览实拍" class="shot-p${face}" style="transform:${transform}"></i></div>`
}
function vaseGame(open,complete){
 const keep=()=>!earned(4);
 let magnify=true;
 let rings=keep()&&state.vase?state.vase.slice():[1,3,2],joined=false;
 function paint(){
  const face=rings[1],matching=rings.filter(v=>v===face).length;
  if(keep()){state.vase=rings.slice();save()}
  if(matching===3&&!joined){joined=true;reward()}
  const label=joined?FOUR[face]:VIEWS[face];
  const photo=vasePhoto(face,magnify);
  open(`<div class="line"><b id="progress">${joined?'四爱图　·　展览实拍':'与瓶腹相合　'+matching+' / 3'}</b>${joined?'<small>第 '+(face+1)+' 面 / 4</small>':button('提示','vaseHint','mini','bulb')}</div>
  <div class="turntable ${joined?'whole':''}">${vessel()}${joined?photo+sideControls(1,'梅瓶'):['瓶肩','瓶腹','瓶足'].map((s,i)=>`<div class="tier ${rings[i]===face?'match':''}">${sideControls(i,s)}<span>${s}<b>${VIEWS[rings[i]][0]}</b></span></div>`).join('')}</div>
  <p id="feedback">${joined?`<b>${label[1]}</b>　${label[2]}`:'左右滑动三段瓶身，让同一幅画的青花纹样接起来。'}</p>
  ${joined?'<div class="faceInfo">'+credit('p'+face)+'</div>'+actions(button(magnify?'看整瓶':'看画面','faceSize'),button('收入馆藏','takeVase','gold','ok')):'<small>转环为解谜示意，合纹后可看四面实拍。</small>'}`,'compact porcelain');
  decorateVase(rings);
  const turn=(i,dir)=>{
   rings=rings.map((v,j)=>joined||i===j?wrapFace(v+dir):v);
   chime(480+70*rings[i],.3);paint();
  };
  all('[data-turn]').forEach(b=>b.onclick=()=>turn(+b.dataset.turn,b.matches('.turnLeft')?1:-1));
  dragVase($('.turntable'),()=>({rings,joined}),turn);
  if(joined){
   $('[data-act=faceSize]').onclick=()=>{magnify=!magnify;paint()};
   $('[data-act=takeVase]').onclick=()=>{delete state.vase;complete()};
  }
  else $('[data-act=vaseHint]').onclick=()=>{
   const i=rings[0]!==face?0:2,dir=wrapFace(face-rings[i]);
   const side=dir===3?'右':'左';
   all('.tier')[i].querySelector(dir===3?'.turnRight':'.turnLeft').classList.add('target');
   $('#feedback').textContent=`把${i?'瓶足':'瓶肩'}向${side}转 ${dir===3?1:dir} 格，和瓶腹的「${label[0]}」对齐。`;
  };
 }
 paint();
}
// 灯沿弧线移动。两层花影的位移量不同，灯与花心同轴时才能合成完整的莲纹。
const lampGoal=68;
function lotusScene(){
 return `<div class="lightStage">
 <svg viewBox="0 0 360 320" class="lampSky" aria-hidden="true">
 <defs><linearGradient id="beam" x2="0" y2="1"><stop stop-color="#fff3ba" stop-opacity=".68"/><stop offset="1" stop-color="#ec9445" stop-opacity=".02"/></linearGradient>
 <radialGradient id="sun"><stop stop-color="#fff5c2"/><stop offset=".23" stop-color="#ffeaa0"/><stop offset="1" stop-color="#f79c25" stop-opacity="0"/></radialGradient></defs>
 <path d="M28 64Q180-8 332 64" stroke="#f4c88a" opacity=".55" stroke-dasharray="2 5" fill="none"/>
 ${loops(11,i=>`<circle cx="${28+i*30.4}" cy="${28+36*((i-5)/5)**2}" fill="#fdd792" r="1.7"/>`)}
 <ellipse cx="180" cy="264" rx="149" ry="52" stroke="#dba557" stroke-opacity=".45" fill="#09152f"/>
 <ellipse cx="180" cy="264" rx="137" ry="45" stroke="#dba557" stroke-opacity=".38" stroke-dasharray="1 4" fill="#151e38"/>
 <path id="beamPath" fill="url(#beam)"/><g id="lamplight"><circle r="44" fill="url(#sun)"/><circle r="15" fill="#dd8537" stroke="#ffda8f"/><path d="M-10 8L0-14 10 8Q0 19-10 8Z" fill="#ffeba7"/><path d="M-15 10h30m-26 4h22" stroke-width="3" stroke="#633421"/></g></svg>
 ${art(5)}
 <svg viewBox="0 0 360 320" class="bloom" aria-hidden="true">
 <circle class="flare" cx="184" cy="105" r="47" fill="url(#sun)"/>
 <path class="flare" d="M184 76l3 25 19 4-19 3-3 27-3-27-18-3 18-4Z" fill="white"/>
 <g id="petals" transform="translate(180 272)"></g></svg>
 <input class="lampRail" type="range" min="0" max="100" step="1" aria-label="左右移动灯盏" value="12">
 </div>`;
}
function drawLamp(v){
 const d=(v-lampGoal),x=28+3.04*v,y=28+36*((v-50)/50)**2;
 $('#lamplight').setAttribute('transform',`translate(${x} ${y})`);
 $('#beamPath').setAttribute('d',`M${x} ${y}L${236-d*1.45} 275H${78-d*1.45}Z`);
 $('.lightStage').style.setProperty('--shine',v===lampGoal?1:Math.max(0,.6-Math.abs(d)*.021));
 const flower=i=>`<path transform="rotate(${(i-3)*24}) scale(${1-.08*Math.abs(3-i)})" d="M0 13Q-31-12 0-49Q31-12 0 13ZM0 6V-33"/>`;
 $('#petals').innerHTML=`<g fill="none" stroke="#fae0a2" opacity=".6" stroke-dasharray="3 3">${loops(7,flower)}</g>`+
 [0,6,1,5,2,4,3].map(i=>`<g transform="translate(${-d*(i%2?.63:1.28)} 0) skewX(${d*.35})" fill="${v===lampGoal?'#e79735':i%2?'#765134':'#42313b'}" fill-opacity=".88" stroke="${v===lampGoal?'#fff2ac':'#dba766'}" stroke-width="1.8">${flower(i)}</g>`).join('');
}
function bindLamp(onLight,feedback){
 const rail=$('.lampRail');
 let lit=false;
 drawLamp(+rail.value);
 const move=()=>{
  if(lit)return;
  const v=+rail.value,dist=Math.abs(v-lampGoal);
  if(dist<=4){
   lit=true;rail.value=lampGoal;rail.disabled=true;drawLamp(lampGoal);
   chime(784,1);chime(987,1,.13);onLight();
  }else{
   drawLamp(v);feedback?.(dist,v<lampGoal?'右':'左');
  }
 };
 rail.oninput=move;
 const area=$('.lightStage');
 // 点击或拖动灯、光束、投影均可。键盘使用原生滑块。
 const set=e=>{
  const r=area.getBoundingClientRect();
  rail.value=Math.round(clamp(((e.clientX-r.left)*360/r.width-28)/3.04,0,100));move()
 };
 let pointer=null;
 area.onpointerdown=e=>{if(lit||e.target===rail)return;area.setPointerCapture(e.pointerId);pointer=e.pointerId;set(e)};
 area.onpointermove=e=>{if(e.pointerId===pointer&&!lit)set(e)};
 area.onpointerup=area.onpointercancel=()=>pointer=null;
}
function lotusGame(open,complete){
 open(`<div class="line"><b id="progress">拂尘 ✓　描金 ✓　观影</b>${button('提示','beamHint','mini','bulb')}</div>
 ${lotusScene()}<p id="feedback" aria-live="polite">左右拖动灯盏，让七片花影落进底座的虚线里。</p>
 <small>光影机关为游戏创作</small>${actions(button('完成修复','takeCrown','gold','ok'))}`,'compact lotus');
 const take=$('[data-act=takeCrown]'),hint=$('[data-act=beamHint]');
 take.disabled=true;take.onclick=complete;
 hint.onclick=()=>{$('#feedback').textContent='把灯盏移到右侧第三、四个刻度之间，花影会向左移动。'};
 bindLamp(()=>{
  $('#progress').textContent='修复完成　·　金莲重现';
  $('#feedback').textContent='七瓣归位，花蕾上的淡黄宝石亮起来了。';
  take.disabled=false;hint.disabled=true;
 },(dist,dir)=>$('#feedback').textContent=`${dist<14?'快合上了，':'看底座的虚线，'}再向${dir}移一点。`);
}
