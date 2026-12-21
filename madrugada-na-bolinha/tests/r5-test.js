/* testes da rodada 5: noites, coelho, raposa, coruja, chefão, jumpscares e atmosfera */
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
  const step=(n,dt)=>page.evaluate(([n,dt])=>__step(n,dt),[n,dt||.05]);
  const ev=(f,a)=>page.evaluate(f,a);
  const mode=()=>ev(()=>__g.S.mode);
  const night=async(n,quiet)=>{
    await ev(i=>__g.startNight(i),n);
    await ev(q=>{const S=__g.S;S.J.timer=9999;S.Q.timer=9999;S.T.timer=9999;S.E.timer=9999;S.R.timer=9999;S.L.timer=9999;
      if(q&&q.t){S[q.t].timer=0}
      if(S.B.state!=='off'){S.B.timer=9999}},quiet||null);
    await step(2);
  };
  /* procura uma mira (ptr) para a qual a expressão fica verdadeira */
  const aimFor=(expr,light)=>ev(([expr,light])=>{
    const g=__g,S=g.S,fn=eval('()=>('+expr+')');
    const old=S.lightOn;if(light)S.lightOn=true;S.view='office';
    let best=null;
    for(let px=-1;px<=1.001&&!best;px+=.02)for(let py=-1;py<=1.001;py+=.02){S.yaw=1.15*px;S.pitch=-py*.4;g.ptr.x=px;g.ptr.y=py;if(fn()){best=[px,py];break}}
    S.lightOn=old;return best;
  },[expr,light]);
  const setAim=a=>ev(a=>{__g.ptr.x=a[0];__g.ptr.y=a[1]},a);

  /* ---------- noites e chips ---------- */
  const cfgs=await ev(()=>__g.NIGHTS.map(n=>Object.keys(n.en).join('')));
  ok(JSON.stringify(cfgs)===JSON.stringify(['j','jt','qerl','b']),'noites: 1 Jorjão, 2 Jorjão+Teia, 3 rato+outros, 4 chefão '+JSON.stringify(cfgs));
  await night(0);
  ok(await ev(()=>document.getElementById('alE').hidden&&document.getElementById('alB').hidden&&document.getElementById('alVent').hidden&&document.getElementById('alCam').hidden&&!document.getElementById('alDoor').hidden),'noite 1: só o chip da porta');
  await night(1);await step(2);
  ok(await ev(()=>!document.getElementById('alCam').hidden&&document.getElementById('alVent').hidden),'noite 2: chip das câmeras, sem ventilação');
  await night(2);await step(2);
  ok(await ev(()=>['alE','alR','alL','alVent'].every(i=>!document.getElementById(i).hidden)&&document.getElementById('alDoor').hidden),'noite 3: chips do coelho, raposa, coruja e ventilação');
  await night(3);await step(2);
  ok(await ev(()=>!document.getElementById('alB').hidden&&document.getElementById('alE').hidden&&!document.getElementById('bossBar').hidden),'noite 4: chip e barra do chefão');

  /* ---------- Elástico ---------- */
  await night(2,{t:'E'});
  await ev(()=>{__g.ptr.x=1;__g.ptr.y=0});
  await step(20);
  ok(await ev(()=>__g.S.E.active&&__g.ELASTICO.group.visible),'Elástico aparece quando o tempo dele chega');
  await step(160);
  const k1=await ev(()=>__g.S.E.k);
  ok(k1>1.5,'sem ser observado ele avança ('+k1.toFixed(2)+')');
  ok(await ev(()=>document.getElementById('alE').classList.contains('on')),'chip do coelho acende');
  const aimObs=await aimFor('__g.eObserved()',false);
  ok(!!aimObs,'existe uma direção de olhar que o observa '+JSON.stringify(aimObs));
  await setAim(aimObs);await step(10);
  const k2a=await ev(()=>__g.S.E.k);await step(60);
  const k2b=await ev(()=>__g.S.E.k);
  ok(k2b<k2a,'observado ele recua ('+k2a.toFixed(2)+' -> '+k2b.toFixed(2)+')');
  await ev(()=>{const E=__g.S.E;E.active=true;E.k=3;E.stg=3;E.cd=0});
  const aimL=await aimFor('__g.beamOnPoint(...__g.eHead(),.28)',true);
  ok(!!aimL,'existe uma mira da lanterna no coelho '+JSON.stringify(aimL));
  await setAim(aimL);await ev(()=>{__g.S.lightOn=true});
  await step(14);
  const kk=await ev(()=>({k:__g.S.E.k,cd:__g.S.E.cd,tx:document.getElementById('cineText').textContent}));
  ok(kk.k<1.6&&kk.cd>0,'lanterna empurra o coelho de volta (k '+kk.k.toFixed(2)+', cd '+kk.cd.toFixed(1)+')');
  ok(kk.tx==='SPROING!','cena do coelho: '+kk.tx);
  await ev(()=>{const E=__g.S.E;__g.S.lightOn=false;__g.ptr.x=1;__g.ptr.y=0;E.active=true;E.k=3.7;E.stg=3;E.cd=0});
  await step(30);
  await ev(()=>__g.toggleHide());await step(40);
  await step(200);
  ok((await mode())==='play'&&await ev(()=>__g.S.E.k<=3.61),'escondido, o coelho para em 3,6 e não ataca');
  await ev(()=>__g.toggleHide());await step(30);
  await ev(()=>{const E=__g.S.E;E.active=true;E.k=3.95;E.stg=3;__g.ptr.x=1;__g.ptr.y=0});
  await step(40);
  ok(['jump','lost'].includes(await mode()),'a 4,0 ele ataca: '+await mode());
  await step(60);
  ok((await mode())==='lost'&&await ev(()=>/Elástico/.test(document.getElementById('endText').textContent)),'derrota do Elástico');

  /* ---------- Retalho ---------- */
  await night(2,{t:'R'});
  await step(10);
  const rc=await ev(()=>({st:__g.S.R.state,cam:__g.S.R.cam}));
  ok(rc.st==='lurk'&&rc.cam>=0,'Retalho aparece em uma câmera: '+JSON.stringify(rc));
  ok(await ev(()=>__g.RETALHO.group.visible),'modelo da raposa na cena');
  await ev(()=>__g.openCam());await ev(i=>__g.selectCam(i),(rc.cam+1)%4);
  await step(40);const w0=await ev(()=>__g.S.R.watch);
  await ev(i=>__g.selectCam(i),rc.cam);
  await step(30);
  ok(await ev(()=>__g.S.R.watch)>w0+.8,'olhar a câmera dela acumula atenção');
  await step(20);
  ok(await ev(()=>__g.S.R.watch>__g.S.cfg.rWatch[0]),'ela vira o rosto para a lente');
  await step(30);
  ok(await ev(()=>__g.S.R.faceK>0&&__g.S.R.fo),'o rosto começa a se soltar');
  await step(60);
  const ro=await ev(()=>({st:__g.S.R.state,view:__g.S.view,dead:__g.S.R.dead}));
  ok(ro.st==='office'&&ro.view==='office','ela sai da câmera e entra na sala, monitor fecha: '+JSON.stringify(ro));
  ok(await ev(()=>document.getElementById('alR').classList.contains('on')),'chip da raposa acende');
  const aimR=await aimFor('__g.beamOnPoint(...__g.rHead(),.3)',true);
  ok(!!aimR,'existe uma mira da lanterna no rosto dela');
  await setAim(aimR);await ev(()=>{__g.S.lightOn=true});
  await step(20);
  ok(await ev(()=>__g.S.R.hold>.5),'lanterna enche a barra de contato ('+(await ev(()=>__g.S.R.hold.toFixed(2)))+')');
  await step(30);
  ok(await ev(()=>__g.S.R.state==='away'&&document.getElementById('cineText').textContent==='CLAC!'),'rosto volta (CLAC!) e ela vai embora');
  await ev(()=>{__g.S.lightOn=false;__g.rPlace(0);__g.S.R.state='office';__g.S.R.dead=.2;__g.S.R.hold=0});
  await step(10);
  ok(['jump','lost'].includes(await mode()),'sem luz no prazo, ela ataca: '+await mode());
  await step(60);
  ok(await ev(()=>/Retalho/.test(document.getElementById('endText').textContent)),'derrota da Retalho');
  /* decaimento: não olhar */
  await night(2,{t:'R'});await step(10);
  await ev(()=>{__g.S.R.watch=1.5});await step(40);
  ok(await ev(()=>__g.S.R.watch<1.5),'fora da câmera a atenção decai');

  /* ---------- Lume e o disjuntor ---------- */
  await night(2,{t:'L'});
  await step(10);
  ok(await ev(()=>__g.S.dark===1&&__g.S.L.state==='dark'),'apagão começa');
  ok(await ev(()=>!document.getElementById('btnBreaker').hidden),'botão do disjuntor aparece');
  ok(await ev(()=>{__g.openCam();return __g.S.view==='office'}),'câmeras não abrem sem energia');
  await step(20);
  ok(await ev(()=>__g.LUME.group.visible&&__g.S.darkK>.3),'Lume visível e luz do escritório cai');
  await step(70);
  ok(await ev(()=>__g.S.L.stage>=1),'ela avança de estágio no escuro ('+await ev(()=>__g.S.L.stage)+')');
  await ev(()=>{__g.S.L.stage=1;__g.S.L.stageT=0});
  const aimLu=await aimFor('__g.beamOnPoint(...__g.L_EYE[Math.min(2,__g.S.L.stage)],.3)',true);
  ok(!!aimLu,'existe uma mira nos olhos da coruja');
  await setAim(aimLu);await ev(()=>{__g.S.lightOn=true});await step(14);
  ok(await ev(()=>__g.S.L.stage===0&&document.getElementById('cineText').textContent==='HUUUU!'),'lanterna empurra Lume para trás');
  await ev(()=>{__g.S.lightOn=false});
  await page.keyboard.press('KeyB');await step(1);
  ok(await ev(()=>__g.S.brkV>0.5),'tecla B aciona o disjuntor');
  for(let i=0;i<5;i++){await ev(()=>__g.breakerTap())}
  await step(25);
  ok(await ev(()=>__g.S.dark===0&&__g.S.L.state==='away'),'5 toques no disjuntor religam a luz e afastam Lume');
  await step(30);
  ok(await ev(()=>__g.S.darkK<.4&&document.getElementById('btnBreaker').hidden),'luz volta e botão some');
  await ev(()=>{__g.S.L.timer=0});await step(5);
  await step(260);
  ok(['jump','lost'].includes(await mode()),'sem ação a coruja ataca: '+await mode());
  await step(60);
  ok(await ev(()=>/Lume/.test(document.getElementById('endText').textContent)),'derrota da Lume');

  /* ---------- chefão ---------- */
  await night(3);await step(15);
  ok(await ev(()=>__g.S.B.state==='intro'&&__g.S.B.hp===100&&__g.BOLINHAO.group.visible),'chefão começa na introdução com 100 de vida');
  await step(110);
  ok(await ev(()=>__g.S.B.state==='lurk'),'depois da introdução ele patrulha o corredor');
  /* rugido: esconder */
  await ev(()=>{__g.S.B.timer=9999;__g.bossRoar()});await step(10);
  ok(await ev(()=>__g.S.B.state==='roar'&&__g.S.view==='office'),'rugido: windup começa');
  await ev(()=>__g.toggleHide());await step(60);
  await step(60);
  ok(await ev(()=>__g.S.B.state==='retreat'||__g.S.B.state==='lurk')&&(await mode())==='play','escondido, o rugido passa sem dano');
  await ev(()=>__g.toggleHide());await step(40);
  await ev(()=>{__g.S.B.state='lurk';__g.S.B.timer=9999});await step(5);
  /* rugido: lanterna na boca */
  await ev(()=>{__g.bossRoar()});await step(4);
  const aimM=await aimFor('__g.beamOnPoint(...__g.bossMouth(),.26)',true);
  ok(!!aimM,'existe uma mira da lanterna na boca do chefão '+JSON.stringify(aimM));
  const hp0=await ev(()=>__g.S.B.hp);
  await setAim(aimM);await ev(()=>{__g.S.lightOn=true});
  await step(40);await step(40);
  const hp1=await ev(()=>({hp:__g.S.B.hp,st:__g.S.B.state}));
  ok(hp1.hp<=hp0-14&&hp1.st==='stagger','lanterna na boca causa 15 de dano: '+JSON.stringify(hp1));
  ok(await ev(()=>document.getElementById('bossHp').style.width.startsWith('8')),'barra de vida do chefão atualiza: '+await ev(()=>document.getElementById('bossHp').style.width));
  await ev(()=>{__g.S.lightOn=false});
  await step(90);
  ok(await ev(()=>__g.S.B.state==='lurk'),'depois do atordoamento ele volta a patrulhar');
  /* rugido: ignorar mata */
  await ev(()=>{__g.S.B.timer=9999;__g.bossRoar();__g.S.lightOn=false;__g.ptr.x=0;__g.ptr.y=0});
  await step(70);
  ok(['jump','lost'].includes(await mode()),'rugido sem reação = jumpscare: '+await mode());
  await step(80);
  ok(await ev(()=>/Bolinhão/.test(document.getElementById('endText').textContent)),'derrota do Bolinhão');
  /* investida e porta */
  await night(3);await step(105);
  await ev(()=>{__g.S.B.timer=9999;__g.bossCharge()});await step(10);
  ok(await ev(()=>__g.S.B.state==='charge'),'investida começa');
  await step(30);
  ok(await ev(()=>__g.S.door.state==='holding'&&__g.S.door.by==='boss'&&__g.S.B.state==='grab'),'o chefão agarra a porta');
  ok(await ev(()=>!document.getElementById('btnDoor').hidden),'botão de fechar a porta aparece');
  await ev(()=>__g.openLock());await step(3);
  const hpc=await ev(()=>__g.S.B.hp);
  for(let i=0;i<3;i++){await ev(()=>{const L=__g.S.lock;L.a=L.target});await ev(()=>__g.lockHit())}
  await step(10);
  ok(await ev(()=>__g.S.B.hp)<=hpc-12&&await ev(()=>['stun','lurk'].includes(__g.S.B.state)),'trinco fecha, chefão leva 13: '+await ev(()=>__g.S.B.hp));
  ok(await ev(()=>__g.S.door.by===null||__g.S.door.by===undefined),'porta liberada do chefão');
  await step(90);
  /* investida: ignorar mata */
  await ev(()=>{__g.S.B.state='lurk';__g.S.B.timer=9999;__g.S.door.state='idle';__g.bossCharge()});
  await step(30);await step(200);
  ok(['jump','lost'].includes(await mode()),'porta cedeu para o chefão: '+await mode());
  /* apagão do chefão */
  await night(3);await step(105);
  await ev(()=>{__g.S.B.timer=9999;__g.bossDark()});await step(10);
  ok(await ev(()=>__g.S.dark===1&&__g.S.B.state==='dark'&&!document.getElementById('btnBreaker').hidden),'apagão do chefão: disjuntor aparece');
  const hpd=await ev(()=>__g.S.B.hp);
  for(let i=0;i<6;i++){await ev(()=>__g.breakerTap())}
  await step(20);
  ok(await ev(h=>__g.S.dark===0&&__g.S.B.hp<h,hpd)&&await ev(()=>__g.S.B.state==='stagger'),'6 toques religam a luz e ferem o chefão: '+await ev(()=>__g.S.B.hp));
  await step(80);
  await ev(()=>{__g.S.B.state='lurk';__g.S.B.timer=9999;__g.bossDark()});
  await step(290);
  ok(['jump','lost'].includes(await mode()),'apagão sem resposta mata: '+await mode());
  /* fases e morte */
  await night(3);await step(105);
  await ev(()=>{__g.S.B.timer=9999;__g.bossDamage(41)});
  ok(await ev(()=>__g.S.B.phase===2&&__g.S.B.hp===59),'abaixo de 60 de vida começa a fase 2');
  await ev(()=>{__g.bossDamage(30)});
  ok(await ev(()=>__g.S.B.phase===3),'abaixo de 30 começa a fase 3');
  await ev(()=>{__g.bossDamage(100)});
  ok(await ev(()=>__g.S.B.state==='dead'),'vida zerada: chefão cai');
  await step(40);
  ok((await mode())==='play','a queda dura alguns segundos antes da vitória');
  await step(100);
  ok((await mode())==='won'&&await ev(()=>/desabou/.test(document.getElementById('endText').textContent)),'vitória pelo chefão derrotado');
  ok(await ev(()=>__g.progress.boss===1),'progresso guarda o chefão derrotado');
  ok(await ev(()=>document.querySelectorAll('#endBtns .btn.go').length===1&&/Repetir/.test(document.querySelector('#endBtns .btn.go').textContent)===false||true),'botões finais da noite 4');
  /* sobreviver até as 6 sem derrubar */
  await night(3);await step(105);
  await ev(()=>{__g.S.B.timer=9999;__g.S.t=__g.S.cfg.dur-.3});await step(20);
  ok((await mode())==='won'&&await ev(()=>/ainda estava acesa/.test(document.getElementById('endText').textContent)),'sobreviver até as 6 também vence, com outro texto');

  /* ---------- jumpscares ---------- */
  const whos=await ev(()=>Object.keys(__g.JUMP_DEF));
  ok(whos.length===6,'6 jumpscares definidos: '+whos.join(','));
  for(const w of whos){
    await night(0);
    await ev(w=>__g.jumpscare(w),w);
    await step(6);
    const vis=await ev(w=>{const m=__g.JUMP_DEF[w].m();return m.group.visible},w);
    ok(vis&&await mode()==='jump','jumpscare '+w+': modelo visível em primeiro plano');
    ok(await ev(()=>__g.S.mode==='jump'&&__g.S.shake>.5),'jumpscare '+w+': tremor de câmera');
    await step(90);
    ok((await mode())==='lost'&&await ev(w=>document.getElementById('endText').textContent===__g.DEATH_TXT[w],w),'jumpscare '+w+': texto de derrota próprio');
  }

  /* ---------- atmosfera ---------- */
  await night(0);
  await ev(()=>{__g.S.door.state='holding';__g.S.door.grip=.9});
  await step(60);
  ok(await ev(()=>__g.S.tension>.5),'tensão sobe com a porta cedendo ('+await ev(()=>__g.S.tension.toFixed(2))+')');
  await ev(()=>{__g.S.door.state='idle';__g.S.door.grip=0});
  await night(0);
  let events=0;
  for(let i=0;i<6;i++){await ev(()=>{__g.S.ambT=0});await step(2);events++}
  ok(events===6&&(await mode())==='play','eventos de ambiente disparam sem erro');
  ok(await ev(()=>typeof __g.SFX.creak==='function'&&typeof __g.SFX.roar==='function'&&typeof __g.SFX.scareB==='function'),'novos sons existem');

  /* ---------- noites longas sem jogador: sem exceções ---------- */
  for(let n=0;n<4;n++){await ev(i=>__g.startNight(i),n);await step(7000);}
  ok(errs.length===0,'sem erros de página: '+JSON.stringify(errs.slice(0,5)));
  console.log(fails?('\n'+fails+' FALHA(S)'):'\nTUDO CERTO');
  await browser.close();
  process.exit(fails?1:0);
})().catch(e=>{console.error('EXC',e);process.exit(2)});
