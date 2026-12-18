// 界面图标与游戏道具，统一使用线描轮廓。
const icons={
 kiosk:'M3 4h18v10H3zM9 14v6m6-6v6M5 21h14M7 8h6m-6 3h10',
 themed:'M2 8h9v10H2zM13 8h9v10h-9zM5 5h14M5 21h14M12 2v3',
 shift:'M3 7h17l-4-4M21 17H4l4 4M16 11l4-4M8 13l-4 4',
 sun:'M12 3V1m0 22v-2M3 12H1m22 0h-2M5 5 4 4m16 16-1-1M5 19l-1 1M20 4l-1 1M6 12a6 6 0 1 1 12 0 6 6 0 1 1-12 0Z',
 sideBeam:'M5 2 2 6l5 4 5-5ZM12 9l7 4m-10-1 3 6M4 21h17M17 17l-4-5',
 spot:'M5 2h14m-7 0v3M9 5h6l3 6H6ZM7 14l-3 6m13-6 3 6m-8-6v5M8 22h8',
 museum:'M2 9h20L12 3 2 9Zm2 3h16M3 20h18M1 22h22M6 12v8m4-8v8m4-8v8m4-8v8M12 1v2',
 book:'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15M5 8l4 1M5 12l4 1m6-4 4-1m-4 5 4-1',
 edit:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM17.5 13.5v8m-4-4h8',
 map:'M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
 dig:'m15 3 6 6 1-5-2-2-5 1ZM18 6l-8 8M7 10l7 7-4 4q-4 2-8 1 0-5 1-8z',
 add:'M2 9h20L12 3 2 9Zm3 3v6m5-6v6m5-6v3M2 21h11m6-5v6m-3-3h6',
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M10 10h4v4h-4Z',
 person:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 20v-2q0-5 7-5t7 5v2zM17 5q5 3 0 6m1 3q4 0 4 6h-2',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',close:'M5 5l14 14M19 5 5 19',ok:'M3 12l6 6 12-12',
 lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4m-4 5v1',
 bulb:'M9 18h6m-5 3h4M8 15c0-2-3-3-3-7a7 7 0 1 1 14 0c0 4-3 5-3 7z',
 pin:'M12 22s8-8 8-13a8 8 0 1 0-16 0c0 5 8 13 8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 undo:'M3 10h11a6 6 0 0 1 0 12h-4M3 10l6-6M3 10l6 6',
 plus:'M5 12h14M12 5v14', play:'M6 3l14 9-14 9Z',
 star:'M12 1Q13 11 23 12 13 13 12 23 11 13 1 12 11 11 12 1Z'
};
const icon=(key,size=21)=>`<svg aria-hidden="true" class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
const art=id=>`<i class="art a${id}" role="img" aria-label="${ITEMS[id].short}" style="--x:${(id%3)*50}%;--y:${id>2?100:0}%"></i>`;
const stand=`<svg class="stand" viewBox="0 0 160 46" aria-hidden="true">
<ellipse cx="80" cy="38" rx="79" ry="8" fill="#080920" opacity=".6"/>
<path fill="#441e28" stroke="#dfa969" d="M10 11h140v9H10zm6 7h128v16H16zM9 34h142v4H9z"/>
<path fill="#cd8c4a" stroke="#ffe1a1" d="M5 12 18 3h124l13 9z"/>
<path d="M7 14h146v3H7zm12 17h122v2H19zm26-10h70l-5 6H50z" fill="#f6c882"/>
<path d="M21 23h18m82 0h18M58 24h44" stroke="#d49855"/></svg>`;
// 编钟斜向排列，台面向纵深加宽，承接前后两排铜人。
const bellStand=stand.replace('M5 12 18 3h124l13 9z','M5 12 15 -20 135 -20 155 12Z')
 .replace('fill="#cd8c4a"','fill="#8f5a38"');
// 击奏标记的位置按单钟正视图校准。圆形为正鼓，菱形为侧鼓。
function singleBell(name='示意钟'){
 return `<div class="singleBell"><button class="strike front" aria-label="敲${name}正鼓"></button><button class="strike side" aria-label="敲${name}侧鼓"></button></div>`
}
function scenery(i){
 return `<svg class="land" viewBox="0 0 400 145" preserveAspectRatio="none"><defs><linearGradient id="sky${i}" x2="0" y2="1"><stop stop-color="${['#4d335c','#143758','#325466','#482e49'][i]}"/><stop offset="1" stop-color="${['#ef916b','#7ce1cb','#e8b779','#e489a0'][i]}"/></linearGradient></defs>
 <path fill="url(#sky${i})" d="M0 0h400v145H0z"/><circle cx="${310-i*12}" cy="51" r="35" fill="#ffdf9c"/>
 <path fill="#39375d" opacity=".8" d="M0 54 54 77 103 31 170 75 231 39 287 76 335 47 400 89V115H0Z"/>
 <path fill="#142238" d="M0 88 104 55 169 88 228 62 315 92 377 66 400 73V105H0ZM0 98 302 114 210 145H0zM400 110 276 145h124Z"/>
 <path stroke="#fff4ad" d="M284 110h41m-23-3h40m-65 11h37m-65 10h39m-28 6h14"/></svg>`
}
