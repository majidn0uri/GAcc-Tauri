const {chromium}=require('playwright');const fs=require('fs'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch();const results=[];try{const p=await b.newPage();await p.goto('http://127.0.0.1:5175/forms/BGT-AGR-01?guest=1');await p.locator('.accounting-fields,.gwrap').first().waitFor();
for(const sample of [{scale:1,x:0,y:0,pw:800,ph:600},{scale:1.25,x:-1920,y:0,pw:1366,ph:768},{scale:2,x:1920,y:-1000,pw:1920,ph:1080},{scale:1,x:0,y:0,pw:1920,ph:1080}]){
const calls=await p.evaluate(async sample=>{
const calls=[];window.__TAURI_INTERNALS__={metadata:{currentWindow:{label:'main'}},invoke:async(command,args)=>{calls.push({command,args:args?JSON.parse(JSON.stringify(args)):null});switch(command){
case 'plugin:window|current_monitor': return {name:'fixture',size:{width:sample.pw,height:sample.ph},position:{x:sample.x,y:sample.y},scaleFactor:sample.scale,workArea:{position:{x:sample.x,y:sample.y},size:{width:sample.pw,height:sample.ph}}};
case 'plugin:window|inner_size':return {width:1280*sample.scale,height:800*sample.scale};
case 'plugin:window|scale_factor':return sample.scale;
default: if(command.startsWith('plugin:window|set_'))return null;throw Error(command);
}}};
const {fitNativeWindow}=await import('/src/lib/fit-native-window.ts');await fitNativeWindow();delete window.__TAURI_INTERNALS__;return calls;
},sample);
const changed=1280>sample.pw/sample.scale-24 || 800>sample.ph/sample.scale-48;
assert.equal(calls.filter(c=>c.command.endsWith('|set_min_size')).length,1);
assert.equal(calls.filter(c=>c.command.endsWith('|set_size')).length,changed?1:0);
assert.equal(calls.filter(c=>c.command.endsWith('|set_position')).length,changed?1:0);
if(changed){
const size = calls.find(c=>c.command.endsWith('|set_size')).args.value.Logical;
const position = calls.find(c=>c.command.endsWith('|set_position')).args.value.Physical;
assert.equal(position.x,Math.round(sample.x+(sample.pw-size.width*sample.scale)/2));
assert.equal(position.y,Math.round(sample.y+(sample.ph-size.height*sample.scale)/2));
assert(position.x>=sample.x && position.y>=sample.y);
assert(position.x+size.width*sample.scale<=sample.x+sample.pw+1);
assert(position.y+size.height*sample.scale<=sample.y+sample.ph+1);
}
results.push({sample,calls,nativeRuntime:false,passed:true});}
await p.close();}finally{await b.close();fs.writeFileSync('./accounting-phase6-ipc-results.json',JSON.stringify(results,null,2));}console.log(JSON.stringify(results,null,2));})();
