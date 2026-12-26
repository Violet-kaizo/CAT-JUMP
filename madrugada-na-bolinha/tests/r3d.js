// screenshots com three.js r128 real (SwiftShader). uso: node r3d.js cenas.js
const {chromium}=require('playwright');const path=require('path');const D=path.join(__dirname,'..');
async function boot(vp){
  const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const ctx=await browser.newContext({viewport:vp||{width:844,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  const page=await ctx.newPage();const errs=[];
  page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text().slice(0,200))});
  await page.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
  await page.addInitScript({path:process.env.THREE_JS||path.join(D,'three.min.js')});
  await page.addInitScript(()=>{let now=1000,cb=null;window.requestAnimationFrame=f=>{cb=f;return 1};
    window.__step=(n,dt)=>{dt=dt||.05;for(let i=0;i<n;i++){now+=dt*1000;const f=cb;cb=null;if(f)f(now)}}});
  await page.goto('file://'+path.join(D,'test.html'));await page.waitForFunction(()=>!!window.__g);
  const step=(n,dt)=>page.evaluate(([n,dt])=>__step(n,dt),[n,dt||.05]);
  const ev=(f,a)=>page.evaluate(f,a);
  const shot=async name=>{await ev(()=>{const t=document.getElementById('toast');if(t)t.classList.remove('on')});await page.waitForTimeout(260);await step(1,.016);require('fs').mkdirSync(path.join(D,'shots'),{recursive:true});await page.screenshot({path:path.join(D,'shots',name+'.png')})};
  return{browser,page,step,ev,shot,errs};
}
module.exports={boot};
