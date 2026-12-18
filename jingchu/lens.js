// 与 ITEMS 同序。局部坐标是背景图在正方形视框中等比居中后的位置与倍率。
const ARCHIVE={
 "crane": "20230208_Bronze_standing_crane_with_deer_antlers.jpg",
 "zbox": "20230208_Clothes_chest_decorated_with_Twenty-Eight_Constellations.jpg",
 "box": "Constellations_on_the_Suitcase_Lid_(10167849164).jpg",
 "bell": "20230208_Chime_bells_of_Marquis_Yi_of_Zeng.jpg",
 "slips": "Qin_Bamboo_Slips_Dealing_with_Legal_Questions_(10160525384).jpg",
 "p0": "湖北省博元青花四爱梅瓶-王羲之爱兰.jpg",
 "p1": "湖北省博元青花四爱梅瓶-陶渊明爱菊.jpg",
 "p2": "湖北省博元青花四爱梅瓶-周敦颐爱莲.jpg",
 "p3": "湖北省博元青花四爱梅瓶-林逋爱梅鹤.jpg",
 "crown5": "Hat_Ornament_from_Tomb_of_Ming_Prince_Liangzhuang_(10177380273).jpg"
};
const archiveURL=(href,title)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
const archivePage=k=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(ARCHIVE[k]);
function credit(k,drawn=false){
 const open=['box','slips','crown5'].includes(k),person=open?'Gary Todd':k[0]==='p'?'三十三画生':'Windmemories';
 const license=open?'publicdomain/zero/1.0':'licenses/by-sa/4.0';
 return `${archiveURL(archivePage(k),person)} · ${archiveURL('https://creativecommons.org/'+license+'/',open?'CC0':'CC BY-SA 4.0')} · ${drawn?'据图重绘':'缩放展示'}`;
}
const FOUR=[
 ['兰','王羲之爱兰','看右边的花盆。兰叶细长，向两旁弯垂。左边坐着的文人正望向它。',[48,52,3.2]],
 ['菊','陶渊明爱菊','人物站在垂枝下。找找他身旁的菊花，再想想“采菊东篱下”。',[47,49,3.3]],
 ['莲','周敦颐爱莲','目光沿着右边的水面走。宽大的荷叶把画里的文人和《爱莲说》连在一起。',[50,50,4.2]],
 ['梅鹤','林和靖爱梅鹤','树枝下有一只长颈的鹤。林和靖就是林逋，梅与鹤是辨认这幅画的线索。',[52,50,3.5]]
];
const MEASURE=[
 '通高 143.5 厘米 · 重 38.4 千克',
 '长 71 厘米 · 高 40.5 厘米',
 '钟架长 7.48 米 · 高 2.65 米',
 '简宽 0.5 至 0.8 厘米',
 '通高 38.7 厘米 · 口径 6.4 厘米',
 '高 4.8 厘米 · 底径 5.2 厘米'
];
const LOOKS=[
 ['crane','青铜','一只鹤，怎么长出了鹿角？','顺着两条长腿往上看。鸟的翅膀、长颈和尖喙之上，竟然还伸出一对鹿角。',[
  ['鹿角',[35,14,2.65],[47,16,2.8],'两道向上弯的弧','先找角上的分枝，再看下方细长的鸟颈。工匠把两种动物组合在一起。立鹤的具体用途，学者仍有不同看法。'],
  ['尖喙',[54,20,5.5],[47,25,6],'主人的名字藏在喙边','喙右侧的铭文释作“曾侯乙作持用终”。前三字点出了器主。图中可找刻字的位置，笔画需查阅馆藏资料。'],
  ['鸟足',[48,88,3.7],[48,88,3.2],'长腿下还有一方底座','两腿一直落到方座上。看看趾爪向哪里伸展，再找一找底座边上的环。把角遮住，还能认出鸟吗？']
 ]],
 ['zbox','漆木','一只衣箱，怎样装下星空？','先看深色漆面上的朱红曲线。顺着弧形的盖子往上找，天上的星宿也画进了日用的衣箱。',[
  ['斗字',[49,36,2.65],[26,47,4.2],'“斗”字在最中央','展板线图里，“斗”字很大，周围一圈小字是二十八宿的名称。古文字和今天的写法差别很大。','box'],
  ['龙虎',[72,39,2.6],[26,47,2.6],'文字的两边藏着动物','从中间向两边找，一边是蜿蜒的青龙，另一边是白虎。游戏用金线把星宿连成路，线图可以帮你分清哪些来自箱盖。','box'],
  ['箱身',[34,61,2.45],[46,52,1.65],'转到侧面看弧顶','看实拍中横向的接缝。接缝以上是拱起的盖子，下面才是盛放衣物的箱身。朱红纹饰一直延伸到侧边。']
 ]],
 ['bell','青铜','一架编钟，有多大？','这架编钟长七米多。两段钟架拐成直角，像一把曲尺。全套 65 件，分三层八组悬挂。',[
  ['钟架',[34,43,2.25],[37,41,2.55],'顺着横梁找转角','两排钟在转角相遇。再从上往下比一比，上层钟小，下层钟大。准确件数要看馆藏记录，插画只示意分层。'],
  ['铜人',[88,60,2.7],[85,56,3.1],'横梁下有人在托举','看看右端，能找到头、手臂和佩剑吗？铜人举臂托住横梁，人物造型也成了钟架的支撑。'],
  ['钟口',[69,67,3],[69,52,4],'一口钟，两种音高','看钟口上方的钟体，敲正中与偏侧的两个发音部位，音高会改变。试着听一听正鼓和侧鼓的模拟音。']
 ]],
 ['slips','竹 · 墨','一枚简，如何变成一册书？','先找竹片之间的空隙。一枚枚窄长的简可以编联成册。墓主人是秦吏“喜”，随葬的简书还记下了秦人的日常。',[
  ['简端',[39,9,3.45],[39,26,4],'哪一条才是竹简？','看一枚简的上端，再顺着边缘往下看。实拍里宽而透明的部分是展览支架，深色的细条才是竹简。'],
  ['墨迹',[56,42,4],[48,40,5],'顺着一列字往下读','细长的竹片上，墨字也排成了纵列。实拍中竹片旁边的清晰大字是辅助阅读的释文。插画中的墨迹只表示书写布局。'],
  ['简文',[47,72,2.8],[43,66,3.1],'偷采桑叶，要罚多少？','《法律答问》里有这样一问。偷摘别人价值不到一钱的桑叶，该怎么判？答为罚服徭役三十天。这是同篇案例，照片里不一定有这一段。']
 ]],
 ['p0','青花瓷','一只瓶上画了几个人的故事？','先看小小的瓶口，再看圆肩下的菱形画框。这种画框叫“开光”。瓶腹一周共有四幅，点花名就能换面。',[
  ['瓶肩',[44,22,2.6],[48,27,2.9],'凤凰穿行在牡丹间','找找花叶中弯曲的长尾。瓶肩画着凤穿牡丹，下面隔着一圈细密的花边，才是人物故事。'],
  ['瓶腹',[50,50,2.9],FOUR[0][3],'一面开光，一段故事','四面实拍按题材切换。先找花木，再看画中人的目光。'],
  ['瓶足',[51,83,2.6],[48,82,3.1],'长长的莲瓣围住瓶足','画面下方，高而窄的莲瓣一枚挨着一枚。它们绕着瓶身重复，和上面四幅不同的人物故事形成对照。']
 ]],
 ['crown5','金 · 宝石','一朵金莲，怎么戴在头上？','这件帽顶比手掌还小。自下而上是一朵盛开的莲花、一朵花苞和一颗淡黄色蓝宝石。',[
  ['宝石',[48,18,2.5],[48,44,7],'蓝宝石也有淡黄色','顶上的石头淡黄透明。工匠用金丝穿孔，把石头固定在座托上，这叫“拴丝法”。插画仅示意连接位置。'],
  ['花苞',[49,49,2.75],[48,52,7],'开花之前的样子','中间的金瓣向内收拢，围成八瓣花苞。和下层向外盛开的莲花比一比，金匠把两种花态叠在了一起。'],
  ['穿孔',[67,84,3.8],[49,59,4.4],'针线藏在花瓣之间','下层莲瓣之间留有小孔，便于穿线缝到帽子上。照片里小孔很难看清，可以切到插画找位置。']
 ]]
];
// 把触控点移到器物轮廓之外，金线末端指向实际观察位置。
function leader(id,x,y){
 const left=x<50 || (x===50&&y>68);
 const tx=left?Math.max(7,x-25):Math.min(93,x+25);
 const ty=id===5&&y>75?y-18:clamp(y+(y<28?-4:y<65?2:-4),10,80);
 const angle=Math.atan2(y-ty,x-tx);
 const len=Math.hypot(x-tx,y-ty);
 return `left:${tx}%;top:${ty}%;--reach:${len}cqw;--tilt:${angle}rad`
}
function viewRelic(id=0,back='album'){
 const item=ITEMS[id],n=NOTES[id],site=SITES[item.site];
 const [file,material,q,lead,spots]=LOOKS[id];
 let spot=-1,photo=back.startsWith('op:'),side=0;
 // 观察模式和馆藏解锁相互独立，切换藏品不改变进度或奖励。
 const nav=ITEMS.map((it,i)=>`<button data-see="${i}" aria-pressed="${i===id}" aria-label="细看${it.short}">${art(i)}<span>${['立鹤','漆箱','编钟','秦简','梅瓶','帽顶'][i]}</span></button>`).join('');
 modal(item.name,`六珍细看　·　${item.era}　${material}　·　${site.at}${site.name}`,
 `<div class="lookMain"><div class="lookLeft">
 <div class="lookWindow"><div class="lookFrame"></div><div class="lookTools">
 <button data-scale="-1" aria-label="缩小">−</button><button data-scale="0" aria-label="复原视图">全图</button><button data-scale="1" aria-label="放大">＋</button></div></div>
 <div class="lookMode"><button data-layer="0">馆藏插画</button><button data-layer="1">展览实拍</button><button data-act="explore:${id}" class="startCase">去探秘</button></div></div>
 <section class="lookRight"><div class="lookFind">${spots.map(([s],j)=>`<button data-part="${j}"><b>${j+1}</b>${s}</button>`).join('')}</div>
 <div class="lookText" aria-live="polite"></div>
 <div class="lookExtra"></div>
 <div class="lookNote"></div></section></div>
 <nav class="lookNav" aria-label="选择文物">${nav}</nav>`,back,'viewer');
 const win=$('.lookWindow'),frame=$('.lookFrame');
 const controls=all('[data-scale]'),parts=all('[data-part]'),modes=all('[data-layer]');
 let x,y,z,drag,photoKey;
 function position(){
  const pad=50/z;
  x=clamp(x,pad,100-pad);y=clamp(y,pad,100-pad);
  $('.lookImage',frame).style.transform=`scale(${z}) translate(${50-x}%,${50-y}%)`;
  win.classList[z>1?'add':'remove']('magnified');
  controls[0].disabled=z<=1;controls[2].disabled=z>=8;
  for(const p of all('.lookPin',frame))p.hidden=z>1;
 }
 function focus(at){[x,y,z]=at;position()}
 function update(){
  const row=spots[spot],vase=id===4&&spot===1&&photo;
  photoKey=vase?'p'+side:row?.[5]||file;
  const kind=photoKey==='box'?'箱盖线图 · 展板实拍':photoKey==='crown5'?'梁庄王墓帽顶 · 展览参照':photoKey==='slips'?'《法律答问》展陈':'展览实拍';
  modes.forEach((el,i)=>el.setAttribute('aria-pressed',String(!!i===photo)));
  parts.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===spot)));
  frame.innerHTML=`<div class="lookImage ${photo?'archive shot-'+photoKey:'art a'+id}" role="img" aria-label="${item.short} · ${photo?kind:'插画'}"></div>`+
   (photo?'':spots.map(([s,[px,py]],j)=>`<button class="lookPin" aria-label="放大${s}" style="${leader(id,px,py)}">${j+1}</button>`).join(''));
  all('.lookPin',frame).forEach((el,i)=>el.onclick=()=>select(i));
  focus(vase?FOUR[side][3]:row?row[photo?2:1]:[50,50,1]);
  const [title,body]=vase?FOUR[side].slice(1,3):row?row.slice(3,5):[q,lead];
  $('.lookText').innerHTML=`<h3>${title}</h3><p>${body}</p>${spot===-1?`<small class="measure">${MEASURE[id]}</small>`:""}`;
  const extra=$('.lookExtra');
  extra.innerHTML=id===4?`<small>绕瓶看四爱 · 实拍</small><div>${FOUR.map(([f],i)=>`<button class="mini" data-side="${i}" aria-pressed="${vase&&side===i}">${f}</button>`).join('')}</div>`:
   id===2&&spot===2?'<div><button class="mini" data-sound="0">听正鼓</button><button class="mini" data-sound="1">听侧鼓</button></div><small class="soundNote" role="status">合成音示意</small>':
   `<small>${spot===-1?'选一个部位，放大看细节。':'放大后可拖动查看，点「全图」复原。'}</small>`;
  all('[data-side]').forEach((el,i)=>el.onclick=()=>{side=i;spot=1;photo=true;update()});
  all('[data-sound]').forEach((el,i)=>el.onclick=()=>{audioReady();chime(i?329.63:261.63,1.35,0,.13);$('.soundNote').textContent=state.audio?(i?'侧鼓 · 这个音较高':'正鼓 · 这个音较低'):'展厅已静音，可返回开启音效'});
  const hint=['喙侧刻字请看释文','星宿文字请对照展板线图','分组与数量以馆藏记录为准','墨迹示意书写布局','插画取自爱兰一面','穿孔与金丝为示意'][id];
  $('.lookNote').innerHTML=(photo?`<small>${kind}</small>${credit(photoKey)}`:`<small>游戏插画 · ${hint}</small>${credit(file,true)}${id===1?'<br>'+credit('box',true):''}`)+`<div>${archiveURL(n.site,'馆藏资料')}${id===0?'　'+archiveURL('https://artsandculture.google.com/asset/bronze-crane-with-antlers-part1/SwFzhC3kV8yn-A?hl=zh-cn','立鹤局部'):''}${id===3?'　'+archiveURL('https://zh.wikisource.org/zh-hans/睡虎地秦簡/法律答問','《法律答问》原文'):''}</div>`;
 }
 function select(i){
  spot=i;if(id===4)side=0;
  if((id===1&&i!==2)||(id===3&&i===1)||(id===4&&i===1))photo=true;
  if(id===5&&i===2)photo=false;
  update()
 }
 parts.forEach((el,i)=>el.onclick=()=>select(i));
 modes.forEach((el,i)=>el.onclick=()=>{photo=!!i;update()});
 controls.forEach(el=>el.onclick=()=>{
  const dir=+el.dataset.scale;
  if(!dir){
   if(photo&&z>1&&((id===4&&spot===1)||photoKey==='box'))focus([50,50,1]);
   else{spot=-1;side=0;update()}
   return
  }
  if(z===1&&spot>=0)[x,y]=id===4&&spot===1&&photo?FOUR[side][3]:spots[spot][photo?2:1];
  z=clamp(z*(dir>0?1.55:1/1.55),1,8);position()
 });
 frame.onpointerdown=e=>{
  if(z<=1||e.target.closest('button')||drag)return;
  drag={id:e.pointerId,px:e.clientX,py:e.clientY,x,y};frame.setPointerCapture(e.pointerId)
 };
 frame.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const factor=100/frame.clientWidth/z;
  x=drag.x-(e.clientX-drag.px)*factor;y=drag.y-(e.clientY-drag.py)*factor;position()
 };
 frame.onpointerup=frame.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};
 all('[data-see]').forEach((el,i)=>el.onclick=()=>viewRelic(i,back));
 update()
}

