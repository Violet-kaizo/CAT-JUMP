/* testes do painel de ADM */
const {chromium}=require('playwright');
const path=require('path');
const D=__dirname;
let fails=0;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const A=(a,v)=>'#adm [data-a="'+a+'"]'+(v!==undefined?'[data-v="'+v+'"]':'');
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
  const tab=t=>page.click(A('tab',t));
  const isOpen=()=>ev(()=>__g.ADM.open&&!document.getElementById('adm').hidden);

  /* ---------- abrir e fechar ---------- */
  ok(await ev(()=>!document.getElementById('btnAdm').hidden),'título: botão ADM visível');
  await page.click('#btnAdm');
  ok(await isOpen(),'botão ADM abre o painel');
  const tabs=await ev(()=>[...document.querySelectorAll('#adm .adm-t button')].map(b=>b.textContent));
  ok(tabs.join(',')==='Noites,Inimigos,Chefão,Sustos,Gráficos,Sala','abas: '+tabs);
  for(const t of ['inimigos','chefao','sustos','sala','noites']){
    await tab(t);
    ok(await ev(t=>[...document.querySelectorAll('#adm .adm-b')].filter(p=>!p.hidden).map(p=>p.dataset.p).join()===t,t),'aba '+t+' mostra só o próprio painel');
  }
  await page.keyboard.press('Escape');
  ok(!(await isOpen()),'Esc fecha o painel');
  await page.keyboard.press('F2');ok(await isOpen(),'F2 abre');
  await page.keyboard.press('F2');ok(!(await isOpen()),'F2 fecha');
  await page.keyboard.press('Backquote');ok(await isOpen(),'tecla ` abre');
  await page.click(A('close'));ok(!(await isOpen()),'× fecha');

  /* ---------- noite bloqueada abre pelo painel ---------- */
  ok(await ev(()=>__g.progress.unlocked===1),'progresso começa com só a noite 1');
  await page.click('#btnAdm');
  await page.click(A('start',4));
  ok(await ev(()=>__g.S.mode==='play'&&__g.S.night===4&&__g.S.B.state==='intro'),'noite 5 abre mesmo bloqueada, chefão entra');
  ok(!(await isOpen()),'o painel fecha ao começar a noite');
  ok(await ev(()=>!document.getElementById('btnAdmHud').hidden&&document.getElementById('btnAdmHud').offsetParent!==null),'botão ADM aparece no HUD durante a noite');

  /* ---------- congelar ao abrir, parar relógio, velocidade ---------- */
  await ev(()=>{__g.S.B.timer=9999});
  await page.click('#btnAdmHud');
  ok(await isOpen(),'botão do HUD abre o painel');
  const t0=await ev(()=>__g.S.t);await step(40);
  ok(await ev(t=>Math.abs(__g.S.t-t)<1e-6,t0),'painel aberto congela o jogo');
  await page.click(A('tog','hold'));await step(20);
  ok(await ev(t=>__g.S.t>t+.9,t0),'sem "Congelar ao abrir" o tempo corre com o painel aberto');
  await page.click(A('tog','hold'));
  await page.click(A('close'));
  const t1=await ev(()=>__g.S.t);await step(20);const d1=await ev(t=>__g.S.t-t,t1);
  await ev(()=>__g.ADM.speed=4);const t2=await ev(()=>__g.S.t);await step(20);const d4=await ev(t=>__g.S.t-t,t2);
  ok(Math.abs(d4/d1-4)<.2,'velocidade ×4: '+d1.toFixed(2)+' → '+d4.toFixed(2));
  await ev(()=>__g.ADM.speed=1);
  await ev(()=>__g.ADM.fzTime=true);const t3=await ev(()=>__g.S.t);await step(20);
  ok(await ev(t=>__g.S.t===t,t3),'parar relógio');
  await ev(()=>__g.ADM.fzTime=false);
  await page.click('#btnAdmHud');await tab('noites');
  await page.click(A('time',3));
  ok(await ev(()=>Math.abs(__g.S.t-__g.S.cfg.dur/2)<1e-6),'botão 3 AM leva à metade da noite');
  await page.click(A('time','end'));
  ok(await ev(()=>Math.abs(__g.S.t-(__g.S.cfg.dur-4))<1e-6),'pular para 5:56');
  await page.click(A('close'));
  await ev(()=>{__g.S.B.state='off';__g.S.cfg.en.b=0});
  await step(100);
  ok(await ev(()=>__g.S.mode==='won'),'relógio chegando ao fim vence a noite (modo ' + await ev(()=>__g.S.mode) + ')');

  /* ---------- sandbox ---------- */
  await ev(()=>{__g.MINI.close();__g.showTitle()});
  await page.click('#btnAdm');
  await page.click(A('tog','sand'));
  await page.click(A('start',0));
  ok(await ev(()=>__g.S.night===0&&['j','t','q','e','r','l','b'].every(k=>!__g.S.cfg.en[k])&&__g.ADM.fzTime),'sandbox: noite 1 sem inimigos e relógio parado');
  ok(await ev(()=>__g.NIGHTS[0].en.q===1),'a configuração original da noite 1 não foi alterada');
  const ts=await ev(()=>__g.S.t);await step(80);
  ok(await ev(t=>__g.S.t===t&&!__g.S.E.active&&__g.S.Q.state==='away'&&__g.S.R.state==='away'&&__g.S.L.state==='away'&&__g.S.B.state==='off',ts),'sandbox: nada aparece sozinho');
  ok(await ev(()=>!__g.JORJAO.group.visible&&!__g.ELASTICO.group.visible&&!__g.BOLINHAO.group.visible&&!__g.LUME.group.visible),'sandbox: modelos escondidos');

  /* ---------- chamar cada inimigo ---------- */
  const call=async(k)=>{await page.click('#btnAdmHud');await tab('inimigos');await page.click(A('call',k));await page.click(A('close'))};
  const rst=async(k)=>{await page.click('#btnAdmHud');await tab('inimigos');await page.click(A('rst',k));await page.click(A('close'))};
  await ev(()=>__g.ADM.god=true);
  await call('j');await step(25);
  ok(await ev(()=>__g.S.door.state==='holding'&&__g.S.cfg.en.j===1),'chamar Jorjão: segura a porta');
  await rst('j');await step(3);
  ok(await ev(()=>__g.S.door.state==='idle'&&__g.S.J.node===0),'resetar Jorjão: solta a porta e volta ao início');
  await call('t');await step(30);
  ok(await ev(()=>__g.S.T.state!=='away'),'chamar Teia: '+await ev(()=>__g.S.T.state));
  await rst('t');await step(3);
  ok(await ev(()=>__g.S.T.state==='away'&&!__g.TEIA.group.visible),'resetar Teia');
  await call('q');await step(30);
  ok(await ev(()=>__g.S.Q.state!=='away'),'chamar Queijinho: '+await ev(()=>__g.S.Q.state));
  await rst('q');await step(3);
  ok(await ev(()=>__g.S.Q.state==='away'),'resetar Queijinho');
  await call('e');await step(10);
  ok(await ev(()=>__g.S.E.active),'chamar Elástico');
  await rst('e');await step(3);
  ok(await ev(()=>!__g.S.E.active&&__g.S.E.k===0),'resetar Elástico');
  await call('r');await step(30);
  ok(await ev(()=>__g.S.R.state!=='away'),'chamar Retalho: '+await ev(()=>__g.S.R.state));
  await rst('r');await step(3);
  ok(await ev(()=>__g.S.R.state==='away'),'resetar Retalho');
  await call('l');await step(10);
  ok(await ev(()=>__g.S.dark===1&&__g.S.L.state==='dark'),'chamar Lume: apagão');
  await rst('l');await step(3);
  ok(await ev(()=>__g.S.dark===0&&__g.S.L.state==='away'),'resetar Lume religa a luz');
  await call('b');await step(10);
  ok(await ev(()=>__g.S.B.state==='intro'&&!document.getElementById('bossBar').hidden),'chamar Bolinhão: barra de vida aparece');
  await rst('b');await step(3);
  ok(await ev(()=>__g.S.B.state==='off'&&document.getElementById('bossBar').hidden),'resetar Bolinhão: some e esconde a barra');
  ok(await ev(()=>__g.S.mode==='play'),'ainda em jogo depois de chamar todos');
  /* ligar e desligar */
  await page.click('#btnAdmHud');await tab('inimigos');
  ok(await ev(()=>__g.S.cfg.en.e===1),'chamar deixou o Elástico ligado');
  await page.click(A('on','e'));ok(await ev(()=>!__g.S.cfg.en.e)&&(await page.textContent(A('on','e')))==='Desligado','botão desliga o Elástico e mostra Desligado');
  await page.click(A('on','e'));ok(await ev(()=>__g.S.cfg.en.e===1)&&(await page.textContent(A('on','e')))==='Ligado','botão liga de novo e mostra Ligado');
  await page.click(A('allOn'));ok(await ev(()=>Object.values(__g.S.cfg.en).filter(Boolean).length===7),'ligar todos');
  await page.click(A('allOff'));ok(await ev(()=>Object.values(__g.S.cfg.en).filter(Boolean).length===0&&__g.S.B.state==='off'),'desligar todos');
  const st=await ev(()=>__g.ADMUI.refresh()||[...document.querySelectorAll('#adm [data-st]')].map(s=>s.textContent).join('|'));
  ok(/desligado/.test(st),'status por inimigo aparece: '+st);
  await page.click(A('close'));

  /* ---------- parar inimigos ---------- */
  await ev(()=>{__g.admEnable('q',true);__g.S.Q.timer=2;__g.ADM.fzEn=true});
  await step(60);
  ok(await ev(()=>__g.S.Q.state==='away'&&__g.S.Q.timer===2),'parar inimigos: timers não andam');
  await ev(()=>{__g.ADM.fzEn=false});await step(60);
  ok(await ev(()=>__g.S.Q.state!=='away'),'soltando, o Queijinho aparece');
  await ev(()=>{__g.admEnable('q',false)});

  /* ---------- sustos: prévia e imortal ---------- */
  await ev(()=>{__g.ADM.god=false});
  for(const [k,who] of [['jorjao','jorjao'],['queijo','queijo'],['elastico','elastico'],['retalho','retalho'],['lume','lume'],['bolinhao','bolinhao']]){
    await page.click('#btnAdmHud');await tab('sustos');
    await page.click(A('jump',k));
    ok(await ev(w=>__g.S.mode==='jump'&&__g.S.jump.who===w&&__g.S.jump.pre,who),'susto '+who+': toca como prévia');
    await step(120);
    ok(await ev(()=>__g.S.mode==='play'&&!__g.S.jump&&__g.S.shake===0&&__g.S.view==='office'),'susto '+who+': o jogo continua depois');
  }
  ok(await ev(()=>!__g.QUEIJO.group.visible&&!__g.BOLINHAO.group.visible&&!__g.LUME.group.visible&&!__g.RETALHO.group.visible&&!__g.ELASTICO.group.visible),'depois dos sustos os modelos voltam a ficar escondidos');
  /* susto que termina a noite */
  await page.click('#btnAdmHud');await tab('sustos');await page.click(A('tog','real'));
  await page.click(A('jump','queijo'));await step(120);
  ok(await ev(()=>__g.S.mode==='lost'),'com "termina a noite" aparece a derrota');
  await ev(()=>{__g.ADM.real=false});
  /* susto fora da noite abre sala vazia */
  await ev(()=>{__g.showTitle()});
  await page.click('#btnAdm');await tab('sustos');await page.click(A('jump','bolinhao'));
  ok(await ev(()=>__g.S.mode==='jump'&&__g.S.jump.who==='bolinhao'&&!Object.values(__g.S.cfg.en).some(Boolean)),'susto no título: abre sandbox e toca');
  await step(120);
  ok(await ev(()=>__g.S.mode==='play'),'e fica na sala vazia depois');
  /* imortal em jogo real */
  await ev(()=>{__g.startNight(0);__g.admEnable('e',true);__g.admEnable('r',true);__g.admEnable('l',true);__g.ADM.god=true;__g.S.J.timer=9999;__g.S.Q.timer=9999;__g.S.T.timer=9999;__g.S.E.timer=9999;__g.S.R.timer=9999;__g.S.L.timer=9999});
  await step(3);
  await ev(()=>{__g.S.lightOn=false;__g.rPlace(0);__g.S.R.state='office';__g.S.R.dead=.2;__g.S.R.hold=0});
  await step(15);
  ok(await ev(()=>__g.S.mode==='jump'),'imortal: o susto real do Retalho toca');
  await step(120);
  ok(await ev(()=>__g.S.mode==='play'&&__g.S.R.state==='away'),'imortal: sobrevive e a raposa vai embora');
  await ev(()=>{__g.ADM.god=false});
  await ev(()=>{__g.S.lightOn=false;__g.rPlace(0);__g.S.R.state='office';__g.S.R.dead=.2;__g.S.R.hold=0});
  await step(150);
  ok(await ev(()=>__g.S.mode==='lost'),'sem imortal o mesmo susto termina a noite');

  /* ---------- chefão ---------- */
  await ev(()=>{__g.showTitle();__g.ADM.sand=false});
  await page.click('#btnAdm');await tab('noites');await page.click(A('start',4));await step(3);
  await ev(()=>{__g.S.B.timer=9999});
  await page.click('#btnAdmHud');await tab('chefao');
  const bs=()=>ev(()=>({st:__g.S.B.state,hp:Math.round(__g.S.B.hp),ph:__g.S.B.phase,dark:__g.S.dark}));
  await page.click(A('boss','hit10'));ok((await bs()).hp===90,'−10: vida 90');
  await page.click(A('boss','p2'));ok((await bs()).ph===2,'fase 2');
  await page.click(A('boss','p3'));ok((await bs()).ph===3&&(await bs()).hp===25,'fase 3, vida 25');
  await page.click(A('boss','full'));ok((await bs()).hp===100&&(await bs()).ph===1,'vida cheia, fase 1');
  await page.click(A('boss','roar'));ok((await bs()).st==='roar','ataque: rugido');
  await page.click(A('boss','charge'));ok((await bs()).st==='charge','ataque: investida');
  await page.click(A('boss','dark'));ok((await bs()).st==='dark'&&(await bs()).dark===1,'ataque: apagão');
  await page.click(A('boss','lurk'));ok((await bs()).st==='lurk'&&(await bs()).dark===0,'voltar a rondar apaga o apagão');
  const rd=await page.textContent('#adm [data-rd="boss"]');ok(/vida 100 de 100/.test(rd),'status do chefão: '+rd);
  await page.click(A('boss','stop'));ok((await bs()).st==='off','tirar de campo');
  await page.click(A('boss','roar'));ok(/não está em campo/.test(await page.textContent('#admMsg')),'ataque sem chefão em campo avisa');
  await page.click(A('boss','start'));ok((await bs()).st==='intro','iniciar chefão');
  await ev(()=>{__g.S.B.timer=9999});
  await page.click(A('boss','kill'));ok((await bs()).st==='dead','matar');
  await page.click(A('close'));
  await step(120);
  ok(await ev(()=>__g.S.mode==='won'&&__g.progress.boss===1),'chefão morto leva à vitória');

  /* ---------- sala ---------- */
  await ev(()=>{__g.MINI.close();__g.showTitle()});
  await ev(()=>{__g.ADM.sand=true});await page.click('#btnAdm');await tab('noites');await page.click(A('start',0));await step(3);
  await ev(()=>{__g.S.flashBroken=true;__g.S.flashUses=3;__g.S.cams[0].broken=true;__g.S.shock.charge=0});
  await page.click('#btnAdmHud');await tab('sala');
  await page.click(A('fixFlash'));await page.click(A('fixCams'));await page.click(A('charge'));
  ok(await ev(()=>!__g.S.flashBroken&&__g.S.flashUses===0&&!__g.S.cams[0].broken&&__g.S.shock.charge===1),'consertar lanterna, câmeras e recarregar choque');
  await page.click(A('breakCam'));ok(await ev(()=>__g.S.cams[__g.S.camIdx].broken),'quebrar câmera atual');
  await page.click(A('dark'));ok(await ev(()=>__g.S.dark===1&&__g.S.admDark),'apagão de teste liga');
  for(let i=0;i<5;i++)await page.click(A('brk'));
  ok(await ev(()=>__g.S.dark===0&&!__g.S.admDark),'5 toques no disjuntor religam a luz');
  await page.click(A('dark'));await page.click(A('dark'));ok(await ev(()=>__g.S.dark===0),'apagão de teste liga e desliga pelo botão');
  await page.click(A('amb'));await page.click(A('flick'));
  await page.click('#adm details summary');
  const nsnd=await ev(()=>document.querySelectorAll('#admSnd .ab').length);ok(nsnd>=20,'lista de sons: '+nsnd);
  const btns=await page.$$('#admSnd .ab');for(const b of btns.slice(0,40))await b.click();
  ok(true,'tocou 40 sons sem erro de página');
  await page.click(A('tog','dbg'));
  const dbgTxt=await ev(()=>__g.ADMUI.dbgText());
  ok(/FPS/.test(dbgTxt)&&/Noite 1/.test(dbgTxt)&&/Jorjão/.test(dbgTxt)&&/tensão/.test(dbgTxt),'info na tela: '+dbgTxt.split('\n')[1]);
  ok(await ev(()=>!document.querySelector('.admdbg').hidden),'caixa de info visível');
  await page.click(A('tog','dbg'));
  await page.click(A('close'));

  /* ---------- teclas do painel não viram comandos do jogo ---------- */
  await ev(()=>{__g.S.lightOn=false;__g.ADM.hold=false});
  await page.click('#btnAdmHud');await tab('sala');
  await page.focus(A('tab','sala'));
  await page.keyboard.press('KeyF');
  ok(await ev(()=>!__g.S.lightOn),'tecla F com o foco no painel não liga a lanterna');
  await page.keyboard.press('Escape');
  await page.keyboard.press('KeyF');
  ok(await ev(()=>__g.S.lightOn),'com o painel fechado, F liga a lanterna');
  await ev(()=>{__g.S.lightOn=false;__g.ADM.hold=true});

  /* ---------- progresso e lore ---------- */
  await ev(()=>{__g.showTitle()});
  await page.click('#btnAdm');await tab('noites');await page.click(A('unlock'));
  ok(await ev(()=>__g.progress.unlocked===5&&[...document.querySelectorAll('.night')].every(b=>!b.disabled)),'liberar tudo: as 6 ficam ativas');
  await page.click(A('resetProg'));
  ok(await ev(()=>__g.progress.unlocked===1&&[...document.querySelectorAll('.night')].filter(b=>b.disabled).length===5),'resetar progresso: só a 1');
  await page.click(A('loreAll'));
  ok(await ev(()=>__g.LORE.found()===__g.LORE.total&&__g.LORE.total>0),'liberar arquivos: '+await ev(()=>__g.LORE.found()+'/'+__g.LORE.total));
  ok(/Arquivos \d+\/\d+/.test(await page.textContent('#btnLore')),'botão Arquivos atualiza o contador');
  await page.click(A('loreClear'));
  ok(await ev(()=>__g.LORE.found()===0),'apagar arquivos');
  await ev(()=>{__g.LORE.instant=false});
  await page.click(A('lore',0));
  ok(!(await isOpen())&&await ev(()=>!document.getElementById('ovLore').hidden&&__g.S.mode==='title'),'minigame de lore fecha o painel e abre o overlay');
  await ev(()=>{__g.LORE.closeAll()});
  ok(await ev(()=>document.getElementById('ovLore').hidden),'fecha o minigame');
  await page.click('#btnAdm');await tab('noites');await page.click(A('lore',-1));
  ok(!(await isOpen())&&await ev(()=>!document.getElementById('ovLore').hidden),'botão Arquivos abre o arquivo');
  await ev(()=>{__g.LORE.closeAll();__g.LORE.instant=true});
  /* de dentro de uma noite o minigame leva ao menu */
  await ev(()=>{__g.ADM.sand=true});await page.click('#btnAdm');await tab('noites');await page.click(A('start',0));await step(3);
  await page.click('#btnAdmHud');await tab('noites');await page.click(A('lore',1));
  ok(await ev(()=>__g.S.mode==='title'),'minigame pedido durante a noite encerra a noite e volta ao menu');

  /* ---------- fim ---------- */
  await ev(()=>{__g.showTitle()});await step(10);
  ok(errs.length===0,'zero erros de página'+(errs.length?': '+errs.slice(0,4).join(' | '):''));
  await browser.close();
  console.log(fails?('FALHAS: '+fails):'TUDO CERTO');
  process.exit(fails?1:0);
})().catch(e=>{console.error('ERRO',e);process.exit(2)});
