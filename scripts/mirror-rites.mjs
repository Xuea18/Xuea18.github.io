import{readFile,mkdir,writeFile}from'node:fs/promises';import{dirname,join}from'node:path';
for(const [name,source] of [['rites-original','bronze-rites-original'],['rites-experience','bronze-rites-experience']]){
const files=(await readFile('scripts/'+name+'-files.txt','utf8')).trim().split(/\r?\n/);
for(const file of files){
if(file.includes('..')||file.startsWith('/'))throw Error(file);
const url='https://'+source+'.drawnkrill8.chatgpt.site/'+file;
let response;
for(let i=0;i<4;i++){try{response=await fetch(url,{signal:AbortSignal.timeout(60000)});if(!response.ok)throw Error(response.status+' '+url);break}catch(e){if(i===3)throw e;await new Promise(r=>setTimeout(r,2000*(i+1)))}}
let data=Buffer.from(await response.arrayBuffer());
if(/\.(html|css|js)$/.test(file))data=Buffer.from(data.toString().replaceAll('/assets/','/'+name+'/assets/'));
const path=join(name,file);await mkdir(dirname(path),{recursive:true});await writeFile(path,data);console.log(path,data.length);
}}
