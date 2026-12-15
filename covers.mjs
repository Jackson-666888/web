import {pages} from './build.mjs';
const {chromium}=(await import(process.env.PLAYWRIGHT_PATH || "playwright-core")).default;
const browser=await chromium.launch({channel:'chrome'});
try{
 const tab=await browser.newPage({viewport:{width:1200,height:630}});
 for(const {route,title,section} of pages){
 const label={lab:'LAB / 产品实验',now:'NOW / 近况',projects:'项目',articles:'文章',home:'AI 产品经理 × 独立创造者',about:'AI 产品经理 × 独立创造者'}[section];
 await tab.setContent(`<style>body{margin:0;padding:62px 72px;background:#efefeb radial-gradient(#191a1822 1px,transparent 1px) 0 0/8px 8px;color:#191a18;font:26px Arial;display:grid;grid-template-rows:auto 1fr auto;box-sizing:border-box;height:100%}header,footer{display:flex;align-items:center;justify-content:space-between}b{font:bold 56px Arial;letter-spacing:-5px}h1{font:bold ${title.length>19?72:96}px/1.25 Arial;letter-spacing:-.045em;margin:auto 0;text-wrap:balance}footer{border-top:2px solid;padding-top:20px}</style><header><b>JZ</b>${label}</header><h1></h1><footer>Jackson Zheng<span>jacksonzheng.com ↗</span></footer>`);
 await tab.locator('h1').evaluate((e,t)=>e.textContent=t,title);
 await tab.screenshot({path:'.'+route+'cover.jpg',quality:89});
 }
}finally{await browser.close()}
