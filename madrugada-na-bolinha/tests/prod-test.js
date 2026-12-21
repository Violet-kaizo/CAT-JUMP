const {chromium}=require('playwright');const path=require('path');const D=__dirname;
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})).newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
await p.addInitScript({path:path.join(D,'mock3.js')});await p.goto('file://'+path.join(D,'madrugada-na-bolinha.html'));await p.waitForTimeout(600);
const n=await p.evaluate(()=>[document.querySelectorAll('#nights .night').length,document.querySelectorAll('#nights .night:disabled').length,document.getElementById('cakeInfo').textContent]);
console.log('noites/bloqueadas/bolos',JSON.stringify(n));await p.click('#btnStart');await p.waitForTimeout(1500);
console.log('modo/estágio',await p.evaluate(()=>document.getElementById('stage').dataset.set+' '+document.getElementById('nightLbl').textContent));
console.log(errs.length?'ERROS '+errs.slice(0,3).join('|'):'sem erros');await b.close()})();
