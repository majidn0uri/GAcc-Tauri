import fs from 'node:fs';import zlib from 'node:zlib';import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);const isReact=fs.existsSync(new URL('src',root));
const result={};
if(isReact){
 const assets=new URL('dist/assets/',root);assert.equal(fs.existsSync(assets),true,'Build production assets before the size gate');
 for(const [ext,limit] of [['js',130*1024],['css',20*1024]]){
  const bytes=fs.readdirSync(assets).filter(n=>n.endsWith('.'+ext)).reduce((n,f)=>n+zlib.gzipSync(fs.readFileSync(new URL(f,assets))).length,0);
  result[ext]={gzipBytes:bytes,limit};assert.ok(bytes<=limit,`${ext}: ${bytes} exceeds ${limit}`);
 }
}else{
 const css=fs.readFileSync(new URL('../GAcc.Shop.Web/wwwroot/css/shop.css',import.meta.url));const bytes=zlib.gzipSync(css).length;
 result.css={gzipBytes:bytes,limit:20*1024};assert.ok(bytes<=20*1024);
}
const fonts=new URL(isReact?'public/fonts/':'GAcc.Shop.Web/wwwroot/fonts/',root);
const fontBytes=fs.readdirSync(fonts).filter(n=>n.endsWith('.woff2')).reduce((n,f)=>n+fs.statSync(new URL(f,fonts)).size,0);
assert.ok(fontBytes<=160*1024,'Font payload budget 160 KiB');result.fonts={bytes:fontBytes,limit:160*1024};
console.log('PASS asset budgets',JSON.stringify(result));
