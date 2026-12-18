const {chromium}=require('playwright');
const fs=require('fs'),assert=require('node:assert/strict');const before=process.env.BEFORE==='1';const evidence=process.env.GACC_EVIDENCE_DIR||process.cwd();
const forms=[['BGT-AGR-01',11,3],['BGT-AGR-02',8,4],['BGT-ALL-01',10,4],['BGT-ALL-02',5,4],['ACC-BOK-01',5,4],['ACC-BOK-02',5,4],['ACC-CLS-01',6,4],['ACC-CLS-02',6,4]];
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d]);
(async()=>{const b=await chromium.launch();const results=[];try{for(const[stack,port]of[['react',Number(process.env.GACC_REACT_PORT||5175)],['blazor',Number(process.env.GACC_BLAZOR_PORT||5281)]])for(const[code,fields,rules]of forms){
const p=await b.newPage({viewport:{width:1440,height:900},serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(`http://127.0.0.1:${port}/forms/${code}?guest=1&tab=fields`,{waitUntil:'networkidle'});await p.waitForTimeout(stack==='blazor'?800:100);
const header=p.locator(stack==='react'?'header':'header.f-tbar').first();assert((await header.textContent()).includes(code),'actual form identity');
const kpis=stack==='react'?header.locator('div.lg\\:flex > span'):header.locator('.f-kp .k');
const pairs=await kpis.evaluateAll(es=>es.map(e=>({label:e.querySelector('span').textContent.trim(),value:e.querySelector('b').textContent.trim()})));
const field=pairs.find(x=>x.label==='فیلد')?.value,rule=pairs.find(x=>x.label==='قاعده')?.value;
const actualFields=await p.locator(stack==='react'?'.accounting-fields .accounting-field':'.fields-6 .fld').count();assert.equal(actualFields,fields,'actual rendered field count');
if(!before){assert.equal(field,fa(fields));assert.equal(rule,fa(rules));assert.deepEqual(errors,[]);}
results.push({stack,code,expectedFields:fields,expectedRules:rules,actualFields,pairs,fieldMatches:field===fa(fields),ruleMatches:rule===fa(rules),errors});
if(code==='BGT-AGR-01')await p.screenshot({path:evidence+`/${before?'before':'after'}-${stack}-1440.png`});await p.close();
}}finally{await b.close();fs.writeFileSync(evidence+`/${before?'before':'after'}-results.json`,JSON.stringify(results,null,2));}console.log({before,contexts:results.length,fieldMismatches:results.filter(x=>!x.fieldMatches).length,ruleMismatches:results.filter(x=>!x.ruleMatches).length});})().catch(e=>{console.error(e);process.exitCode=1});
