
// 自动规划以进入预览时的布展草稿为基准。预览时不写本地存档，也不调馆、出库或购物。
let planner=null;
const PLANS=['顺路参观','主题研学','主展聚焦'];
const PLAN_FIELDS=[['shelves','展柜','移动展柜，按所选方式排列'],['kits','设施','安排免费设备和已购互动台'],['lamp','布光','根据方案调整展柜补光'],['path','动线','设置参观起点和先后顺序'],['floor','地板','匹配已购地板，未购买时保持原样']];
const stationId=(h,wall)=>h+(wall?'wall':'loans');
const allAreas=()=>HALLS.slice(0,state.halls).flatMap((_,h)=>[
 ...(h?[{h,wall:true}]:[]),...(inHall(h).length?[{h,wall:false}]:[])
]);
const visibleIn=(h,wall)=>wall?wingIds(h).map(i=>i+6):inHall(h);
function openPlanner(){
 if(!editing||planner||lightSession)return;
 if(!allAreas().length)return toast('先点「调展」，从库房选一件上展');
 const target=selected!==null?idFor(selected):null;
 const start=displayed().includes(target)?target:validFocus();
 planner={base:JSON.stringify(state),view:loanView,sel:selected,guests:forecast().guests,
  mode:0,right:false,all:false,picks:{[lightKey()]:start},fields:{shelves:true,kits:true,lamp:true,path:true,floor:false}};
 if(!displayed().length){
  if(state.halls===1){planner=null;return toast('本厅正在检修，请恢复展出后再规划')}
  planner.all=true
 }
 previewPlan()
}
function planClose(apply){
 if(!planner)return;
 const p=planner;
 if(!apply){const sound=state.audio;state=JSON.parse(p.base);state.audio=sound;loanView=p.view;selected=p.sel}
 else{state.hall=JSON.parse(p.base).hall;loanView=p.view;selected=null}
 planner=null;closePanel();home();
 if(apply)toast('已应用到布展草稿 · 可继续微调后保存')
}
function planFeature(row,h,wall){
 const pick=planner.picks[stationId(h,wall)];
 if(row.includes(pick))return pick;
 const choice=wall?(h===1?[8,6,9]:[15,13,12]):[2,0,4,5,1,3];
 return choice.find(i=>row.includes(i))??row[0]
}
// 在最多 720 种相邻次序中优先保留能组成的合展，次选同地、同类相邻。
function themedOrder(ids){
 const present=THEMES.filter(t=>t.ids.every(id=>ids.includes(id)));
 const related=[[6,8,11],[6,10],[7,9],[12,17],[14,16],[13,15],[0,1,2],[4,5]];
 let best=-1,order=ids.slice();
 function walk(row,rest,score){
  if(rest.length){
   const prev=row.at(-1);
   for(const i of rest){
    const same=related.filter(g=>g.includes(prev)&&g.includes(i)).length;
    walk([...row,i],rest.filter(v=>v!==i),score+same)
   }
   return
  }
  for(const t of present){
   const indices=t.ids.map(i=>row.indexOf(i));
   if(Math.max(...indices)-Math.min(...indices)===indices.length-1)score+=20
  }
  if(score>best){best=score;order=row}
 }
 walk([],ids,0);
 return order
}
function planShelf(h,wall,active,hero){
 const {mode,right}=planner;
 const ids=visibleIn(h,wall),off=ids.filter(i=>!active.includes(i));
 let order=mode===1?themedOrder(active):active.slice();
 if(mode===2&&hero!=null){
  order=order.filter(i=>i!==hero);
  const spot=[0,0,0,1,1,3,4][ids.length];
  order.splice(Math.min(order.length,spot),0,hero)
 }
 order.push(...off);
 const n=order.length;
 for(const [j,i] of order.entries()){
  const p=i<6?state.placements[i]:wingObject(i-6);
  const v=defaultPlace(n,j);
  if(n===1)v.y=[48,53,57][mode];
  if(n===2){v.x=(mode===1?[33,67]:[28,72])[j];v.y=mode===2?[59,35][j]:52}
  if(n===3&&mode===2){v.x=[17,50,83][j];v.y=[28,63,28][j]}
  if(n>=4){
   const u=j/(n-1);
   if(mode===0)v.arc=[9+82*u,48+8*(2*u-1)**2];
   if(mode===1){
    v.arc=[9+82*u,42+18*(2*u-1)**2];
    if(n===6)v.x=[19,50,81,81,50,19][j]
   }
   if(mode===2){
    // 宽屏为主展留中央位置，竖屏沿用两排展台。
    const mainIdx=order.indexOf(hero),swapped=j===mainIdx?Math.floor(n/2):j===Math.floor(n/2)?mainIdx:j;
    const xx=n===6?[9,24,39,54,71,89][swapped]:9+82*swapped/(n-1);
    v.arc=[xx,i===hero?66:35+11*Math.abs(xx-50)/40];
    if(i===hero)v.y=n===4?16:70
   }
  }
  if(right){v.x=100-v.x;if(v.arc)v.arc[0]=100-v.arc[0]}
  delete p.arc;delete p.wide;Object.assign(p,v)
 }
}
function planServices(h,featured){
 const stock=inventory(h);
 if(!stock.length)return;
 const {mode,right}=planner;
 const extras=stock.filter(i=>i<6&&kitOwned('g'+(i+4))).sort((a,b)=>Number(b===featured)-Number(a===featured)).map(i=>'g'+(i+4));
 const map=stock.length>1?['route']:[];
 const options=[
  [...map,'label','audio',...extras],
  ['label',...extras,...map,'audio'],
  ['audio','label',...extras,...map]
 ][mode].slice(0,4);
 const order=options.length<3?[0,3]:options.length===3?(mode===0?[0,1,3]:[0,2,3]):[0,1,2,3];
 state.decor[h]=options.map((key,i)=>({key,slot:right?3-order[i]:order[i]}))
}
function previewPlan(area){
 const p=planner, f=p.fields;
 const where=area||{h:state.hall,wall:onWall()};
 const audio=state.audio;
 state=JSON.parse(p.base);state.audio=audio;loanView=p.view;
 const areas=p.all?allAreas():[{h:state.hall,wall:onWall()}];
 const touched=new Set();
 for(const {h,wall} of areas){
  const region=stationId(h,wall),open=wall?visibleIn(h,true):primaryList(h);
  if(!open.length)continue;
  const id=planFeature(open,h,wall);
  if(f.shelves)planShelf(h,wall,open,id);
  if(f.path)(state.itinerary??={})[region]={right:p.right,first:p.mode===2?id:null};
  if(f.lamp)(state.lighting??={})[region]={mode:p.mode,level:[60,52,68][p.mode],focus:p.mode===2?id:null};
  if(!touched.has(h)){
   if(f.kits)planServices(h,id);
   if(f.floor){
    const floor=h===1?1:h===2?3:id===4?2:id===5?3:1;
    const owned=office().owned.filter(n=>n>=1&&n<=3);
    if(owned.length)office().floors[h]=owned.includes(floor)?floor:owned[0]
   }
   touched.add(h)
  }
 }
 const page=p.all&&areas.some(a=>a.h===where.h&&a.wall===where.wall)?where:areas[0];
 state.hall=page.h;loanView=page.wall?-1:page.h||-1;selected=null;
 home()
}
function planSelect(k){
 const id=idFor(k);
 if(!planner||!displayed().includes(id))return;
 planner.picks[lightKey()]=id;planner.mode=2;previewPlan()
}
function planStep(delta){
 if(!planner?.all)return;
 const areas=allAreas(),i=areas.findIndex(a=>a.h===state.hall&&a.wall===onWall());
 previewPlan(areas[(i+delta+areas.length)%areas.length])
}
function planOptions(){
 const p=planner;
 const fields=PLAN_FIELDS.map(([key,name,desc])=>{
  const blocked=key==='floor'&&!office().owned.some(i=>i>=1&&i<=3);
  return `<button class="planToggle" data-act="scope:${key}" aria-pressed="${p.fields[key]}" ${blocked?'disabled':''}><b>${name}</b><span>${blocked?'可在馆长室购入地板':desc}</span><i>${p.fields[key]?icon('ok',17):''}</i></button>`
 }).join('');
 modal('自动规划范围','取消勾选的部分保留原状',
 `<div class="planReach"><button data-act="reach:0" aria-pressed="${!p.all}">当前展区</button><button data-act="reach:1" ${state.halls===1?'disabled':''} aria-pressed="${p.all}">全部展厅</button></div>`+
 `<div class="planChecks">${fields}</div><p class="note">设施与地板全厅共用。仅用现有物资，藏品留在原厅。</p>`+
 actions(button('查看预览','close','gold','ok')),'','smallbox planPanel')
}
function planAction(a,arg){
 if(!planner)return;
 const p=planner;
 switch(a){
  case 'planMode':p.mode=+arg;previewPlan();break;
  case 'entrance':p.right=!p.right;previewPlan();break;
  case 'rangePlan':planOptions();break;
  case 'scope':
   if(!Object.hasOwn(p.fields,arg))return;
   if(p.fields[arg]&&Object.values(p.fields).filter(Boolean).length===1)return toast('至少选择一项自动规划');
   p.fields[arg]=!p.fields[arg];previewPlan();planOptions();break;
  case 'reach':
   p.all=arg==='1';
   if(!p.all){
    state.hall=JSON.parse(p.base).hall;loanView=p.view;
    if(!displayed().length){p.all=true;previewPlan();return toast('当前展区没有展品，请选全馆')}
   }
   previewPlan();planOptions();break;
  case 'applyPlan':planClose(true);break;
  case 'cancelPlan':planClose(false);break
 }
}
function plannerBar(){
 const p=planner,stats=forecast(),diff=stats.guests-p.guests;
 const route=stationRoute();
 const hero=planFeature(displayed(),state.hall,onWall());
 const caption=!route.length?'本区暂停开放':p.mode===0?'按编号参观，点展品可设主展':p.mode===1?(onWall()?'同类展品相邻，方便对照':stats.active.length?'全馆可组成 '+stats.active.length+' 组主题展':'围绕在展文物安排研学'):'主展 · '+(hero==null?'暂无':itemLabel(hero))+'　点文物可换';
 const tags=PLAN_FIELDS.filter(([k])=>p.fields[k]).map(([,s])=>s).join(' · ');
 $('#guide').innerHTML=`<div class="planInfo"><div><b>${p.all?(state.hall&&inHall().length?(onWall()?'常设':'联展'):'全馆'):'本区'}预览</b><span>${tags}</span></div><div>${caption}</div></div>`;
 dock.innerHTML=`<div class="autoConsole">
  <div class="planModes">${PLANS.map((n,i)=>`<button data-act="planMode:${i}" aria-pressed="${p.mode===i}">${icon(['map','themed','spot'][i],18)}${n}</button>`).join('')}</div>
  <div class="planCommands">${button('返回','cancelPlan','plainAction')}${button(p.all?'全馆':'范围','rangePlan','','edit')}${button(p.right?'右入':'左入','entrance','',p.right?'left':'right')}${button('应用方案','applyPlan','gold','ok')}</div>
 </div>`;
 const n=$('#planCount');
 n.innerHTML=`<span>${icon('person',15)} 预计 ${stats.guests} 人${diff?'　'+(diff>0?'+':'')+diff:''}</span>`;
 for(const [j,stop] of route.entries()){
  const el=$('[data-piece="'+keyFor(stop.id)+'"]');
  if(!el)continue;
  const tag=document.createElement('i');tag.className='stepBadge';tag.textContent=j+1;el.append(tag);
  if(p.mode===2&&hero===stop.id)el.classList.add('chosenHero')
 }
 if(route.length>1){
  const view=$('#scene').getBoundingClientRect(),wide=view.width>=1.7*view.height;
  const points=route.map(z=>{const q=z.id<6?state.placements[z.id]:wingObject(z.id-6);return wide&&visibleIn(state.hall,onWall()).length>=4&&q.arc?q.arc:[q.x,q.y]});
  $('#walkLine').innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points.map(x=>x.join(',')).join(' ')}" fill="none" stroke="#f8cf86" stroke-width="2.2" stroke-dasharray="5 6" vector-effect="non-scaling-stroke"/></svg>`
 }
}


// 屏幕旋转后按新的展台坐标重算预览连线。
window.addEventListener?.('resize',()=>{if(planner&&!panel.open)home()});
