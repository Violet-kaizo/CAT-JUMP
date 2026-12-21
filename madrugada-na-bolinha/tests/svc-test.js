const {chromium}=require('playwright');const path=require('path');const D=__dirname;
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{
  const browser=await chromium.launch();
  const ctx=await browser.newContext({viewport:{width:1100,height:700}});
  const page=await ctx.newPage();const errs=[];
  page.on('pageerror',e=>errs.push(e.message));
  await page.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
  await page.addInitScript({path:path.join(D,'mock3.js')});
  await page.goto('file://'+path.join(D,process.argv[2]||'test.html'));await page.waitForFunction(()=>!!window.__g);
  const step=(n,dt)=>page.evaluate(([n,dt])=>__step(n,dt),[n,dt||.05]);const ev=(f,a)=>page.evaluate(f,a);
  await step(5);
  await ev(()=>{__g.progress.unlocked=6;__g.startNight(2)});await step(5);
  ok(await ev(()=>__g.S.set==='service'&&__g.renderScene()===__g.mod.svcScene),'noite 3 entra no cenário service');
  ok(await ev(()=>!document.getElementById('svF').parentElement.hidden),'HUD da sala de serviço visível');
  ok(await ev(()=>getComputedStyle(document.getElementById('btnLight')).display==='none'),'HUD do escritório escondido');
  ok(await ev(()=>__g.ELASTICO.group.parent===__g.mod.svcScene&&__g.RETALHO.group.parent===__g.mod.svcScene&&__g.LUME.group.parent===__g.mod.svcScene),'modelos adotados');
  /* virar e computador */
  await page.keyboard.press('KeyS');await step(20);
  ok(await ev(()=>Math.abs(__g.camera.rotation.y-Math.PI)<.1),'virou 180 graus');
  await page.keyboard.press('KeyS');await step(20);
  ok(await ev(()=>Math.abs(__g.camera.rotation.y)<.1),'voltou para o computador');
  await page.keyboard.press('KeyC');await step(3);
  ok(await ev(()=>!document.getElementById('svMonUi').hidden),'computador abre');
  await page.keyboard.press('Digit3');await step(3);
  ok(await ev(()=>/ENERGIA/.test(document.getElementById('svCamName').textContent)),'câmera 3 é a sala de energia');
  await page.keyboard.press('KeyC');await step(3);
  /* coelho: força a subida */
  await ev(()=>{const V=__g.mod.SVC;V.F.timer=V.O.timer=9999;V.R.timer=.01});
  await step(10);
  ok(await ev(()=>__g.mod.SVC.R.state==='rise'),'coelho começa a levantar');
  await step(60);
  ok(await ev(()=>__g.mod.SVC.R.state==='stalk'&&__g.mod.SVC.R.stage>=1),'coelho de pé caçando');
  /* observando: ele salta de um lado para o outro e não avança */
  await page.keyboard.press('KeyS');await ev(()=>{__g.ptr.x=-.9;__g.ptr.y=0});await step(20);
  const st0=await ev(()=>__g.mod.SVC.R.stage);let hops=0,lastL=await ev(()=>__g.mod.SVC.R.lane);
  for(let i=0;i<40;i++){await step(2);const l=await ev(()=>__g.mod.SVC.R.lane);if(l!==lastL)hops++;lastL=l}
  ok(hops>=1,'observado: ele salta de lado ('+hops+' saltos)');
  ok(await ev(()=>__g.mod.SVC.R.stage)<=st0,'observado: não avança');
  /* sem observar: avança até o bote */
  await ev(()=>{__g.ptr.x=0;__g.mod.SVC.R.timer=Math.min(__g.mod.SVC.R.timer,2)});await page.keyboard.press('KeyS');await step(20);
  for(let i=0;i<60&&await ev(()=>__g.S.mode==='play');i++)await step(20);
  ok(await ev(()=>__g.S.mode==='jump'||__g.S.mode==='lost'),'sem olhar, o coelho ataca');
  /* raposa e fusíveis */
  await ev(()=>{__g.startNight(2)});await step(5);
  await ev(()=>{const V=__g.mod.SVC;V.R.timer=V.O.timer=9999;V.F.timer=.01;});await step(10);
  ok(await ev(()=>__g.mod.SVC.F.state==='walk'),'raposa vem pelo corredor');
  await step(160);
  ok(await ev(()=>__g.mod.SVC.F.state==='door'),'raposa chega na porta');
  await step(110);
  ok(await ev(()=>__g.mod.SVC.fuses===2),'porta aberta por mais de 5 s queima um fusível');
  await page.keyboard.press('KeyE');await step(12);
  ok(await ev(()=>__g.mod.SVC.door.closed),'porta de ferro fecha');
  await step(70);
  ok(await ev(()=>__g.mod.SVC.F.state==='leave'),'raposa sai da porta depois de 3 s');
  await step(80);
  ok(await ev(()=>__g.mod.SVC.F.state==='away'),'raposa foi embora');
  /* coruja */
  await ev(()=>{const V=__g.mod.SVC;V.door.closed=false;V.R.timer=V.F.timer=9999;V.O.timer=.01});await step(90);
  ok(await ev(()=>['arrive','perch','tamper'].includes(__g.mod.SVC.O.state)),'coruja chega na sala de energia');
  await step(30);
  await page.keyboard.press('KeyC');await step(2);await page.keyboard.press('Digit3');await step(2);
  await page.keyboard.press('KeyF');await step(25);
  ok(await ev(()=>['scare','away'].includes(__g.mod.SVC.O.state)),'espantar a coruja funciona');
  await step(40);
  await ev(()=>{const V=__g.mod.SVC;V.O.timer=.01;V.fuses=2});await step(300);
  ok(await ev(()=>__g.mod.SVC.fuses===1),'coruja ignorada rouba um fusível');
  /* árbitro: simulação longa com bot */
  await ev(()=>{__g.startNight(2)});await step(5);
  let overlap=0,won=false,lost=false;
  for(let i=0;i<1800&&!won&&!lost;i++){
    await ev(()=>{
      const V=__g.mod.SVC,S=__g.S;
      const busy=['R','F','O'].filter(k=>V[k].state!=='sit'&&V[k].state!=='away');
      if(busy.length>1)window.__ov=(window.__ov||0)+1;
      /* bot: encara o coelho, fecha a porta para a raposa, espanta a coruja */
      if(V.R.state==='stalk'&&!V.mon)V.turnTo=1;else if(V.R.state==='sit')V.turnTo=0;
      if(V.F.state==='door'&&!V.door.closed&&V.fuses>0)V.door.closed=true;
      if(V.F.state==='away'&&V.door.closed&&V.door.closedT>3)V.door.closed=false;
      if((V.O.state==='perch'||V.O.state==='tamper')){V.mon=true;V.cam=2;V.scareCd=0;V.O.state='scare';V.O.t=0}else if(V.mon&&V.O.state==='away')V.mon=false;
    });
    await step(4,.05);
    const m=await ev(()=>__g.S.mode);if(m==='won')won=true;if(m==='lost'||m==='jump')lost=true;
  }
  overlap=await ev(()=>window.__ov||0);
  ok(overlap===0,'nunca duas ameaças ativas ao mesmo tempo (sobreposições: '+overlap+')');
  ok(won||lost,'noite termina (won='+won+' lost='+lost+')');
  ok(errs.length===0,'sem erros de página '+errs.slice(0,3).join('|'));
  console.log(fails?'FALHAS '+fails:'TUDO CERTO');await browser.close();process.exit(fails?1:0);
})();
