const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();try{for(const [stack,port] of [['react',5175],['blazor',5281]]){
const p=await b.newPage({viewport:{width:1280,height:900}});await p.goto(`http://127.0.0.1:${port}/forms/BGT-AGR-01?guest=1&tab=rows`,{waitUntil:'domcontentloaded'});await p.locator('.accounting-print-report').waitFor({state:'attached'});
// Synthetic DOM-only pagination fixture; no model, database or financial data changed.
await p.evaluate(()=>{const r=document.querySelector('.accounting-print-report');const table=r.querySelector('table');const n=table.querySelectorAll('thead th').length;table.querySelectorAll('thead th').forEach((el,i)=>el.textContent=`TEST_COLUMN_${i+1}`);const body=table.querySelector('tbody');body.replaceChildren();for(let i=1;i<=120;i++){const tr=document.createElement('tr');for(let j=0;j<n;j++){const td=document.createElement('td');td.textContent=j===0?`PRINT_ROW_${String(i).padStart(3,'0')}`:`sample ${j+1}`;tr.append(td);}body.append(tr);}r.querySelector('footer').textContent='PRINT_END';});
await p.emulateMedia({media:'print'});await p.pdf({path:`./phase5-${stack}-pagination-fixture.pdf`,preferCSSPageSize:true});await p.close();
}}finally{await b.close();}})();
