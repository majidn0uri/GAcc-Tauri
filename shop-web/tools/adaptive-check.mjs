import {chromium} from 'playwright';
import fs from 'node:fs';
const b=await chromium.launch();
const data=JSON.parse(fs.readFileSync('public/data/shop.json','utf8'));
const paths=['/','/products','/product/'+data.products[0].id,'/categories','/cart','/account','/admin'];
const sizes=[[320,740],[360,800],[699,800],[700,900],[1049,800],[1050,800],[1440,900],[1920,1080],[844,390]];
let rows=[];
for(const port of [5174,5280]){
 const p=await b.newPage();
 for(const [w,h] of sizes){await p.setViewportSize({width:w,height:h});
 for(const path of paths){
 await p.goto(`http://127.0.0.1:${port}${path}`);
 await p.locator('.sh-head').waitFor();await p.evaluate(()=>document.fonts.ready);
 const m=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth, title:document.title,body:document.body.innerText.length}));
 rows.push({port,path,w,h,...m});
 }
 }
 await p.setViewportSize({width:360,height:800});await p.goto(`http://127.0.0.1:${port}/`);await p.locator('.hero-slide.on').first().waitFor();await p.evaluate(()=>document.fonts.ready);await p.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});await p.screenshot({path:`/home/user/shots/adaptive/mobile-${port}.png`});
 await p.close();
}
fs.writeFileSync('/home/user/reports/adaptive-matrix.json',JSON.stringify(rows,null,2));
console.log('Cases',rows.length,'overflows',rows.filter(x=>x.overflow));await b.close();
