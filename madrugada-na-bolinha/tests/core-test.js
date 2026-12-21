/* teste do núcleo v7: cenários, árbitro de ataques, bolos, fluxo de fim de noite. Uso: node core-test.js [arquivo.html] */
const {chromium}=require('playwright');
const path=require('path');
const D=__dirname;
const FILE=process.argv[2]||'test.html';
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
  await page.goto('file://'+path.join(D,FILE));
  await page.waitForFunction(()=>!!window.__g);
  const step=(n,dt)=>page.evaluate(([n,dt])=>__step(n,dt),[n,dt||.05]);
  const ev=(f,a)=>page.evaluate(f,a);
  await step(10);
  ok(await ev(()=>__g.NIGHTS.length===6),'6 noites configuradas');
  ok(await ev(()=>document.querySelectorAll('#nights .night').length===6),'6 botões de noite');
  ok(await ev(()=>document.getElementById('stage').dataset.set==='office'),'stage começa em office');
  /* saves: só a noite 1 */
  ok(await ev(()=>!__g.canPlayNight(1)&&__g.canPlayNight(0)),'só noite 1 liberada');
  /* iniciar noite 1 */
  await page.click('#btnStart');await step(5);
  ok(await ev(()=>__g.S.mode==='play'&&__g.S.set==='office'),'noite 1 começa no office');
  ok(await ev(()=>__g.ATK.units.J&&__g.ATK.units.Q&&__g.ATK.units.T)!==null,'ameaças da sala registradas');
  /* árbitro: dois inimigos "due" no mesmo quadro -> só um dispara */
  await ev(()=>{const S=__g.S;S.cfg.en.j=1;S.cfg.en.q=1;S.cfg.en.t=1;S.J.node=4;S.J.timer=.001;S.Q.timer=.001;S.T.timer=.001;S.T.state='away';S.Q.state='away'});
  await step(2,.05);
  const st1=await ev(()=>({j:__g.S.door.state,q:__g.S.Q.state,t:__g.S.T.state}));
  const fired=[st1.j==='holding',st1.q!=='away',st1.t==='tamper'].filter(Boolean).length;
  ok(fired===1,'só uma ameaça disparou no mesmo quadro: '+JSON.stringify(st1));
  /* enquanto uma ataca, as outras são adiadas */
  await step(40,.05);
  const st2=await ev(()=>({j:__g.S.door.state,q:__g.S.Q.state,t:__g.S.T.state,m:__g.S.mode}));
  const busy=[st2.j==='holding',st2.q!=='away',st2.t==='tamper'].filter(Boolean).length;
  ok(busy<=1||st2.m!=='play','nunca duas ameaças ao mesmo tempo: '+JSON.stringify(st2));
  /* cenário falso: cena própria, HUD, view, update, exit */
  await ev(()=>{
    const THREE=window.THREE;
    const sc=new THREE.Scene();window.__fakeSc=sc;
    window.__log=[];
    __g.regSet('fake',{scene:sc,enter(){window.__log.push('enter');__g.adopt(sc,__g.ELASTICO)},exit(){window.__log.push('exit')},
      update(dt){window.__log.push('u');__g.S.t+=dt},view(dt){window.__log.push('v');__g.camera.position.set(100,1.6,100)},
      key(e,k){if(k==='KeyZ'){window.__log.push('key');return true}return false}});
    __g.NIGHTS[2].set='fake';
  });
  await ev(()=>__g.startNight(2));await step(5);
  ok(await ev(()=>__g.S.set==='fake'&&document.getElementById('stage').dataset.set==='fake'),'entrou no cenário fake');
  ok(await ev(()=>__g.renderScene()===window.__fakeSc),'renderScene usa a cena do cenário');
  ok(await ev(()=>window.__log.includes('enter')&&window.__log.includes('u')&&window.__log.includes('v')),'enter/update/view chamados');
  ok(await ev(()=>getComputedStyle(document.getElementById('btnLight')).display==='none'),'botão da lanterna some fora do office');
  await page.keyboard.press('KeyZ');
  ok(await ev(()=>window.__log.includes('key')),'tecla roteada para o cenário');
  ok(await ev(()=>__g.ELASTICO.group.parent===window.__fakeSc),'modelo adotado pela cena do cenário');
  /* susto dentro do cenário: devolve o modelo e renderiza a cena principal */
  await ev(()=>__g.jumpscare('elastico'));await step(3);
  ok(await ev(()=>__g.S.mode==='jump'&&__g.renderScene()===__g.scene&&__g.ELASTICO.group.parent===__g.scene),'susto usa a cena principal e reclama o modelo');
  await step(60);
  ok(await ev(()=>__g.S.mode==='lost'),'susto termina em derrota');
  await ev(()=>{__g.showTitle()});await step(3);
  ok(await ev(()=>__g.S.set==='office'&&window.__log.includes('exit')),'voltar ao menu sai do cenário');
  await ev(()=>{__g.NIGHTS[2].set='service'});
  /* bolos e noite 6 */
  await ev(()=>{__g.progress.unlocked=5;__g.progress.beat5=0;__g.progress.cakes=[0,0,0,0,0]});
  ok(await ev(()=>!__g.canPlayNight(5)),'noite 6 bloqueada sem bolos');
  await ev(()=>{[0,1,2,3,4].forEach(i=>__g.giveCake(i))});
  ok(await ev(()=>__g.cakeCount()===5&&!__g.canPlayNight(5)),'5 bolos mas sem vencer o chefão: ainda bloqueada');
  await ev(()=>{__g.progress.beat5=1});
  ok(await ev(()=>__g.canPlayNight(5)),'5 bolos + chefão vencido: noite 6 liberada');
  /* fluxo de fim de noite com MINI */
  await ev(()=>{window.__mini=[];const M=__g.MINI;M._p=M.play;M._e=M.ending;M.play=(n,cb)=>{window.__mini.push('play'+n);cb()};M.ending=(k,cb)=>{window.__mini.push('end:'+k);cb()}});
  await ev(()=>{__g.startNight(0)});await step(3);
  await ev(()=>{__g.win()});await step(3);
  ok(await ev(()=>window.__mini.join()==='play0'&&!document.getElementById('ovEnd').hidden),'vitória na noite 1 roda MINI.play(0) e mostra fim');
  await ev(()=>{window.__mini=[];__g.startNight(4)});await step(3);
  await ev(()=>{__g.win()});await step(3);
  ok(await ev(()=>window.__mini.join()==='play4,end:unlock'),'chefão com 5 bolos: end:unlock '+await ev(()=>window.__mini.join()));
  ok(await ev(()=>[...document.querySelectorAll('#endBtns button')].some(b=>/Próxima/.test(b.textContent))),'botão Próxima noite leva à noite 6');
  await ev(()=>{__g.progress.cakes=[1,1,0,0,0];window.__mini=[];__g.startNight(4)});await step(3);
  await ev(()=>{__g.win()});await step(3);
  ok(await ev(()=>window.__mini.join()==='play4,end:normal'),'chefão sem os bolos: end:normal');
  ok(await ev(()=>![...document.querySelectorAll('#endBtns button')].some(b=>/Próxima/.test(b.textContent))),'sem Próxima noite sem os bolos');
  /* menu com 6 noites e info dos bolos */
  await ev(()=>{__g.showTitle()});await step(3);
  ok(await ev(()=>/Bolos/.test(document.getElementById('cakeInfo').textContent)),'menu mostra bolos');
  await page.screenshot({path:path.join(D,'shot-core-title.png')});
  ok(errs.length===0,'sem erros de página '+errs.slice(0,4).join(' | '));
  console.log(fails?('FALHAS: '+fails):'TUDO CERTO');
  await browser.close();
  process.exit(fails?1:0);
})();
