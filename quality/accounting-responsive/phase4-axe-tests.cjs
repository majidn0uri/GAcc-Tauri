const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const results=[];try{for(const [stack,port] of [['react',5175],['blazor',5281]])for(const width of [1440,390]){
const p=await b.newPage({viewport:{width,height:900}});await p.goto(`http://127.0.0.1:${port}/forms/BGT-AGR-01?guest=1&tab=fields`);await p.waitForSelector(stack==='react'?'.accounting-fields':'.fields-6');
await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
const a=await p.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
results.push({stack,width,violations:a.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,count:v.nodes.length,examples:v.nodes.slice(0,3).map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:a.incomplete.map(v=>({id:v.id,count:v.nodes.length}))});await p.close();
}}finally{await b.close();fs.writeFileSync('./accounting-phase4-axe-results.json',JSON.stringify(results,null,2));}console.log(JSON.stringify(results,null,2));})();

process.on("beforeExit", () => {const r=JSON.parse(fs.readFileSync("./accounting-phase4-axe-results.json"));if(r.some(x=>x.violations.length))process.exitCode=1;});
