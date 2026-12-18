// 坐标为石路平面 x、y 与高度 z。绘制和连通判定共享正交投影。
const GARDENS=[
 {pads:[[[0,0,0],[-1,0,0],[-2,0,0]],[[-4,1,-2],[-3,1,-2]],[[-4,3,0],[-4,4,0],[-4,5,0]]],start:0,door:7,keys:[2,3],words:['翼','角']},
 {pads:[[[0,0,0],[-1,0,0],[-2,0,0]],[[-2,2,1],[-3,2,1]],[[1,-2,1],[1,-3,1]],[[2,0,0],[2,1,0]]],start:0,door:8,keys:[4,6],words:['龙','虎']},
 {pads:[[[0,0,0],[-1,0,0],[-1,1,0]],[[0,-1,2],[0,0,2]],[[-3,2,1],[-3,3,1]],[[-1,-3,0],[-1,-4,0]],[[-1,3,0],[-1,4,0]]],start:1,door:0,keys:[3,8,6,10],words:['兰','菊','莲','梅']}
];
function isoTiles(g,angle){
 const c=Math.cos(angle*Math.PI/2),s=Math.sin(angle*Math.PI/2);
 return g.pads.flatMap((a,pad)=>a.map(([x,y,z])=>{
  const u=x*c-y*s,v=x*s+y*c;
  return {x:u-v,y:u+v-2*z,z,pad}
 }))
}
function pathsFrom(g,angle,origin){
 const points=isoTiles(g,angle),paths=points.map(()=>null),queue=[origin];
 paths[origin]=[origin];
 if(!Number.isInteger(angle))return paths;
 while(queue.length){
  const a=queue.shift(),p=points[a];
  points.forEach((q,i)=>{
   if(paths[i]||Math.abs(Math.abs(p.x-q.x)-1)>1e-5||Math.abs(Math.abs(p.y-q.y)-1)>1e-5)return;
   paths[i]=[...paths[a],i];queue.push(i)
  })
 }
 return paths
}
function travelEdges(g,s){
 const edges=[];
 for(const d of [-1,1])edges.push({move:d,s:{...s,angle:(s.angle+d+4)%4}});
 const paths=pathsFrom(g,s.angle,s.at);
 paths.forEach((p,i)=>{
  if(!p||s.at===i)return;
  if(!g.keys.includes(i)&&i!==g.door&&g.pads.flat()[i][2]===g.pads.flat()[s.at][2])return;
  edges.push({tile:i,s:{...s,at:i,bits:p.reduce((v,j)=>v|markAt(g,j),s.bits)}})
 });
 return edges
}
function markAt(g,i){const k=g.keys.indexOf(i);return k<0?0:1<<k}
const allMarks=(g,s)=>s.bits===(1<<g.keys.length)-1;
const atGate=(g,s)=>allMarks(g,s)&&s.at===g.door;
// 提示从当前站位重新搜索，允许玩家走回岔路。
function guideMove(g,start){
 const q=[{s:start}],seen=new Set();
 while(q.length){
  const {s,first}=q.shift(),key=[s.at,s.angle,s.bits].join();
  if(seen.has(key))continue;
  seen.add(key);if(atGate(g,s))return first;
  for(const b of travelEdges(g,s))q.push({s:b.s,first:first||b})
 }
}
function isoScene(g,angle,origin){
 const tiles=isoTiles(g,angle);
 const bounds=k=>[Math.min(...tiles.map(t=>t[k])),Math.max(...tiles.map(t=>t[k]))];
 const [l,r]=bounds('x'),[top,bottom]=bounds('y');
 const size=Math.min(61,605/(r-l+2.45),615/(bottom-top+2.6));
 for(const t of tiles){t.X=320+(t.x-(l+r)/2)*size;t.Y=220+(t.y-(top+bottom)/2)*size*.5}
 return {tiles,size,paths:pathsFrom(g,angle,origin)}
}
function terrace(scene,angle,lv){
 const {size,tiles,paths}=scene;
 const a=angle*Math.PI/2,c=Math.cos(a),s=Math.sin(a),scale=size/50;
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[(x*(c-s)-y*(c+s))*25,((x+y)*c+(x-y)*s)*12.5]);
 const edges=corners.map((p,i)=>[p,corners[(i+1)%4]]);
 const order=tiles.map((p,i)=>i).sort((i,j)=>tiles[i].Y-tiles[j].Y);
 const stone=order.map(i=>{
  const t=tiles[i],h=55+Math.max(0,t.z)*19+((i+t.pad*3)%4)*8;
  return `<g transform="translate(${t.X} ${t.Y}) scale(${scale})">
   ${edges.map(([[x,y],[u,v]])=>{
    if(x<=u)return '';
    return `<g transform="matrix(${(u-x)/100} ${(v-y)/100} 0 1 ${x} ${y})">
    <rect width="100" height="${h}" fill="url(#${y<v?'lapis':'jade'})"/>
    <path d="M0 8H100M0 14H100M0 ${h-9}H100M4 15V${h-9}M96 15V${h-9}" stroke="#deb574" stroke-width="1.5" fill="none"/>
    <path d="M25 18H75V${h-16}H25Z" fill="#12253f" stroke="#986936" stroke-width="2"/>
    <path d="M35 21V${h-18}M50 21V${h-18}M65 21V${h-18}" stroke="${(i%3)?'#d5974f':'#ffe4a3'}" stroke-width="5"/>
    <rect width="100" height="6" fill="#d58a46"/><rect y="${h-7}" width="100" height="7" fill="#301b34"/></g>`
   }).join('')}
   ${i%2?'':`<path d="M0 ${h+21}v31m-3-12h6l-3 5Z" stroke="#d69551" stroke-width="1.8"/>`}</g>`
 }).join('');
 const tops=order.map(i=>{
  const t=tiles[i],lit=paths[i],color=['#376b77','#804738','#585a89'][lv];
  return `<g transform="translate(${t.X} ${t.Y}) scale(${scale})">
   <polygon points="${corners.map(p=>p.join(',')).join(' ')}" fill="${lit?'#ffc476':'#baa47f'}" stroke="#ffdc99" stroke-width="1.6"/>
   <polygon points="${corners.map(p=>p.join(',')).join(' ')}" transform="scale(.88)" fill="${lit?'#348485':color}" stroke="#704329"/>
   <ellipse rx="12" ry="6" fill="${lit?'#fff4ae':'#efc887'}" opacity="${lit?'.65':'.32'}"/>
   <ellipse rx="18" ry="9" stroke="#f8d69d" stroke-dasharray="3 3" fill="none"/></g>`
 }).join('');
 const bridges=paths.map((p,i)=>{
  if(!p||p.length<2)return '';
  const t=tiles[i],prev=tiles[p[p.length-2]];
  return `<path d="M${prev.X} ${prev.Y}L${t.X} ${t.Y}" stroke="#fff1a2" stroke-width="${scale*5}" stroke-linecap="round" filter="url(#gleam)"/>`
 }).join('');
 return `<defs>${['lapis','jade'].map((id,i)=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${i?'#36676b':'#325780'}"/><stop offset="1" stop-color="#15213b"/></linearGradient>`).join('')}<filter id="gleam" width="200%" height="200%" x="-50%" y="-50%"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>${stone}${tops}${bridges}`
}
function skyDial(angle){
 const tick=Array.from({length:4},(_,j)=>{
  const a=(angle+j)*Math.PI*.5;
  return `<g transform="translate(${247*Math.sin(a)} ${53*Math.cos(a)})">
   <path d="M0-7 12 0 0 7-12 0Z" fill="${j===0?'#ffdb88':'#18213e'}" stroke="#f2c886"/>
   <circle r="2" fill="${j===0?'#613423':'#f2c886'}"/></g>`
 }).join('');
 return `<g transform="translate(320 358)" fill="none" pointer-events="none">
  <g stroke="#e5b66c" opacity=".54"><ellipse rx="247" ry="53"/>
   <ellipse rx="232" ry="48" stroke-dasharray="2 9" stroke-width="2"/>
   <ellipse rx="202" ry="38" stroke="#c89455" opacity=".6"/></g>
  ${tick}<g stroke="#ffdc93" stroke-width="2.5" stroke-linecap="round" opacity=".86">
  <path d="M-40 79Q-90 76-136 67l12-5m-12 5 9 9M40 79Q90 76 136 67l-12-5m12 5-9 9"/>
  </g></g>`
}
function palaceDoor(open){
 return `<g class="moonArch"><path d="M-23 1V-48h46V1M-29 1h12M17 1H29" fill="${open?'#ffdc7c':'#1a2034'}" stroke="#99422b" stroke-width="8"/><path d="M-24 1V-48h48V1M-18 1v-42h36V1" stroke="#edbd6d" stroke-width="2" fill="none"/>
 <path d="M-43-54Q-26-47 0-73Q24-48 43-54L32-43H-32Z" fill="#123b54" stroke="#ffd382" stroke-width="2"/><path d="M-42-54Q0-44 42-54M0-82v12M-36-48v20M36-48v20" fill="none" stroke="#d69449" stroke-width="3"/>
 <path d="M-31-46h62" stroke="#fcd598" stroke-width="3"/><circle cy="-22" r="11" fill="${open?'#fff7c1':'#67383a'}" stroke="#ffcf80"/><text y="-17" font-size="14" fill="${open?'#703820':'#f6d192'}">${open?'归':'封'}</text></g>`
}
function lightBird(x,y,scale=1){
 return `<g transform="translate(${x} ${y}) scale(${scale})" data-light="yes">
 <ellipse rx="18" ry="7" fill="#f8ee99" opacity=".65"/><g class="floatLamp">
 <path d="M0-6V-23M0-46v-12" stroke="#f9c56a" stroke-width="3"/>
 <path d="M-11-46h22l7 15-7 14h-22l-7-14Z" fill="#df5027" stroke="#ffcf65" stroke-width="3"/>
 <path d="M-5-45H5L9-31 5-18H-5L-9-31Z" fill="#ffed8c"/><path d="M-13-47h26M-12-16h24" stroke-width="4" stroke="#7e361d"/>
 </g><circle cy="-27" r="24" fill="transparent"/></g>`
}
function runGallery(lv,run){
 const g=GARDENS[lv],id=PATHS[1][lv],s=run||{angle:0,at:g.start,bits:0,turns:0};
 const play=$('#rPlay');
 play.innerHTML=`<div class="stoneHUD"><span>转景 <b id="spins"></b></span><div class="keyRow"></div><button class="mini pathHint">${icon('bulb',16)}提示</button></div>
 <div class="floatingWorld"><svg class="world" viewBox="0 0 640 472" role="img" aria-label="拖动旋转楼阁，沿亮起的石路移动灯笼"></svg></div>
 <div class="compass"><button data-turn-step="-1" aria-label="左转">${icon('left')}</button><div><b class="stoneCue" role="status"></b><div class="turnNotches"></div></div><button data-turn-step="1" aria-label="右转">${icon('right')}</button></div>`;
 const svg=$('.world'),cue=$('.stoneCue'),root=$('.floatingWorld');
 let scene,drag=null,raf=0,busy=false,closed=false,highlight=-1;
 const persist=()=>routeSave(id,s);
 function labels(){
  $('#spins').textContent=s.turns;
  $('.keyRow').innerHTML=g.words.map((w,j)=>`<i class="${s.bits&(1<<j)?'got':''}">${w}</i>`).join('');
  $('.turnNotches').innerHTML=loops(4,j=>`<i class="${j===s.angle?'on':''}"></i>`);
  const dest=allMarks(g,s)?'归门':g.words.find((w,j)=>!(s.bits&(1<<j)));
  cue.textContent=allMarks(g,s)&&scene.paths[g.door]?'引灯入门':scene.paths.some((p,i)=>p&&scene.tiles[i].pad!==scene.tiles[s.at].pad)?'石路已接 · 拖灯或点亮路':`左右拖景接路 · 寻${dest}`
 }
 function draw(angle=s.angle){
  scene=isoScene(g,angle,s.at);
  const {tiles,size,paths}=scene,sc=size/50;
  const markers=tiles.map(({X,Y},i)=>{
   const j=g.keys.indexOf(i),taken=markAt(g,i)&s.bits;
   const gate=i===g.door;
   const words=gate?palaceDoor(allMarks(g,s)):j<0?'':`<g transform="translate(0 -23)"><circle r="19" fill="${taken?'#245d54':'#5a2c35'}" stroke="#ffe69f" stroke-width="2"/>
   <text y="7" fill="#ffedaa" font-size="21">${taken?'✓':g.words[j]}</text></g>`;
   const dot=highlight===i?`<ellipse class="pickStone" rx="35" ry="18" fill="#ffdf7555" stroke="white" stroke-width="4"/>`:'';
   return `<g transform="translate(${X} ${Y}) scale(${sc})" data-stone="${i}">${words}${dot}</g>`
  }).join('');
  const p=tiles[s.at];
  svg.innerHTML=skyDial(angle)+terrace(scene,angle,lv)+markers+`<g id="floatingLamp">${lightBird(p.X,p.Y,sc)}</g>`
 }
 function still(){draw();labels();persist()}
 function animate(duration,frame,done){
  let start=null;busy=true;
  function tick(now){
   if(closed)return;
   if(start===null)start=now;
   const u=Math.min(1,(now-start)/duration);
   frame(u);
   if(u<1)raf=requestAnimationFrame(tick);
   else{busy=false;done()}
  }
  raf=requestAnimationFrame(tick)
 }
 function rotate(dir,from=s.angle){
  const to=s.angle+dir;highlight=-1;
  animate(270,u=>draw(from+(to-from)*(1-(1-u)**3)),()=>{
   s.angle=(to+4)%4;if(dir)s.turns++;
   still();if(scene.paths.some((p,i)=>p&&scene.tiles[i].pad!==scene.tiles[s.at].pad)){
    chime(523,.8);chime(784,.7,.09)
   }else chime(293,.36)
  })
 }
 function walk(i){
  if(busy||closed)return;
  const p=scene.paths[i];
  if(!p){cue.textContent='石路未接 · 拖动转景';chime(146,.3);return}
  if(p.length<=1)return;
  highlight=-1;draw();
  const {tiles,size}=scene,lamp=$('#floatingLamp');
  let last=0;
  animate((p.length-1)*225,v=>{
   const step=v*(p.length-1),j=Math.min(p.length-2,Math.floor(step)),a=tiles[p[j]],b=tiles[p[j+1]],f=step-j;
   lamp.innerHTML=lightBird(a.X+(b.X-a.X)*f,a.Y+(b.Y-a.Y)*f-6*Math.sin(f*Math.PI),size/50);
   if(Math.floor(step)>last){last=Math.floor(step);chime(349+last*44,.25)}
  },()=>{
   const prev=s.bits;s.at=i;
   for(const t of p)s.bits|=markAt(g,t);
   if(atGate(g,s)){routeEnd(1,lv,s.turns);return}
   still();
   if(s.bits!==prev){
    chime(659,.6);chime(988,.65,.1);
    const seen=g.keys.findIndex((t,j)=>!((prev>>j)&1)&&((s.bits>>j)&1));
    const words=[['鹤翼向两侧展开','头顶生出鹿角'],['箱盖绘青龙','箱盖绘白虎'],['王羲之爱兰','陶渊明爱菊','周敦颐爱莲','林和靖爱梅鹤']];
    cue.textContent=words[lv][seen]+(allMarks(g,s)?' · 归门':' · 再寻一印')
   }
   else if(i===g.door)cue.textContent='先集齐上方的印记'
  })
 }
 // 坐标转换考虑 SVG 的留白。沿用画布命中区，避免相邻高低层误触。
 function point(e){
  const r=svg.getBoundingClientRect(),scale=Math.min(r.width/640,r.height/472);
  return [(e.clientX-r.left-r.width/2)/scale+320,(e.clientY-r.top-r.height/2)/scale+236]
 }
 function pick(e){
  const [x,y]=point(e);
  let best=-1,score=1.3;
  scene.tiles.forEach((t,i)=>{
   const d=Math.hypot((x-t.X)/scene.size,(y-t.Y)/scene.size*1.5);
   const hit=scene.paths[i]?d:d+.22;
   if(hit<score){best=i;score=hit}
  });
  return best
 }
 function landing(e){
  const [x,y]=point(e);
  for(const j of [...g.keys,g.door]){
   const p=scene.tiles[j];
   if(scene.paths[j]&&Math.hypot(p.X-x,p.Y-scene.size*.45-y)<scene.size*.48)return j
  }
  return pick(e)
 }
 root.onpointerdown=e=>{
  if(busy||drag||e.button>0)return;
  const mark=e.target.closest('[data-stone]');
  const move=!!e.target.closest('[data-light]')||(!mark&&pick(e)===s.at);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,move,i:mark?+mark.dataset.stone:pick(e),step:0};
  root.setPointerCapture(e.pointerId)
 };
 root.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||busy)return;
  if(drag.move){
   const [x,y]=point(e);
   const hit=landing(e),next=scene.paths[hit]&&hit!==s.at?hit:-1;
   if(next!==highlight){highlight=next;draw()}
   $('#floatingLamp').innerHTML=lightBird(x,y+16,scene.size/50);
   return
  }
  const dx=e.clientX-drag.x;
  if(Math.abs(dx)<5&&!drag.step)return;
  drag.step=clamp(dx/Math.min(180,root.clientWidth*.36),-1,1);
  draw(s.angle+drag.step)
 };
 root.onpointerup=root.onpointercancel=e=>{
  if(!drag||drag.id!==e.pointerId||busy)return;
  const d=drag;drag=null;
  if(e.type==='pointercancel'){highlight=-1;draw();return}
  const dx=e.clientX-d.x;
  if(d.move){
   const i=landing(e);
   highlight=-1;draw();
   if(i>=0)walk(i);return
  }
  if(Math.abs(dx)>=14||d.step)return rotate(Math.abs(dx)>28?Math.sign(dx):0,s.angle+d.step);
  if(d.i>=0)walk(d.i)
 };
 all('[data-turn-step]').forEach(el=>el.onclick=()=>{if(!busy&&!drag)rotate(+el.getAttribute('data-turn-step'))});
 $('.pathHint').onclick=()=>{
  if(busy||drag)return;
  const next=guideMove(g,s);if(!next)return;
  highlight=next.tile??-1;draw();
  cue.textContent=next.move?(next.move>0?'向右转一次 →':'← 向左转一次'):'把灯引到发光的圆圈'
 };
 const keys=e=>{
  if(busy||drag)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-1:1)}
  if(e.key===' '&& !e.target.closest('button')){const n=guideMove(g,s);if(n?.tile!==undefined){e.preventDefault();walk(n.tile)}}
 };
 document.addEventListener('keydown',keys);
 cleanup=()=>{closed=true;cancelAnimationFrame(raf);document.removeEventListener('keydown',keys)};
 still()
}
