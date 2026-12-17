import fs from 'node:fs';import assert from 'node:assert/strict';
const choices=['../src/assets/shop.css','../GAcc.Shop.Web/wwwroot/css/shop.css'].map(x=>new URL(x,import.meta.url));
const css=fs.readFileSync(choices.find(x=>fs.existsSync(x)),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
assert.equal(/font-size\s*:\s*[^;{}]*\b\d+(?:\.\d+)?px\b/.test(css),false,'Use rem for text, not fixed px');
assert.equal(/z-index\s*:\s*-?\d/.test(css),false,'Use layer tokens');
const modes=[...css.matchAll(/@media\s*\([^)]*(?:max|min)-width\s*:\s*([\d.]+)px\s*\)/g)].map(x=>+x[1]);
assert.deepEqual(modes,[1049,699],'Only the two approved viewport thresholds; capability/container queries are separate');
assert.match(css,/\.zone-rail \.p-card\s*\{[^}]*height:\s*351px/);
console.log('PASS typography, layer tokens, responsive modes, rail height guards');
