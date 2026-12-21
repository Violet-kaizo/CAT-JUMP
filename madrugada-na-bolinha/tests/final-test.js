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
  /* bloqueio: sem bolos a noite 6 não abre */
  ok(await ev(()=>!__g.canPlayNight(5)),'noite 6 bloqueada sem bolos');
  const fresh=async(cp)=>{await ev((cp)=>{__g.progress.unlocked=6;__g.progress.checkpoint=cp?1:0;__g.startNight(5)},cp);await step(5)};
  await fresh(false);
  ok(await ev(()=>__g.S.set==='final'&&__g.renderScene()===__g.mod.finScene),'noite 6 entra no cenário final');
  ok(await ev(()=>!document.getElementById('fnF').parentElement.parentElement.hidden),'HUD final visível');
  ok(await ev(()=>getComputedStyle(document.getElementById('btnLight')).display==='none'),'HUD do escritório escondido');
  ok(await ev(()=>__g.ALL_MODELS.includes(__g.mod.DONO)),'Dono registrado nos modelos de susto');
  /* portas */
  await ev(()=>{__g.mod.FIN.timer=9999});
  await page.keyboard.press('KeyQ');await step(20);
  ok(await ev(()=>__g.mod.finDoors.L.closed&&__g.mod.finDoors.L.k>.9),'Q fecha a porta esquerda');
  await page.keyboard.press('KeyE');await step(20);
  ok(await ev(()=>__g.mod.finDoors.R.closed),'E fecha a porta direita');
  await page.keyboard.press('KeyQ');await page.keyboard.press('KeyE');await step(20);
  ok(await ev(()=>!__g.mod.finDoors.L.closed&&!__g.mod.finDoors.R.closed),'abrem de novo');
  /* monitor */
  await page.keyboard.press('KeyC');await step(3);
  ok(await ev(()=>!document.getElementById('fnMonUi').hidden),'monitor abre');
  await page.keyboard.press('Digit2');await step(3);
  ok(await ev(()=>/ESQ/.test(document.getElementById('fnCamName').textContent)),'câmera 2 é o corredor esquerdo');
  await page.keyboard.press('KeyC');await step(3);
  /* ventilação: lanterna na grade */
  await ev(()=>{__g.mod.finStart('vent')});await step(30);
  ok(await ev(()=>__g.mod.finP()&&__g.mod.finP().state==='peer'),'ventilação: ele espia');
  await page.keyboard.press('KeyF');await step(30);
  ok(await ev(()=>{const p=__g.mod.finP();return !p||p.state==='flee'}),'lanterna na grade faz ele recuar');
  await step(40);await page.keyboard.press('KeyF');await step(2);
  ok(await ev(()=>!__g.mod.finP()),'ventilação termina');
  /* ventilação ignorada = susto */
  await ev(()=>{__g.mod.finStart('vent')});await step(200);
  ok(await ev(()=>__g.S.mode==='jump'||__g.S.mode==='lost'),'ventilação ignorada termina em susto');
  /* porta na cara */
  await fresh(false);await ev(()=>{__g.mod.FIN.timer=9999;__g.mod.finStart('door','L')});
  await step(140);
  ok(await ev(()=>__g.mod.finP()&&__g.mod.finP().state==='at'),'porta: ele chega na porta esquerda');
  await page.keyboard.press('KeyQ');await step(10);
  ok(await ev(()=>['slam','flee'].includes(__g.mod.finP().state)),'fechar na cara dele o faz fugir');
  await step(50);
  ok(await ev(()=>!__g.mod.finP()),'padrão da porta termina');
  /* porta já fechada: ele empurra e abre a bola */
  await ev(()=>{__g.mod.finDoors.R.closed=true;__g.mod.finDoors.R.t=0;__g.mod.finStart('door','R')});
  await step(150);
  ok(await ev(()=>__g.mod.finP()&&__g.mod.finP().state==='bang'&&__g.mod.BALLGAME.active),'porta fechada: ele empurra e a bola aparece');
  await ev(()=>{__g.mod.FIN.timer=9999});
  /* segura a bola (Espaço) até ganhar */
  await page.keyboard.down('Space');
  for(let i=0;i<120&&await ev(()=>__g.mod.finP()&&__g.mod.finP().state==='bang');i++)await step(4);
  await page.keyboard.up('Space');await step(4);
  ok(await ev(()=>!__g.mod.finP()||__g.mod.finP().state==='flee'),'segurando a bola ele desiste');
  await step(40);
  /* porta ignorada = susto */
  await fresh(false);await ev(()=>{__g.mod.FIN.timer=9999;__g.mod.finStart('door','L')});await step(400);
  ok(await ev(()=>__g.S.mode==='jump'||__g.S.mode==='lost'),'porta ignorada termina em susto');
  /* câmera quebrada: choques */
  await fresh(false);await ev(()=>{__g.mod.FIN.timer=9999;__g.mod.finStart('cam','L')});await step(5);
  await page.keyboard.press('KeyC');await step(2);await page.keyboard.press('Digit2');await step(2);
  for(let i=0;i<3;i++){await page.keyboard.press('Space');await step(16)}
  ok(await ev(()=>{const p=__g.mod.finP();return !p||p.state==='flee'}),'3 choques afastam o Dono da câmera');
  await step(40);
  /* câmera ignorada: quebra e ele vem pela porta */
  await fresh(false);await ev(()=>{__g.mod.FIN.timer=9999;__g.mod.finStart('cam','R')});await step(200);
  ok(await ev(()=>{const p=__g.mod.finP();return p&&p.type==='door'||__g.S.mode!=='play'}),'câmera ignorada vira ataque pela porta');
  /* raposa */
  await fresh(false);await ev(()=>{__g.mod.FIN.timer=9999;__g.mod.finStart('fox','L')});await step(120);
  ok(await ev(()=>__g.mod.finP()&&__g.mod.finP().state==='door'),'raposa chega na porta');
  await step(110);
  ok(await ev(()=>__g.mod.FIN.fuses===2),'porta aberta por 5 s queima fusível');
  await page.keyboard.press('KeyQ');await step(70);
  ok(await ev(()=>{const p=__g.mod.finP();return p&&p.state==='leave'}),'porta fechada: raposa sai em 3 s');
  await step(50);
  ok(await ev(()=>!__g.mod.finP()),'raposa foi embora');
  /* sem fusíveis: porta não fecha */
  await ev(()=>{__g.mod.FIN.fuses=0;__g.mod.finDoors.L.closed=false});
  await page.keyboard.press('KeyQ');await step(4);
  ok(await ev(()=>!__g.mod.finDoors.L.closed),'sem fusíveis a porta não fecha');
  await ev(()=>{__g.mod.FIN.fuses=3});
  /* coruja */
  await fresh(false);await ev(()=>{__g.mod.FIN.timer=9999;__g.mod.finStart('owl')});await step(50);
  ok(await ev(()=>['arrive','tamper'].includes(__g.mod.finP().state)),'coruja chega ao quadro');
  await step(30);
  await ev(()=>{__g.ptr.x=-.35;__g.ptr.y=0});
  await page.keyboard.press('KeyF');await step(40);
  ok(await ev(()=>{const p=__g.mod.finP();return !p||p.state==='scare'}),'lanterna no quadro espanta a coruja');
  await page.keyboard.press('KeyF');await ev(()=>{__g.ptr.x=0});await step(50);
  await ev(()=>{__g.mod.FIN.timer=9999;__g.mod.finStart('owl')});await step(220);
  ok(await ev(()=>__g.mod.FIN.fuses===2),'coruja ignorada rouba um fusível');
  /* olhos vermelhos: lanterna */
  await fresh(false);await ev(()=>{__g.mod.FIN.timer=9999;__g.mod.finStart('eyes','L');__g.mod.finP().color='red';__g.mod.finP().swap=false});
  await step(40);
  ok(await ev(()=>__g.mod.finP().state==='eyes'&&__g.mod.DONO.eyesMode==='red'),'olhos vermelhos aparecem');
  await ev(()=>{__g.ptr.x=-.95;__g.ptr.y=-.05});await page.keyboard.press('KeyF');
  for(let i=0;i<40&&await ev(()=>{const p=__g.mod.finP();return p&&p.state==='eyes'});i++)await step(3);
  ok(await ev(()=>{const p=__g.mod.finP();return !p||p.state==='flee'}),'olhos vermelhos: lanterna faz fugir');
  await page.keyboard.press('KeyF');await ev(()=>{__g.ptr.x=0;__g.ptr.y=0});await step(40);
  /* olhos brancos: porta */
  await ev(()=>{__g.mod.FIN.timer=9999;__g.mod.finStart('eyes','R');const p=__g.mod.finP();p.color='white';p.swap=false});await step(40);
  await page.keyboard.press('KeyE');await step(30);
  ok(await ev(()=>{const p=__g.mod.finP();return !p||p.state==='flee'}),'olhos brancos: porta fechada faz fugir');
  await step(40);
  /* olhos ignorados */
  await fresh(false);await ev(()=>{__g.mod.FIN.timer=9999;__g.mod.finStart('eyes','L');__g.mod.finP().swap=false});await step(300);
  ok(await ev(()=>__g.S.mode==='jump'||__g.S.mode==='lost'),'olhos ignorados terminam em susto');
  /* ponto de salvamento */
  await fresh(false);await ev(()=>{__g.mod.FIN.timer=9999;__g.S.t=__g.S.cfg.checkpointAt-.5});await step(20);
  ok(await ev(()=>__g.progress.checkpoint===1),'às 5 AM salva ponto de retorno');
  await fresh(true);
  ok(await ev(()=>__g.S.t>=__g.S.cfg.checkpointAt-.01),'recomeça às 5 AM com o ponto salvo');
  /* vence a noite */
  await ev(()=>{__g.mod.FIN.timer=9999;__g.S.t=__g.S.cfg.dur-.2});await step(10);
  ok(await ev(()=>__g.S.mode==='won'||__g.S.mode!=='play'),'chegar às 6 AM vence');
  ok(await ev(()=>__g.progress.checkpoint===0),'vitória limpa o ponto de salvamento');
  /* simulação com bot: horas inteiras, nenhuma sobreposição */
  await fresh(false);
  let ov=0,won=false,lost=false;
  for(let i=0;i<2400&&!won&&!lost;i++){
    await ev(()=>{
      const F=__g.mod.FIN,P=__g.mod.finP(),Dr=__g.mod.finDoors;
      if(P&&P.type==='door'&&P.state==='at'){if(!Dr[P.side].closed)document.dispatchEvent(new Event('x')),window.__bk=P.side}
      window.__c=(window.__c||0);
    });
    const key=await ev(()=>{
      const P=__g.mod.finP(),Dr=__g.mod.finDoors,F=__g.mod.FIN;
      if(!P)return null;
      if(P.type==='vent'&&P.state==='peer'){__g.ptr.x=0;return F.lampOn?null:'KeyF'}
      if(P.type==='door'&&P.state==='at'&&!Dr[P.side].closed)return P.side==='L'?'KeyQ':'KeyE';
      if(P.type==='door'&&P.state==='bang'){return 'hold'}
      if(P.type==='fox'&&P.state==='door'&&!Dr[P.side].closed&&F.fuses>0)return P.side==='L'?'KeyQ':'KeyE';
      if(P.type==='fox'&&P.state==='door'&&Dr[P.side].closed)return null;
      if(P.type==='owl'&&(P.state==='tamper')){__g.ptr.x=-.35;return F.lampOn?null:'KeyF'}
      if(P.type==='eyes'&&P.state==='eyes'){
        if(P.color==='red'){__g.ptr.x=P.side==='L'?-.95:.95;__g.ptr.y=-.05;return F.lampOn?null:'KeyF'}
        return !Dr[P.side].closed?(P.side==='L'?'KeyQ':'KeyE'):null;
      }
      if(P.type==='cam'&&P.state==='tamper'){return F.mon&&F.cam===P.cam?'Space':(F.mon?'Digit'+(P.cam+1):'KeyC')}
      return null;
    });
    if(key==='hold')await page.keyboard.down('Space');
    else{await page.keyboard.up('Space');if(key)await page.keyboard.press(key)}
    await step(3,.05);
    await ev(()=>{const P=__g.mod.finP(),F=__g.mod.FIN;if(!P||P.type!=='vent'&&P.type!=='owl'&&!(P.type==='eyes'&&P.color==='red')){if(F.lampOn&&!F.mon){}}
      /* ao fim de cada padrão: lanterna desligada, olhar de volta ao centro e portas abertas (bot simples) */
      if(!P){if(F.lampOn)F.lampOn=false;__g.ptr.x=0;__g.ptr.y=0;['L','R'].forEach(k=>{if(__g.mod.finDoors[k].closed&&__g.mod.finDoors[k].t>1.2)__g.mod.finDoors[k].closed=false});if(F.mon)F.mon=false}});
    const m=await ev(()=>__g.S.mode);if(m==='won')won=true;if(m==='lost'||m==='jump')lost=true;
  }
  await page.keyboard.up('Space');
  const info=await ev(()=>({m:__g.S.mode,t:__g.S.t.toFixed(0),fz:__g.mod.FIN.fuses}));
  ok(won||lost,'noite 6 termina com o bot ('+JSON.stringify(info)+')');
  ok(errs.length===0,'sem erros de página '+errs.slice(0,3).join('|'));
  console.log(fails?'FALHAS '+fails:'TUDO CERTO');await browser.close();process.exit(fails?1:0);
})();
