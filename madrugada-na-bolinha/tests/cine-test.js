const {chromium}=require('playwright');
const path=require('path');
const D=__dirname;
let fails=0;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{
  const browser=await chromium.launch();
  const page=await (await browser.newContext({viewport:{width:1100,height:700}})).newPage();
  const errs=[];
  page.on('pageerror',e=>errs.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/fonts|net::|Failed to load resource/.test(m.text()))errs.push('console: '+m.text())});
  await page.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
  await page.addInitScript({path:path.join(D,'mock3.js')});
  await page.goto('file://'+path.join(D,'test.html'));
  await page.waitForFunction(()=>!!window.__g);
  await page.evaluate(()=>{__g.LORE.instant=true});
  const step=(n,dt)=>page.evaluate(([n,dt])=>__step(n,dt),[n,dt||.05]);
  const ev=(f,a)=>page.evaluate(f,a);
  await step(5);await page.click('#btnStart');await step(5);
  await ev(()=>{const g=__g;g.S.J.timer=9999;g.S.Q.timer=9999;g.S.T.timer=9999});

  /* ---------- Jorjão ofuscado ---------- */
  await ev(()=>{const g=__g;g.S.J.node=4;g.S.J.timer=0;g.S.J.k=1});
  await step(6);
  ok(await ev(()=>__g.S.door.state==='holding'),'Jorjão segura a porta');
  await ev(()=>{__g.setTouch(true);__g.S.lightOn=true});
  let found=null;
  for(let px=-1;px<=1.001&&found===null;px+=.04){
    for(const py of [-.3,-.2,-.1,0,.1]){
      await ev(([px,py])=>{__g.ptr.x=px;__g.ptr.y=py},[px,py]);
      await step(40,.02);
      if(await ev(()=>__g.beamOnJ())){found=[px,py];break}
    }
  }
  ok(found!==null,'a lanterna consegue mirar no Jorjão '+JSON.stringify(found));
  const g0=await ev(()=>__g.S.door.grip);
  await step(14,.05);
  const r=await ev(()=>({fl:__g.S.J.fl,cd:__g.S.J.cd,st:__g.S.J.stall,grip:__g.S.door.grip,slow:__g.CINE.slowT,txt:document.getElementById('cineText').textContent,go:document.getElementById('cineText').classList.contains('go'),k:__g.S.glareK}));
  ok(r.cd>0&&r.st>0,'clarão no Jorjão dispara o ofuscamento (cd '+r.cd.toFixed(1)+', stall '+r.st.toFixed(1)+')');
  ok(r.grip<g0+.05,'a pegada na porta afrouxa ('+g0.toFixed(2)+' -> '+r.grip.toFixed(2)+')');
  ok(r.txt==='RRRAGH!','texto da cena: '+r.txt);
  await step(30,.05);
  ok(await ev(()=>__g.CINE.k===1),'câmera lenta termina');
  ok(await ev(()=>__g.S.J.fl===0||__g.S.J.fl<.2),'reação do Jorjão se acalma');
  await page.screenshot({path:path.join(D,'cine-j.png')});
  await ev(()=>{__g.S.lightOn=false;__g.S.door.state='idle';__g.S.J.node=0;__g.S.J.from=0;__g.S.J.timer=9999});

  /* ---------- Queijinho: 3 usos ---------- */
  await ev(()=>{__g.startNight(0)});await ev(()=>{const S=__g.S;S.J.timer=S.T.timer=9999;S.Q.timer=9999});await step(3);
  await ev(()=>{const S=__g.S;S.Q.state='peek';S.Q.t=0;S.Q.ventK=1;S.Q.reachK=1;S.Q.exposure=0;S.Q.spot=0});
  await step(3);
  await ev(()=>__g.flashUse());
  ok(await ev(()=>__g.S.Q.state==='stun'),'uso 1: Queijinho fica atordoado');
  ok(await ev(()=>__g.CINE.slowT>0),'uso 1: câmera lenta');
  ok(await ev(()=>document.getElementById('cineText').textContent==='SKREEE!'),'uso 1: texto SKREEE!');
  await step(4);
  const f1=await ev(()=>__g.S.Q.fl);
  ok(f1>.5,'uso 1: reação corporal ativa ('+f1.toFixed(2)+')');
  ok(await ev(()=>__g.SPK.some(k=>k.s.visible)),'uso 1: faíscas visíveis');
  await step(80);
  ok(await ev(()=>['leave','away'].includes(__g.S.Q.state)),'uso 1: ele recua depois');
  await ev(()=>{const S=__g.S;S.Q.state='peek';S.Q.t=0;S.Q.ventK=1;S.Q.reachK=1;S.Q.timer=9999});
  await step(3);
  await ev(()=>__g.flashUse());
  ok(await ev(()=>__g.S.Q.state==='stun'&&document.getElementById('cineBars').classList.contains('on')),'uso 2: atordoado com faixas de cinema');
  ok(await ev(()=>document.getElementById('cineText').textContent==='BZZZT!'),'uso 2: BZZZT!');
  await step(90);
  await ev(()=>{const S=__g.S;S.Q.state='peek';S.Q.t=0;S.Q.ventK=1;S.Q.reachK=1;S.Q.timer=9999});
  await step(3);
  await ev(()=>__g.flashUse());
  ok(await ev(()=>__g.S.Q.state==='attack'),'uso 3: ataque');
  ok(await ev(()=>document.getElementById('cineText').textContent==='GRRAAA!'),'uso 3: texto do bote');
  let broke=false;
  for(let i=0;i<120&&!broke;i++){await step(1,.05);broke=await ev(()=>__g.S.flashBroken)}
  ok(broke,'uso 3: lanterna quebra');
  ok(await ev(()=>document.getElementById('cineText').textContent==='CRACK!'),'uso 3: texto CRACK!');
  ok(await ev(()=>__g.S.mode==='play'),'jogador segue vivo');
  for(let i=0;i<120;i++)await step(1,.05);
  ok(await ev(()=>__g.S.Q.state==='away'&&__g.CINE.k===1),'Queijinho foge e o tempo normaliza');

  /* ---------- Teia ---------- */
  await ev(()=>{__g.startNight(1)});await ev(()=>{const S=__g.S;S.J.timer=9999;S.T.timer=9999;S.Q.timer=9999});await step(3);
  await ev(()=>{const S=__g.S;S.T.state='tamper';S.T.cam=1;S.T.crack=.2;S.T.timer=9999;__g.openCam();__g.selectCam(1);S.shock.charge=1});
  await step(3);
  await ev(()=>{__g.TEIA.group.visible=true});
  await ev(()=>__g.doShock());
  ok(await ev(()=>__g.S.T.state==='zapped'),'choque acerta a Teia');
  ok(await ev(()=>document.getElementById('gl').classList.contains('zapfx')),'efeito de estática na imagem da câmera');
  await step(6);
  ok(await ev(()=>__g.SPK.some(k=>k.s.visible)),'faíscas saem da lente');
  await step(40);
  ok(await ev(()=>__g.S.T.state==='away'),'Teia sai de cena após a queda');
  ok(errs.length===0,'sem erros de página: '+JSON.stringify(errs));
  console.log(fails?'\n'+fails+' FALHA(S)':'\nTUDO CERTO');
  await browser.close();
  process.exit(fails?1:0);
})();
