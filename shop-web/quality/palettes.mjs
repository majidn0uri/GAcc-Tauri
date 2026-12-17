import {chromium} from 'playwright';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url);const base=process.env.SHOP_URL||'http://127.0.0.1:5174';
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});let out=[];
try{
await p.goto(base+'/admin');await p.locator('.adm-palettes').waitFor();await p.waitForFunction(()=>!!document.documentElement.dataset.palette);const tokens=[];
for(let i=0;i<await p.locator('.adm-pal').count();i++){
 await p.locator('.adm-pal').nth(i).click();await p.waitForFunction(i=>document.querySelectorAll('.adm-pal')[i]?.getAttribute('aria-checked')==='true',i);
 tokens.push(await p.evaluate(()=>({palette:document.documentElement.dataset.palette,css:document.documentElement.style.cssText})));
}
for(const mode of ['light','dark'])for(const token of tokens)for(const path of ['/','/products','/product/P-1001','/account']){
 await p.emulateMedia({colorScheme:mode});await p.goto(base+path,{waitUntil:'networkidle'});
 await p.evaluate(t=>{document.documentElement.style.cssText=t.css;document.documentElement.dataset.palette=t.palette;},token);
 await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
 const a=await p.evaluate(()=>axe.run(document,{runOnly:['color-contrast']}));
 out.push({mode,palette:token.palette,path,violations:a.violations.map(v=>({id:v.id,nodes:v.nodes.slice(0,8).map(n=>({target:n.target,summary:n.failureSummary}))}))});
}
fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/palettes.json',JSON.stringify(out,null,2));
console.log(JSON.stringify(out.filter(x=>x.violations.length),null,2));console.log('palette cases',out.length,'failed',out.filter(x=>x.violations.length).length);
process.exitCode=out.some(x=>x.violations.length)?1:0;
}finally{await b.close();}
