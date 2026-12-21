const {chromium}=require('playwright');
const path=require('path');
const D=__dirname;
let fails=0;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{
  const browser=await chromium.launch();
  const ctx=await browser.newContext({viewport:{width:1100,height:700}});
  const page=await ctx.newPage();
  const errs=[];
  page.on('pageerror',e=>errs.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/fonts|net::|Failed to load resource/.test(m.text()))errs.push('console: '+m.text())});
  await page.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();return r.abort()});
  await page.addInitScript({path:path.join(D,'mock3.js')});
  await page.goto('file://'+path.join(D,'test.html'));
  await page.waitForFunction(()=>!!window.__g);
  await page.evaluate(()=>{__g.LORE.instant=true});
  const G=()=>page.evaluate(()=>({mode:__g.S.mode,t:__g.S.t}));
  const step=(n,dt)=>page.evaluate(([n,dt])=>__step(n,dt),[n,dt||.05]);
  const ev=(f,a)=>page.evaluate(f,a);

  /* título */
  await step(20);
  ok((await G()).mode==='title','começa na tela de título');
  ok(await ev(()=>!document.getElementById('ovTitle').hidden),'título visível');
  ok(await ev(()=>document.querySelectorAll('#nights .night').length===6),'6 botões de noite');
  ok(await ev(()=>document.querySelectorAll('#nights .night:disabled').length===5),'noites 2 a 6 bloqueadas');
  await page.screenshot({path:path.join(D,'osh-title.png')});

  /* iniciar */
  await page.click('#btnStart');
  await step(5);
  ok((await G()).mode==='play','clicar em começar inicia a noite');
  ok(await ev(()=>document.getElementById('ovTitle').hidden),'título some');
  ok(await ev(()=>!document.getElementById('hud').hidden),'HUD aparece');

  /* relógio avança (sem IA atrapalhando) */
  await ev(()=>{__g.S.J.timer=9999;__g.S.Q.timer=9999;__g.S.T.timer=9999});
  await step(1300);
  let h=await ev(()=>document.getElementById('clock').textContent);
  ok(h!=='12 AM','relógio avançou: '+h);

  await ev(()=>{__g.S.J.timer=9999;__g.S.Q.timer=9999;__g.S.T.timer=9999});
  const quiet=()=>ev(()=>{const S=__g.S;S.E.timer=S.R.timer=S.L.timer=9999});
  /* ---- Queijinho (noite 3): esconder ---- */
  await ev(()=>{__g.startNight(0)});await quiet();
  await step(3);
  ok(await ev(()=>__g.S.cfg.en.q&&__g.S.cfg.en.j&&__g.S.cfg.en.t),'noite 1: Jorjão, Queijinho e Teia');
  await ev(()=>{__g.S.J.timer=999;__g.S.Q.timer=0;__g.S.T.timer=999});
  await step(10);
  ok(await ev(()=>__g.S.Q.state==='peek'),'Queijinho aparece na ventilação');
  ok(await ev(()=>document.getElementById('alVent').classList.contains('on')),'alerta de ventilação');
  await page.keyboard.press('Space');
  await step(10);
  ok(await ev(()=>__g.S.hiding&&__g.S.hideK>.5),'Espaço esconde embaixo da mesa');
  await step(260);
  ok((await G()).mode==='play','escondido, sobrevive à espiada: Q='+await ev(()=>__g.S.Q.state));
  ok(await ev(()=>['leave','away'].includes(__g.S.Q.state)),'Queijinho vai embora');
  await page.keyboard.press('Space');
  await step(20);
  ok(await ev(()=>!__g.S.hiding),'Espaço sai do esconderijo');

  /* ---- Queijinho: ignorar mata ---- */
  await ev(()=>{__g.S.Q.state='away';__g.S.Q.timer=0});
  await step(10);
  await ev(()=>{__g.ptr.x=0;__g.ptr.y=0});
  await step(160*20/10);  /* ~ 8s */
  const st1=await G();
  await step(160);
  const st2=await G();
  ok(st1.mode!=='play'||st2.mode!=='play','ficar à vista dá jumpscare do Queijinho: '+st1.mode+'/'+st2.mode);
  await step(60);
  ok(await ev(()=>/Queijinho/.test(document.getElementById('endText').textContent)),'texto de derrota do Queijinho');
  await page.click('#endBtns .btn');
  await step(5);await quiet();

  /* ---- Queijinho: lanterna 3 vezes ---- */
  await ev(()=>{__g.S.J.timer=999;__g.S.T.timer=999;__g.S.Q.state='away';__g.S.Q.timer=0});
  const aim=await ev(()=>{
    const g=__g,S=g.S;let best=null;
    S.lightOn=true;S.view='office';
    for(let px=-1;px<=1.001;px+=.02)for(let py=-1;py<=1.001;py+=.02){
      S.yaw=1.15*px;S.pitch=-py*.4;g.ptr.x=px;g.ptr.y=py;
      if(g.beamOnVent()){best=[px,py];break}
    }
    S.lightOn=false;
    return best;
  });
  ok(!!aim,'existe uma mira que acerta a grade da ventilação: '+JSON.stringify(aim));
  const useFlash=async(expectUses)=>{
    await ev(()=>{__g.S.Q.state==='away'&&(__g.S.Q.timer=0)});
    await step(10);
    const peek=await ev(()=>__g.S.Q.state);
    await ev(a=>{__g.ptr.x=a[0];__g.ptr.y=a[1]},aim);
    await step(30);
    await page.keyboard.press('KeyF');
    await step(30);
    const lit=await ev(()=>__g.S.lightOn);
    await step(60);
    return {peek,lit,uses:await ev(()=>__g.S.flashUses),q:await ev(()=>__g.S.Q.state)};
  };
  let r=await useFlash(1);
  ok(r.peek==='peek'&&r.lit,'1ª vez: ventilação e lanterna acesa');
  ok(r.uses===1,'1º uso da lanterna contado: '+r.uses);
  await page.keyboard.press('KeyF');
  await step(100);
  await ev(()=>{__g.S.Q.state='away';__g.S.Q.reachK=0;__g.S.Q.ventK=0;__g.S.Q.timer=0});
  r=await useFlash(2);
  ok(r.uses===2,'2º uso: '+r.uses);
  await page.keyboard.press('KeyF');
  await step(100);
  await ev(()=>{__g.S.Q.state='away';__g.S.Q.reachK=0;__g.S.Q.ventK=0;__g.S.Q.timer=0});
  r=await useFlash(3);
  ok(r.uses===3,'3º uso: '+r.uses);
  await step(70);
  ok(await ev(()=>__g.S.flashBroken),'3º uso quebra a lanterna');
  ok((await G()).mode==='play','jogador continua vivo após o ataque');
  ok(await ev(()=>document.getElementById('flashInfo').classList.contains('broken')),'HUD mostra lanterna quebrada');
  ok(await ev(()=>document.getElementById('btnLight').disabled),'botão da lanterna desativado');
  await step(60);
  ok(await ev(()=>__g.S.Q.state==='away'),'Queijinho fugiu da sala');
  await page.keyboard.press('KeyF');
  ok(await ev(()=>!__g.S.lightOn),'não dá para acender a lanterna quebrada');
  await ev(()=>__g.S.Q.timer=999);

  /* ---- câmeras e Teia (noite 2) ---- */
  await ev(()=>{__g.startNight(1)});await ev(()=>{__g.S.J.timer=9999;__g.S.Q.timer=9999;__g.S.T.timer=0});
  await step(10);
  ok(await ev(()=>__g.S.T.state==='tamper'),'Teia aparece em uma câmera');
  ok(await ev(()=>document.getElementById('alCam').classList.contains('on')),'alerta de câmeras acende');
  await page.keyboard.press('KeyC');
  await step(5);
  ok(await ev(()=>__g.S.view==='cam'&&!document.getElementById('monitor').hidden),'C abre o monitor');
  const tc=await ev(()=>__g.S.T.cam);
  /* procurar nas câmeras: aviso só aparece na câmera certa */
  const other=(tc+1)%4;
  await ev(i=>__g.selectCam(i),other);await step(3);
  ok(await ev(()=>document.getElementById('camWarn').hidden),'aviso não aparece na câmera errada');
  await ev(i=>__g.selectCam(i),tc);await step(3);
  ok(await ev(()=>!document.getElementById('camWarn').hidden),'aviso aparece na câmera certa');
  await page.screenshot({path:path.join(D,'osh-cam.png')});
  ok(await ev(()=>__g.S.shock.charge>=.999),'choque carregado');
  await page.keyboard.press('Enter');
  await step(5);
  ok(await ev(()=>__g.S.T.state==='zapped'||__g.S.T.state==='away'),'choque afugenta a Teia');
  ok(await ev(()=>__g.S.shock.charge<.5),'choque gasta a carga');
  await step(120);
  ok(await ev(()=>__g.S.shock.charge>=.999),'carga volta em ~4,5 s');
  /* choque no vazio */
  await ev(()=>__g.S.T.timer=999);
  await page.keyboard.press('Enter');
  ok(await ev(()=>__g.S.shock.charge<.5),'choque no vazio é gasto');
  await step(120);
  /* câmera quebra */
  await ev(()=>{__g.S.T.state='away';__g.S.T.timer=0;__g.S.Q.timer=9999;__g.S.J.timer=9999});
  await step(10);
  const tc2=await ev(()=>__g.S.T.cam);
  await page.keyboard.press('KeyC');
  await step(3);
  await ev(()=>__g.S.cfg.tBreak=3);
  await step(200,.1);
  ok(await ev(i=>__g.S.cams[i].broken,tc2),'Teia quebra a câmera se ninguém a espanta');
  await page.keyboard.press('KeyC');
  await step(3);
  await ev(i=>__g.selectCam(i),tc2);
  await step(3);
  ok(await ev(()=>!document.getElementById('camBroken').hidden),'tela de câmera quebrada');
  ok(await ev(i=>document.querySelectorAll('#camMap .btn')[i].classList.contains('bad'),tc2),'botão da câmera quebrada fica vermelho');
  await page.screenshot({path:path.join(D,'osh-broken.png')});
  await page.click('#btnReboot');
  await step(30);
  ok(await ev(i=>__g.S.cams[i].rebooting,tc2),'reiniciando');
  await step(160);
  ok(await ev(i=>!__g.S.cams[i].broken,tc2),'câmera volta depois de 7 s');
  await page.keyboard.press('KeyC');
  await step(3);
  ok(await ev(()=>__g.S.view==='office'&&document.getElementById('monitor').hidden),'C fecha o monitor');
  await ev(()=>__g.S.T.timer=999);

  /* ---- pausa ---- */
  const t0=(await G()).t;
  await page.keyboard.press('Escape');
  await step(40);
  ok(await ev(()=>!document.getElementById('ovPause').hidden),'Esc pausa');
  ok(Math.abs((await G()).t-t0)<.01,'tempo não passa pausado');
  await page.click('#btnResume');
  await step(20);
  ok((await G()).t>t0,'continuar retoma o tempo');

  /* ---- vitória ---- */
  await ev(()=>{__g.S.T.timer=999;__g.S.Q.timer=999;__g.S.J.timer=999;__g.S.t=__g.S.cfg.dur-.5});
  await step(30);
  ok((await G()).mode==='won','chegar às 6 da manhã vence');
  await ev(()=>__g.MINI.skip());await step(3);
  ok(await ev(()=>!document.getElementById('ovEnd').hidden&&/6 da manhã/.test(document.getElementById('endTitle').textContent)),'tela de vitória');
  ok(await ev(()=>__g.progress.unlocked>=2),'noite 2 liberada');
  ok(await ev(()=>JSON.parse(localStorage.getItem('madrugada-na-bolinha')||'{}').unlocked>=2),'progresso salvo');
  await page.screenshot({path:path.join(D,'osh-won.png')});
  await page.click('#endBtns .btn.go');
  await step(5);
  ok(await ev(()=>__g.S.night===2&&__g.S.mode==='play'),'próxima noite começa');
  ok(await ev(()=>document.getElementById('nightLbl').textContent==='Noite 3'),'rótulo da noite 3');

  /* ---- menu ---- */
  await ev(()=>{__g.S.mode='won';__g.S.t=__g.S.cfg.dur});
  await ev(()=>{__g.showTitle()});
  await step(5);
  ok(await ev(()=>__g.S.mode==='title'&&document.querySelectorAll('#nights .night:disabled').length===3),'menu: noites 4 a 6 ainda bloqueadas (a 6 sem bolos)');

  /* ---- noite inteira simulada sem ninguém jogar (não deve travar nem lançar erro) ---- */
  for(let n=0;n<6;n++){
    await ev(i=>__g.startNight(i),n);
    await ev(i=>{__g.progress.unlocked=6},n);await step(6000);
    ok(['play','jump','lost','won'].includes((await G()).mode),'simulação longa da noite '+(n+1)+' estável: '+(await G()).mode);
  }

  ok(errs.length===0,'sem erros de página: '+JSON.stringify(errs.slice(0,5)));
  console.log(fails?('\n'+fails+' FALHAS'):'\nTUDO CERTO');
  await browser.close();
  process.exit(fails?1:0);
})().catch(e=>{console.error('EXC',e);process.exit(2)});
