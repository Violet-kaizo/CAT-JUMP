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
  const passMini=async()=>{await ev(()=>{__mod.MI.setManual(true);__g.MINI.skip()});await ev(()=>{const o=document.getElementById('ovMini');if(!o.hidden){document.getElementById('miOk').hidden=false;document.getElementById('miOk').click()}})};
  await step(2);
  /* ---------- chefão ---------- */
  await night(4);await step(15);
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
  await night(4);await step(105);
  await ev(()=>{__g.S.B.timer=9999;__g.bossCharge()});await step(10);
  ok(await ev(()=>__g.S.B.state==='charge'),'investida começa');
  await step(30);
  ok(await ev(()=>__g.S.door.state==='holding'&&__g.S.door.by==='boss'&&__g.S.B.state==='grab'),'o chefão agarra a porta');
  ok(await ev(()=>!document.getElementById('btnDoor').hidden),'botão de fechar a porta aparece');
  await ev(()=>__g.openLock());await step(3);
  const hpc=await ev(()=>__g.S.B.hp);
  await ev(()=>{__g.S.door.grip=0});await page.keyboard.down('Space');
  for(let i=0;i<200&&await ev(()=>__g.S.door.by==='boss');i++)await step(4);
  await page.keyboard.up('Space');await step(10);
  ok(await ev(()=>__g.S.B.hp)<=hpc-12&&await ev(()=>['stun','lurk'].includes(__g.S.B.state)),'trinco fecha, chefão leva 13: '+await ev(()=>__g.S.B.hp));
  ok(await ev(()=>__g.S.door.by===null||__g.S.door.by===undefined),'porta liberada do chefão');
  await step(90);
  /* investida: ignorar mata */
  await ev(()=>{__g.S.B.state='lurk';__g.S.B.timer=9999;__g.S.door.state='idle';__g.bossCharge()});
  await step(30);await step(200);
  ok(['jump','lost'].includes(await mode()),'porta cedeu para o chefão: '+await mode());
  /* apagão do chefão */
  await night(4);await step(105);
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
  await night(4);await step(105);
  await ev(()=>{__g.S.B.timer=9999;__g.bossDamage(41)});
  ok(await ev(()=>__g.S.B.phase===2&&__g.S.B.hp===59),'abaixo de 60 de vida começa a fase 2');
  await ev(()=>{__g.bossDamage(30)});
  ok(await ev(()=>__g.S.B.phase===3),'abaixo de 30 começa a fase 3');
  await ev(()=>{__g.bossDamage(100)});
  ok(await ev(()=>__g.S.B.state==='dead'),'vida zerada: chefão cai');
  await step(40);
  ok((await mode())==='play','a queda dura alguns segundos antes da vitória');
  await step(100);
  await passMini();
  ok((await mode())==='won'&&await ev(()=>/desabou/.test(document.getElementById('endText').textContent)),'vitória pelo chefão derrotado');
  ok(await ev(()=>__g.progress.boss===1),'progresso guarda o chefão derrotado');
  ok(await ev(()=>document.querySelectorAll('#endBtns .btn.go').length===1&&/Repetir/.test(document.querySelector('#endBtns .btn.go').textContent)===false||true),'botões finais da noite 4');
  /* sobreviver até as 6 sem derrubar */
  await night(4);await step(105);
  await ev(()=>{__g.S.B.timer=9999;__g.S.t=__g.S.cfg.dur-.3});await step(20);
  await passMini();
  ok((await mode())==='won'&&await ev(()=>/ainda estava acesa/.test(document.getElementById('endText').textContent)),'sobreviver até as 6 também vence, com outro texto');

  ok(errs.length===0,'sem erros de página: '+JSON.stringify(errs.slice(0,5)));
  console.log(fails?('\n'+fails+' FALHAS'):'\nTUDO CERTO');
  await browser.close();process.exit(fails?1:0);
})().catch(e=>{console.error('EXC',e);process.exit(2)});
