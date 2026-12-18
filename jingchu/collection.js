// 藏品观察卡。业务数据与展厅坐标分开，编号同 ITEMS。每项只呈现一条新线索。
const NOTES=[
 {
  area:0, site:'https://www.chnmuseum.cn/portals/0/web/zt/202409fhgg/', source:'中国国家博物馆 · 凤凰故国',
  title:'鹿角下的名字', spot:'鹤嘴',xy:[55,19],other:'鹿角',alt:[36,14],
  clue:'鹤嘴右边有七个字，开头就是「曾侯乙」。',work:'为喙部铭文留影，建立刻痕记录。',
  question:'小记者要找主人的名字。镜头先对准哪里？',pick:['鹤嘴右侧','两只鹿角'],key:0,
  why:'鹿角最抢眼，名字却藏在喙边。鹤嘴右侧刻着「曾侯乙作持用终」。',
  prompt:'展签能肯定地写下哪一句？',labels:['它一定是用来引魂的','喙上的铭文提到曾侯乙'],match:1,
  reason:'铭文可以直接读到。立鹤究竟有什么用途，仍有不同解释。',
  takeaway:'我能从铭文认出曾侯乙，也知道立鹤的用途还可以继续追问。'
 },
 {
  area:1,site:'https://www.hbww.org.cn/hhfz70n/p/9135.html',source:'湖北省博物馆 · 曾侯乙墓出土漆器',
  title:'衣箱盖上的天空',spot:'箱盖',xy:[48,36],other:'箱身',alt:[42,64],
  clue:'箱盖上写全了二十八宿的名称，中央是一个大大的「斗」。',work:'分区记录漆面纹样，拼接箱盖的数字影像。',
  question:'孩子想看星空，应该把衣箱的哪一面投到大屏上？',pick:['箱身的侧面','有「斗」字的箱盖'],key:1,
  why:'衣箱盖面绘有星宿名。古人把对天空的认识带到了日常用品上。',
  prompt:'游客问，游戏里的金线也是出土时的样子吗？',labels:['星宿名有实物依据，连线是游戏设计','连线和机关都是原物的一部分'],match:0,
  reason:'展签要把实物上的星宿名与游戏添加的连线分开说明。',
  takeaway:'这只漆箱能装衣物，盖子上还留下了古人观察星空的线索。'
 },
 {
  area:0,site:'https://www.hbww.org.cn/zgzb/p/4695.html',source:'湖北省博物馆 · 曾侯乙编钟',
  title:'一口钟里的两个音',spot:'钟体',xy:[68,66],other:'横梁',alt:[61,22],
  clue:'同一口钟，正鼓和侧鼓敲出的两个音高不同。',work:'记录钟体表面状态，归档音响资料，用模拟音演示。',
  question:'小乐手听见两个音，以为藏着第二口钟。怎么演示？',pick:['敲两口大小不同的钟','敲同一口示意钟的两个位置'],key:1,
  why:'听，先正鼓，再侧鼓。只变敲击位置，一口钟就能发出两个不同的音。',
  prompt:'怎么介绍游戏里这三口示意钟？',labels:['从全套 65 件里选取三口作演示','曾侯乙编钟整套只有三口'],match:0,
  reason:'真品分三层八组悬挂，共 65 件。小游戏用三口示意钟和合成音帮助听辨。',
  takeaway:'我听出了同一口钟的两个音。展厅里的三口示意钟，背后是一整套 65 件编钟。'
 },
 {
  area:2,site:'https://wlt.hubei.gov.cn/bmdt/xydt/202404/t20240430_5177893.shtml',source:'湖北省文旅厅 · 惠此简书',
  title:'在竹片上读秦人的生活',spot:'墨迹',xy:[48,47],other:'简端',alt:[61,6],
  clue:'简上的墨迹有时很难看清。研究人员曾用红外成像重新拍摄馆藏简牍。',work:'保存简牍原貌影像，对照不同影像中的笔画。',
  question:'研学小组想知道秦人怎样办案。展开哪一份资料？',pick:['《法律答问》','二十八宿图'],key:0,
  why:'《法律答问》用问与答来解释法律。竹简还能让人读到秦人处理实际问题的办法。',
  prompt:'有个字模糊了，怎样在展柜里让人看清？',labels:['直接照猜想加深原来的墨迹','并排展示原图和辅助影像'],match:1,
  reason:'辅助影像能提供阅读线索。保留原图，读者就能比较哪些笔画可以确认。',
  takeaway:'从竹简的法律问答里，我看见了两千多年前的人怎样处理日常难题。'
 },
 {
  area:3,site:'https://www.hbww.org.cn/zgzb/p/4696.html',source:'湖北省博物馆 · 四爱图梅瓶',
  title:'转过瓶身，还有一幅画',spot:'瓶腹',xy:[50,52],other:'瓶口',alt:[50,4],
  clue:'瓶腹有四个菱形画框。画框在器物纹饰中叫「开光」。',work:'从四个方向拍摄，把青花画面做成环绕展图。',
  question:'小画家要找陶渊明。转瓶时看见什么花该停下？',pick:['菊花','莲花'],key:0,
  why:'陶渊明爱菊，周敦颐爱莲。转过瓶身，就能从一幅画走进另一幅。',
  prompt:'元代梅瓶出土于明代王墓，年代一栏怎么写？',labels:['写明代，照墓的年代填','写元代，另记明代墓葬出土'],match:1,
  reason:'制作和入葬是两件事。这件元青花梅瓶后来随葬于明代的郢靖王墓。',
  takeaway:'我知道了元代的器物也会出现在明代的墓里。器物的经历比一个年代更长。'
 },
 {
  area:3,site:'https://artsandculture.google.com/asset/gold-hat-ornament-with-pale-yellow-sapphire/pwFQNCCzpoG7JA?hl=zh-cn',source:'湖北省博物馆 · 金镶淡黄蓝宝石帽顶',
  title:'金莲花里藏着针脚',spot:'下层莲瓣',xy:[67,84],other:'顶部宝石',alt:[51,19],
  clue:'下层莲瓣之间有小孔，线从孔中穿过，就能把帽顶固定在帽子上。',work:'记录莲瓣连接和穿孔位置，检查镶嵌状态。',
  question:'帽顶怎么留在帽子上？给孩子看哪个细节？',pick:['顶部宝石的颜色','下层莲瓣间的小孔'],key:1,
  why:'小孔供穿线使用。宝石吸引目光，小小的孔却告诉我们帽顶怎么用。',
  prompt:'展签该怎样介绍顶端的宝石？',labels:['它是一颗淡黄色的蓝宝石','名字带蓝，颜色就只能是蓝色'],match:0,
  reason:'馆藏资料记载，顶端镶嵌的是透明度很高的淡黄色蓝宝石。',
  takeaway:'原来蓝宝石也可以是淡黄色。再看莲瓣间的孔，还能猜到帽顶的固定方法。'
 }
];
const ZONES=[
 ['东区','青铜礼乐','钟声与铭文','#79cabb'],
 ['西区','漆绘星空','漆器与天文','#94beff'],
 ['南区','简牍书房','文字与日常','#f1bc71'],
 ['北区','瓷韵金工','青花与镶嵌','#f0b9cd']
];
const CREW=[
 ['禾音','讲解员',56,'每件展品多吸引 1 人。遇到今日来访团，再多 2 人。','#4d998e'],
 ['简宁','研学老师',96,'代讲本区已定稿的 L2 展签，闭馆升至 L3。','#9170a2'],
 ['云舟','展务员',80,'负责区每天完成巡检，展柜无需停展检修。','#597ea7'],
 ['青岚','文保专家',150,'派驻区内，保护修复委托从 78 降到 28 金币。','#c58848']
];
function portrait(i){
 const color=CREW[i][4];
 return `<svg class="staffArt" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="42" fill="#0d2137" stroke="${color}"/><circle cx="44" cy="44" r="36" fill="${color}" opacity=".23"/>
 <path d="M15 78Q17 57 44 56Q69 56 73 78Q46 92 15 78" fill="${color}"/>
 <path d="M32 56L44 79 56 56M30 59L47 72M55 59L37 72" stroke="#fbe1b1" stroke-width="2" fill="none"/>
 ${i<2?`<ellipse cx="44" cy="42" rx="24" ry="24" fill="#271e2d"/><circle cx="${i?57:44}" cy="17" r="11" fill="#271e2d"/>`:''}
 <path d="M24 36Q22 12 44 12Q67 14 64 39V46Q60 63 44 63Q27 61 24 45Z" fill="#ffcd98"/>
 <path d="${['M23 45Q13 14 43 12Q67 10 65 46L54 27Q36 38 26 35Z','M22 43Q16 12 43 10Q69 10 66 43L57 33Q36 32 32 25Z','M22 41L19 20Q48 6 62 16L68 33 62 44 58 29 28 32Z','M21 45Q12 12 44 10Q74 11 66 43L54 29 39 33 46 25 29 32Z'][i]}" fill="${i===3?'#756b65':'#2c2330'}"/>
 <path d="M34 42v2M53 42v2M40 53q4 3 8 0" fill="none" stroke="#4a2d2b" stroke-linecap="round" stroke-width="2.7"/>
 ${i===1||i===3?`<g fill="none" stroke="#473f45" stroke-width="1.7"><circle cx="34" cy="43" r="7"/><circle cx="53" cy="43" r="7"/><path d="M41 43h5"/></g>`:''}
 <path fill="#fae6bc" d="M55 68h11v6H55z"/></svg>`;
}
const GOODS=[
 ['原馆木地','原有展厅的木色地面。',0],
 ['漆绘星轨','从二十八宿图漆箱取色。',88],
 ['青花水纹','从梅瓶的蓝白配色取意。',118],
 ['金莲锦地','把帽顶的莲瓣化作金纹。',148],
 ['鹤铭释读台','放大鹤喙，读出墓主的名字。',54,0],
 ['星图投影台','点亮箱盖上的四方星宿。',68,1],
 ['编钟试听台','敲正鼓和侧鼓，听一钟双音。',70,2],
 ['秦简释读台','展开简册，读一桩秦人小案。',58,3],
 ['青花转屏','转动梅瓶，看四面展览实拍。',86,4],
 ['金工观察台','移动灯盏，看莲瓣如何合拢。',96,5]
];
function floorPattern(i){
 if(!i)return '';
 const geom=[
 '',
 `<g fill="none" stroke="#f4c376"><circle r="16"/><path d="M-37 0h74M0-28v56"/><circle r="5" fill="#fed899"/></g>`,
 `<g stroke="#dfedf4" fill="none">${loops(4,n=>`<path d="M-41 ${11+n*6}q41-50 82 0"/>`)}</g>`,
 `<g stroke="#efb665" fill="none">${loops(8,k=>`<path d="M0 0Q-18-18 0-28Q18-18 0 0Z" transform="rotate(${45*k})"/>`)}</g>`
 ][i];
 return `<svg class="floorSample" preserveAspectRatio="none" viewBox="0 0 840 350" aria-hidden="true"><rect width="600" height="220" fill="${['','#762d28','#225085','#5b353e'][i]}"/><g stroke="#ffdf97" stroke-width="1.3" opacity=".72">${loops(66,m=>`<g transform="translate(${m%11*84} ${Math.floor(m/11)*70})"><rect x="-42" y="-35" width="84" height="70" fill="none"/>${geom}</g>`)}</g></svg>`;
}