function artSources(){
 const labels=['鹿角立鹤','星宿漆箱','漆箱盖展板线图','曾侯乙编钟','秦简展陈','梅瓶 · 王羲之爱兰','梅瓶 · 陶渊明爱菊','梅瓶 · 周敦颐爱莲','梅瓶 · 林和靖爱梅鹤','梁庄王墓帽顶'];
 modal('图像来源','荆楚藏馆 · 制作手记',
  '<div class="chapter"><b>馆藏插画与展览实拍</b><p>文物与单钟插画由内置 ImageGen 参照下列照片重绘，器形、色彩、刻字及图案均有艺术处理。插画按 '+archiveURL('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+' 共享。漆箱另参考展板线图，梅瓶参考爱兰面。单钟供击奏示意。</p><p>照片来自 Wikimedia Commons，离线版使用压缩图或缩略图。点摄影者可查原图和许可。帽顶照片仅作同墓展品的造型参照。</p></div>'+
  '<div class="chapter"><b>云梦厅与明月阁</b><p>专厅画面由 ImageGen 绘制，取材于'+archiveURL('https://www.hbww.org.cn/zgzb/p/6914.html','包山漆奁')+'与'+archiveURL('https://www.d-arts.cn/article/article_info/key/MTIwMjAzMzk2MjKDz3mssJykcw.html','梁庄王珍藏展')+'。展墙和航线是意象图。十二件常设展品为教学插画，纹饰、字迹和数量请以资料原图为准。</p></div>'+
  Object.keys(ARCHIVE).map((k,i)=>'<div class="chapter"><b>'+labels[i]+'</b><p>'+credit(k)+'</p></div>').join(''),'help','smallbox')
}
