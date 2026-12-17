import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1360, height: 900 } });
const id = JSON.parse(require("fs").readFileSync("public/data/shop.json","utf8")).products[0].id;
