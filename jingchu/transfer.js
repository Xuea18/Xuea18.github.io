// 存档只在本页读写，导入前先检查文件并由玩家核对进度。
function saveFile(){
 return JSON.stringify({game:'jingchu.museum',version:1,progress:state})
}
function readSave(text){
 const valid=ok=>{if(!ok)throw Error('存档格式有误')};
 const record=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
 const int=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&min<=n&&n<=max;
 const packet=JSON.parse(text),s=packet?.progress;
 valid(packet?.game==='jingchu.museum'&&packet.version===1&&record(s));
 // 馆讯之外的文字是游戏内标识。拒绝标记、原型字段和异常嵌套。
 function inspect(o,n=0){
  valid(n<16);
  if(typeof o==='string')valid(o.length<=500&&!/[<>&"'`\\\x00-\x1f]/.test(o));
  if(typeof o==='number')valid(Number.isFinite(o));
  if(o&&typeof o==='object')for(const [key,v] of Object.entries(o)){
   valid(/^[a-z0-9]+$/i.test(key)&&!['constructor','prototype','toString','valueOf'].includes(key));
   inspect(v,n+1)
  }
 }
 inspect(s);
 valid(int(s.halls,1,3)&&int(s.hall,0,s.halls-1)&&[s.gold,s.visitors,s.day].every(n=>int(n)));
 valid(typeof s.audio==='boolean'&&typeof s.finished==='boolean'&&record(s.placements)&&record(s.steps));
 for(const [id,p] of Object.entries(s.placements))valid(/^[0-5]$/.test(id)&&record(p)&&int(p.hall,-1,s.halls-1));
 const w=s.office;
 valid(record(w)&&[w.crew,w.levels,w.labels].every(record)&&int(w.closed,-1,3));
 valid(Array.isArray(w.news)&&w.news.every(row=>Array.isArray(row)&&int(row[0])&&typeof row[1]==='string'));
 valid(Array.isArray(w.owned)&&w.owned.every(i=>int(i,0,GOODS.length-1)));
 valid(Array.isArray(w.age)&&w.age.length===4&&Array.isArray(w.floors)&&w.floors.length===3&&w.floors.every(i=>int(i,0,3)));
 valid(Array.isArray(s.decor)&&s.decor.length===3&&s.decor.every(list=>Array.isArray(list)&&list.length<=4&&list.every(d=>typeof d?.key==='string'&&/^(?:audio|label|route|g[4-9])$/.test(d.key))));
 if(s.routes)valid(record(s.routes.best)&&record(s.routes.runs)&&Array.isArray(s.routes.last)&&s.routes.last.length===2&&s.routes.last.every(i=>int(i,0,2)));
 if(s.star)valid(int(s.star.lv,0,RULES.stars.length-1));
 if(s.explore)valid(record(s.explore.cleared)&&record(s.explore.cases));
 return s
}
function downloadSave(){
 const url=URL.createObjectURL(new Blob([saveFile()],{type:'application/json'}));
 const a=document.createElement('a');
 a.href=url;a.download=`荆楚藏馆-存档-${new Date().toISOString().slice(0,19).replace(/[T:]/g,'-')}.json`;
 a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function progressLine(s){
 const n=Object.keys(s.placements).length+6*(s.halls-1);
 return `${s.halls} 个展厅　·　${n} 件藏品　·　${s.gold} 金币`
}
function transferPanel(){
 modal('存档迁移','荆楚藏馆',`<div class="chapter">
 <b>${progressLine(state)}</b>
 <p>在旧电脑导出存档，把下载的 JSON 文件带到新电脑，再从这里导入。</p>
 <small>存档只在本机处理。网页版和离线版各自保存，进度不会自动同步。</small></div>
 <input id="pickSave" type="file" accept=".json,application/json" hidden>`+
 actions(button('导出存档','exportSave','gold'),button('导入存档','pickSave')),'help','smallbox');
 const input=$('#pickSave');
 input.onchange=async()=>{
  const file=input.files[0];input.value='';
  if(!file)return;
  try{
   if(file.size>2*1024*1024)throw Error();
   const next=readSave(await file.text());
   if(!panel.open||$('#pickSave')!==input)return;
   previewSave(next)
  }catch{if($('#pickSave')===input)toast('无法读取，请选用《荆楚藏馆》导出的存档文件')}
 }
}
function previewSave(next){
 modal('确认导入','存档迁移',`<div class="chapter"><small>这台设备上的进度</small><p>${progressLine(state)}</p>
 <small>即将导入的进度</small><p>${progressLine(next)}</p>
 <b>导入将替换当前进度</b><p>需要保留两份进度时，请先导出当前存档。</p></div>`+
 actions(button('取消','transfer'),button('导出当前','exportSave'),'<button id="useSave" class="gold">确认替换</button>'),'transfer','smallbox');
 $('#useSave').onclick=()=>{
  const previous=state,view=loanView;
  try{
   state=next;loanView=-1;normalizeKits();home();
   localStorage.setItem(KEY,JSON.stringify(state))
  }catch{
   state=previous;loanView=view;home();toast('导入失败，已保留原进度。请检查文件和浏览器存储权限');return
  }
  volatile=false;closePanel();toast('已导入存档')
 }
}

