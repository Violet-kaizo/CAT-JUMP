const {chromium}=require('playwright');const path=require('path');const D=__dirname;
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{
  const FILE=process.argv[2]||'test.html';
  const browser=await chromium.launch();
  const ctx=await browser.newContext({viewport:{width:1100,height:700}});
  const page=await ctx.newPage();const errs=[];
  page.on('pageerror',e=>errs.push(e.message));
  await page.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
  await page.addInitScript({path:path.join(D,'mock3.js')});
  await page.goto('file://'+path.join(D,FILE));await page.waitForFunction(()=>!!window.__g);
  const step=(n,dt)=>page.evaluate(([n,dt])=>__step(n,dt),[n,dt||.05]);const ev=(f,a)=>page.evaluate(f,a);
  await step(5);
  await page.click('#btnStart');await step(3);
  ok(await ev(()=>__g.S.set==='office'&&__g.S.cfg.en.j===1&&__g.S.cfg.en.q===1&&__g.S.cfg.en.t===1),'noite 1: Jorjão, Queijinho e Teia ativos');
  /* Jorjão agarra a porta */
  await ev(()=>{const S=__g.S;S.Q.timer=999;S.T.timer=999;S.J.node=4;S.J.timer=.01;S.cfg.hold=400});
  await step(8);
  ok(await ev(()=>__g.S.door.state==='holding'),'Jorjão agarrou a porta');
  const g0=await ev(()=>__g.S.door.grip);
  await step(10);
  ok(await ev(()=>__g.S.door.grip)>g0,'a pegada aumenta');
  await ev(()=>window.__fnOpen=1);
  await page.keyboard.press('KeyE');await step(2);
  ok(await ev(()=>__g.S.lock.open&&!document.getElementById('ballRoot').hidden),'bola aparece ao fechar a porta');
  ok(await ev(()=>document.getElementById('lock').hidden),'disco antigo escondido');
  await step(20);
  const cam1=await ev(()=>({k:__g.S.cam.k,x:__g.S.cam.x}));
  ok(cam1.k>.9&&cam1.x<-1.5,'jogador se levantou e foi até a porta '+JSON.stringify(cam1));
  /* soltar: a pegada sobe mais rápido */
  const gA=await ev(()=>__g.S.door.grip);await step(10);const gB=await ev(()=>__g.S.door.grip);
  /* segurar a bola */
  const pos1=await ev(()=>{const b=document.querySelector('#ballRoot .ball');return b.style.left+','+b.style.top});
  await page.dispatchEvent('#ballRoot .ball','pointerdown',{pointerId:1,clientX:0,clientY:0,bubbles:true});
  await step(10);
  const gC=await ev(()=>__g.S.door.grip);
  ok(gC-gB<(gB-gA)*.5||gC<=gB,'segurar a bola reduz a pegada');
  await step(25);
  ok(await ev(()=>__g.S.lock.hits)>=1,'1 acerto depois de segurar');
  const pos2=await ev(()=>{const b=document.querySelector('#ballRoot .ball');return b.style.left+','+b.style.top});
  ok(pos1!==pos2,'bola mudou de lugar depois do acerto');
  await page.dispatchEvent('#ballRoot .ball','pointerup',{pointerId:1,bubbles:true});
  /* sem segurar: a bola muda sozinha em 10 s */
  await step(210,.05);  // 10.5 s
  const pos3=await ev(()=>{const b=document.querySelector('#ballRoot .ball');return b.style.left+','+b.style.top});
  ok(pos3!==pos2||await ev(()=>__g.S.mode!=='play'),'bola muda de lugar sozinha em 10 s (ou o jogador perdeu)');
  if(await ev(()=>__g.S.mode==='play')){
    for(let i=0;i<4&&await ev(()=>__g.S.lock.open);i++){
      await page.dispatchEvent('#ballRoot .ball','pointerdown',{pointerId:1,bubbles:true});
      await step(40,.05);
    }
    ok(await ev(()=>!__g.S.lock.open&&__g.S.door.state==='slam'||__g.S.door.state==='locked'),'3 acertos fecham a porta');
    ok(await ev(()=>__g.S.J.fleeT>0),'Jorjão começa a fugir');
    await step(12,.05);
    const jp=await ev(()=>{const p=__g.JORJAO.group.position;return[p.x,p.z]});
    await step(40,.05);
    ok(await ev(()=>__g.S.J.fleeT===0&&__g.S.J.node===1),'fuga termina e Jorjão volta ao começo do corredor');
    await step(30,.05);
    ok(await ev(()=>__g.PUSH_?0:1),'ok');
    ok(await ev(()=>Math.abs(__g.S.cam.k)<.05),'o jogador voltou para a cadeira');
  }
  ok(errs.length===0,'sem erros de página '+errs.slice(0,3).join('|'));
  console.log(fails?'FALHAS '+fails:'TUDO CERTO');await browser.close();process.exit(fails?1:0);
})();
