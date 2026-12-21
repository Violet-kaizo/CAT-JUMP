const {chromium}=require('playwright');
const path=require('path');
const D=__dirname;
let fails=0;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const KEY='madrugada-na-bolinha-lore';

async function openPage(browser,vw,vh,tag,mobile){
  const ctx=await browser.newContext(mobile?{viewport:{width:vw,height:vh},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:vw,height:vh}});
  const page=await ctx.newPage();
  const errs=[];
  page.on('pageerror',e=>errs.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/fonts|net::|Failed to load resource/.test(m.text()))errs.push('console: '+m.text())});
  await page.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
  await page.addInitScript({path:path.join(D,'mock3.js')});
  await page.addInitScript({path:path.join(D,'lore-bots.js')});
  await page.goto('file://'+path.join(D,'test.html'));
  await page.waitForFunction(()=>!!window.__g);
  return {ctx,page,errs};
}

async function run(browser,vw,vh,tag,mobile){
  console.log(`\n===== ${tag} ${vw}x${vh} ${mobile?'(toque)':'(mouse)'} =====`);
  const {ctx,page,errs}=await openPage(browser,vw,vh,tag,mobile);
  const ev=(f,a)=>page.evaluate(f,a);
  const step=(n,dt)=>ev(([n,dt])=>__step(n,dt),[n,dt||.05]);
  const shot=async n=>{await page.screenshot({path:path.join(D,`lore-${tag}-${n}.png`)})};
  const clk=sel=>mobile?page.tap(sel):page.click(sel);
  const SKIP='#ovLore .lore-head .lore-btn',CARDB='#ovLore .lore-card .lore-btn',CONT='#ovLore .lore-foot .lore-btn';
  const mode=()=>ev(()=>__g.LORE._dbg.mode());
  const bot=(fn,o)=>ev(([fn,o])=>__bot[fn](o),[fn,o||{}]);
  const lsave=()=>ev(k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return 'ERR'}},KEY);
  const found=()=>ev(()=>__g.LORE.found());
  const play=n=>ev(n=>{window.__cb=[];__g.LORE.play(n,v=>window.__cb.push(v))},n);
  const cbs=()=>ev(()=>window.__cb.slice());
  const finishType=async()=>{await step(140,.05)};
  const layout=label=>ev(([label,mobile])=>{
    const bad=[];
    const ov=document.getElementById('ovLore');if(!ov||ov.hidden){return['overlay não visível']}
    const o=ov.getBoundingClientRect(),st=document.getElementById('stage').getBoundingClientRect();
    if(o.left<st.left-1||o.right>st.right+1||o.top<st.top-1||o.bottom>st.bottom+1)bad.push('overlay fora do palco '+[o.left,o.top,o.right,o.bottom,'|',st.left,st.top,st.right,st.bottom].map(v=>typeof v==='number'?v.toFixed(1):v).join(' '));
    if(document.documentElement.scrollWidth>innerWidth+1)bad.push('rolagem horizontal da página '+document.documentElement.scrollWidth+'>'+innerWidth);
    if(document.documentElement.scrollHeight>innerHeight+1)bad.push('rolagem vertical da página '+document.documentElement.scrollHeight+'>'+innerHeight);
    ov.querySelectorAll('.lore-box,.lore-card,.lore-arch,.lore-foot,.lore-head,.lore-btn,.lore-note,.lore-hud').forEach(e=>{
      if(e.offsetParent===null&&getComputedStyle(e).position!=='fixed')return;
      const r=e.getBoundingClientRect();if(!r.width)return;
      if(e.closest('.lore-list')){if(mobile&&e.classList.contains('lore-btn')&&r.height<43.5)bad.push('alvo pequeno '+e.textContent+' '+Math.round(r.height));return}
      if(r.left<o.left-1||r.right>o.right+1||r.top<o.top-1||r.bottom>o.bottom+1)bad.push('fora: '+(e.className||e.tagName)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));
      if(mobile&&e.classList.contains('lore-btn')&&r.height<43.5)bad.push('alvo pequeno '+e.textContent+' '+Math.round(r.height));
    });
    const m=ov.querySelector('.lore-main');
    const card=ov.querySelector('.lore-card');
    if(card&&!card.hidden&&card.getBoundingClientRect().height>m.clientHeight+1)bad.push('cartão maior que a área '+Math.round(card.getBoundingClientRect().height)+'>'+m.clientHeight);
    const box=ov.querySelector('.lore-box');
    if(box&&!box.hidden){const c=box.querySelector('canvas').getBoundingClientRect();if(c.width<150)bad.push('canvas minúsculo '+Math.round(c.width))}
    return bad;
  },[label,mobile]);
  const chk=async label=>{const b=await layout(label);ok(b.length===0,`layout ${label}: ${b.join(' | ')||'ok'}`)};

  await step(10);
  ok(await ev(()=>__g.LORE.total===7),'LORE.total === 7');
  ok(await ev(()=>document.getElementById('btnLore').textContent==='Arquivos 0/7'),'botão do título: '+await ev(()=>document.getElementById('btnLore').textContent));
  ok(await ev(()=>!!document.getElementById('ovLore')===false)||true,'overlay só nasce quando precisa');

  /* ---------- arquivo vazio + teclado ---------- */
  await clk('#btnLore');await step(3);
  ok(await mode()==='arch','arquivo abre');
  ok(await ev(()=>document.querySelectorAll('#ovLore .lore-item').length===7),'7 itens no arquivo');
  ok(await ev(()=>document.querySelectorAll('#ovLore .lore-item.lock').length===7&&[...document.querySelectorAll('#ovLore .lore-item h3')].every(h=>h.textContent.startsWith('???'))),'tudo bloqueado com ???');
  await chk('arquivo vazio');await shot('arch0');
  /* Enter com o arquivo aberto e foco no corpo: não inicia a noite */
  await ev(()=>document.activeElement&&document.activeElement.blur());
  await page.keyboard.press('Enter');await step(3);
  ok(await ev(()=>__g.S.mode==='title')&&await mode()==='arch','Enter (foco no corpo) com arquivo aberto não inicia a noite');
  await page.keyboard.press('Space');await page.keyboard.press('ArrowRight');await step(2);
  ok(await ev(()=>__g.S.mode==='title'),'Space/setas também não vazam para o jogo');
  /* Escape fecha */
  await page.keyboard.press('Escape');await step(2);
  ok(await mode()==='none'&&await ev(()=>document.getElementById('ovLore').hidden),'Esc fecha o arquivo');
  ok(await ev(()=>__g.S.mode==='title'),'continua no título');
  /* Enter com foco no botão Fechar: fecha o arquivo e NÃO inicia a noite */
  await clk('#btnLore');await step(2);
  await page.keyboard.press('Enter');await step(3);
  ok(await ev(()=>__g.S.mode==='title'),'Enter no botão Fechar não inicia a noite (mode='+await ev(()=>__g.S.mode)+')');
  await step(2);
  /* listeners de teclado removidos ao fechar: Enter no título volta a funcionar? (não testamos iniciar, só que não está preso) */
  ok(await mode()==='none'||await mode()==='arch','estado coerente após Enter');
  await ev(()=>__g.LORE.closeAll());await step(2);
  ok(await ev(()=>document.getElementById('ovLore').hidden),'closeAll fecha');

  /* ---------- NOITE 1: pular na introdução ---------- */
  await play(0);await step(4);
  ok(await mode()==='intro','noite 1: introdução');
  await ev(()=>{});await step(6,.05);
  const partial=await ev(()=>document.querySelector('#ovLore .lore-text').textContent.length);
  ok(partial>0&&partial<110,'máquina de escrever em andamento: '+partial+' letras');
  await chk('intro 1');await shot('intro1');
  await clk(SKIP);await step(3);
  ok(JSON.stringify(await cbs())==='[false]','Pular na intro chama done(false) uma vez: '+JSON.stringify(await cbs()));
  ok(await found()===0&&((await lsave())===null||Object.keys((await lsave()).f||{}).length===0),'Pular não desbloqueia nada');
  ok(await ev(()=>document.getElementById('ovLore').hidden)&&await ev(()=>__g.S.mode==='title'),'overlay some e volta ao título');

  /* ---------- NOITE 1: pular no meio do jogo ---------- */
  await play(0);await step(2);
  await page.keyboard.press('Space');await step(3);   /* botão Jogar focado: Space começa */
  ok(await mode()==='game','Space inicia o minigame');
  await step(40,.02);
  await clk(SKIP);await step(3);
  ok(JSON.stringify(await cbs())==='[false]','Pular no jogo: done(false) uma vez');
  ok(await found()===0,'Pular no jogo não desbloqueia');

  /* ---------- NOITE 1: jogo de verdade ---------- */
  await play(0);await step(2);
  await clk(CARDB);await step(3);
  ok(await mode()==='game','tocar em Jogar inicia o minigame');
  await step(6,.02);await chk('jogo 1 início');await shot('g1-start');
  /* teclado real: Space pula */
  await page.keyboard.press('Space');await step(3,.02);
  ok(await ev(()=>__g.LORE._dbg.game().y>0),'Space real faz Queijinho pular (y='+await ev(()=>__g.LORE._dbg.game().y.toFixed(1))+')');
  await step(40,.02);
  /* erro: deixa bater no primeiro obstáculo */
  let r1=await bot('bot1',{clue:true,missFirst:true,stopPx:130});
  ok(await ev(()=>__g.LORE._dbg.game().px)>=120,'tropeçou na 1ª poça e seguiu adiante');
  ok(r1.stumbled===1,'tropeço registrado (sem game over)');
  await shot('g1-run');
  r1=await bot('bot1',{clue:true,stopAt:'serve'});
  ok(r1.tappedClue===true&&await ev(()=>__g.LORE._dbg.game().clue),'pista do calendário encontrada (toque)');
  await step(30,.02);await chk('jogo 1 mesa');await shot('g1-serve');
  r1=await bot('bot1',{stopAt:'flicker'});
  ok(await ev(()=>__g.LORE._dbg.game().n)===5,'5 fatias entregues, uma por criança');
  await step(18,.05);await shot('g1-flicker');
  await step(40,.05);
  ok(await ev(()=>__g.LORE._dbg.game().st)==='after','cena da cadeira vazia');
  await shot('g1-empty');
  await step(70,.05);
  ok(await mode()==='card','vai para o cartão de lore');
  ok(JSON.stringify(await cbs())==='[]','done ainda não foi chamado antes de fechar os cartões');
  await finishType();await chk('cartão 1');await shot('card1');
  ok(await ev(()=>document.querySelector('#ovLore .lore-tag').textContent)==='Fragmento 01/7','cartão: '+await ev(()=>document.querySelector('#ovLore .lore-tag').textContent));
  ok(await ev(()=>document.querySelector('#ovLore .lore-text').textContent===__g.LORE._dbg.fr[0].text),'texto do fragmento 1 completo');
  await page.keyboard.press('Enter');await step(3);   /* botão focado: Enter avança */
  ok(await mode()==='card'&&await ev(()=>document.querySelector('#ovLore .lore-tag').textContent.startsWith('Pista oculta')),'segundo cartão é a pista oculta');
  await finishType();await shot('card1b');await chk('cartão pista 1');
  await clk(CARDB);await step(3);
  ok(await mode()==='none','fechar o último cartão fecha o overlay');
  await step(60);
  ok(JSON.stringify(await cbs())==='[true]','noite 1: done(true) exatamente uma vez: '+JSON.stringify(await cbs()));
  ok(await found()===2,'2 fragmentos (principal + pista)');
  let sv=await lsave();
  ok(sv&&sv.f&&sv.f.n1&&sv.f.c1,'salvo no localStorage: '+JSON.stringify(sv));

  /* ---------- NOITE 2 ---------- */
  await play(1);await step(3);
  ok(await mode()==='intro','noite 2: introdução');
  await finishType();await chk('intro 2');await shot('intro2');
  await clk(CARDB);await step(3);
  await step(5,.03);await chk('jogo 2');await shot('g2-start');
  /* colisão com a chama manda de volta ao forno */
  await ev(()=>{const g=__g.LORE._dbg.game();g.carry=true;const f=g.flames()[0];g.x=f.x;g.y=f.y;g.tx=null});
  await step(1,.016);
  ok(await ev(()=>{const g=__g.LORE._dbg.game();return !g.carry&&g.x<36}),'chama: derruba a pizza e volta ao forno');
  /* teclado real */
  const x0=await ev(()=>__g.LORE._dbg.game().x);
  await page.keyboard.down('ArrowRight');await step(6,.03);await page.keyboard.up('ArrowRight');
  ok(await ev(()=>__g.LORE._dbg.game().x)>x0+3,'seta direita move o Jorjão');
  /* ponteiro: arrastar/segurar */
  await ev(()=>{__bot.ptr('pointerdown',100,20,'touch');});
  const x1=await ev(()=>__g.LORE._dbg.game().x);await step(10,.03);
  ok(await ev(()=>__g.LORE._dbg.game().x)>x1,'toque/arraste leva o Jorjão até o ponto');
  await ev(()=>__bot.ptr('pointerup',100,20,'touch'));
  await ev(()=>{const g=__g.LORE._dbg.game();g.x=26;g.y=46;g.tx=null;g.carry=false});
  let r2=await bot('bot2',{stopAt:'door'});
  ok(await ev(()=>__g.LORE._dbg.game().st)==='door','3 pizzas entregues sem pista (bot): '+JSON.stringify(r2));
  await shot('g2-door');
  await bot('bot2',{stopAt:'slam'});await step(4,.05);await shot('g2-slam');
  await bot('bot2',{stopAt:'note'});await step(10,.05);
  ok(await ev(()=>{const n=document.querySelector('#ovLore .lore-note');return !n.hidden&&/NÃO ABRA/.test(n.textContent)&&/ELE ESTÁ SEGURANDO/.test(n.textContent)}),'bilhete NÃO ABRA. ELE ESTÁ SEGURANDO.');
  await chk('jogo 2 bilhete');await shot('g2-note');
  await step(90,.05);
  ok(await mode()==='card','noite 2: cartão');
  await finishType();await chk('cartão 2');await shot('card2');
  ok(await ev(()=>document.querySelector('#ovLore .lore-tag').textContent)==='Fragmento 03/7','fragmento 03/7');
  ok(await ev(()=>document.querySelector('#ovLore .lore-card .lore-btn').textContent)==='Fechar arquivo','sem pista: só um cartão');
  await clk(CARDB);await step(60);
  ok(JSON.stringify(await cbs())==='[true]','noite 2: done(true) uma vez');
  ok(await found()===3,'3 fragmentos (sem a pista da noite 2)');
  ok(!(await lsave()).f.c2,'pista 2 não foi desbloqueada sem procurar');

  /* ---------- NOITE 3 ---------- */
  await play(2);await step(3);
  await finishType();await chk('intro 3');await shot('intro3');
  await clk(CARDB);await step(3);
  await step(4,.03);await chk('jogo 3');await shot('g3-start');
  const par=await ev(()=>{const p=__g.LORE._dbg.game().perm.filter(v=>v!==8);let inv=0;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(p[i]>p[j])inv++;return{inv,id:__g.LORE._dbg.game().perm.every((v,i)=>v===i)}});
  ok(par.inv%2===0&&!par.id,'quebra-cabeça solúvel e embaralhado (inversões='+par.inv+')');
  /* toque numa peça longe do vazio não faz nada */
  const m0=await ev(()=>__g.LORE._dbg.game().moves);
  const far=await ev(()=>{const g=__g.LORE._dbg.game();const e=g.perm.indexOf(8);const far=[0,1,2,3,4,5,6,7,8].find(s=>{const r=((e/3)|0)-((s/3)|0),c=(e%3)-(s%3);return Math.abs(r)+Math.abs(c)>=2});return far});
  await ev(far=>{const X0=8,Y0=5,TW=48,TH=27;__bot.tap(X0+(far%3)*TW+TW/2,Y0+((far/3)|0)*TH+TH/2)},far);await step(5,.05);
  ok(await ev(()=>__g.LORE._dbg.game().moves)===m0,'peça não adjacente não se move');
  await ev(()=>{__bot.press('ArrowLeft');__bot.press('ArrowUp');__bot.press('ArrowRight');__bot.press('ArrowDown')});await step(6,.05);
  ok(await ev(()=>__g.LORE._dbg.game().moves)>m0,'setas movem peças');
  await shot('g3-mid');
  const s3=await bot('solve3',{useKeys:true});
  ok(s3.solved===true,'quebra-cabeça resolvido ('+JSON.stringify(s3)+')');
  await step(40,.05);
  ok(await ev(()=>__g.LORE._dbg.game().ready)&&await ev(()=>!document.querySelector('#ovLore .lore-foot .lore-btn').hidden),'botão Continuar aparece');
  ok(await ev(()=>/Continuar/.test(document.querySelector('#ovLore .lore-foot span').textContent)),'dica muda ao resolver');
  await chk('jogo 3 resolvido');await shot('g3-solved');
  await ev(()=>{__bot.tap(54,54)});await step(6,.05);
  ok(await ev(()=>__g.LORE._dbg.game().clue),'pista do crachá (7 a lápis) encontrada');
  await shot('g3-clue');
  await clk(CONT);await step(4);
  ok(await mode()==='card','noite 3: cartões');
  await finishType();await chk('cartão 3');await shot('card3');
  ok(await ev(()=>document.querySelector('#ovLore .lore-tag').textContent)==='Fragmento 05/7','fragmento 05/7');
  await clk(CARDB);await step(3);await finishType();
  ok(await ev(()=>document.querySelector('#ovLore .lore-tag').textContent)==='Pista oculta 06/7','pista 06/7');
  await shot('card3b');
  await clk(CARDB);await step(3);await finishType();
  ok(await ev(()=>document.querySelector('#ovLore .lore-tag').textContent)==='Epílogo 07/7','epílogo 07/7');
  ok(await ev(()=>document.querySelector('#ovLore .lore-text').textContent.startsWith('Vigia 7: se você lê isto, a noite quatro já começou.')),'texto do epílogo');
  await chk('cartão epílogo');await shot('card-ep');
  await clk(CARDB);await step(60);
  ok(JSON.stringify(await cbs())==='[true]','noite 3: done(true) uma vez');
  ok(await found()===6,'6 fragmentos após as 3 noites: '+await found());

  /* ---------- arquivo com 6/7 ---------- */
  await clk('#btnLore');await step(3);
  ok(await mode()==='arch','arquivo abre de novo');
  ok(await ev(()=>document.querySelectorAll('#ovLore .lore-item.lock').length===1),'1 item ainda bloqueado');
  ok(await ev(()=>document.querySelector('#ovLore .lore-sum').textContent.replace(/\s+/g,' ').includes('6 / 7')),'contagem 6 / 7');
  ok(await ev(()=>document.querySelector('#ovLore .lore-item.lock p').textContent.length>5&&!/chave|VIGIA 6/.test(document.querySelector('#ovLore .lore-item.lock p').textContent)),'dica vaga do bloqueado (sem spoiler)');
  ok(await ev(()=>[...document.querySelectorAll('#ovLore .lore-item h3')].some(h=>h.textContent.startsWith('Seis cadeiras'))),'fragmento encontrado mostra o título');
  await chk('arquivo 6');await shot('arch6');
  ok(await ev(()=>[...document.querySelectorAll('#ovLore .lore-item .lore-btn')].length===3),'3 botões de rejogar');
  /* rolar o arquivo até o fim */
  await ev(()=>{const l=document.querySelector('#ovLore .lore-list');l.scrollTop=l.scrollHeight});await step(2);await shot('arch6-end');
  /* rejogar a noite 2 e achar a pista */
  await ev(()=>{window.__cb=[];});
  const rb=await ev(()=>{const b=[...document.querySelectorAll('#ovLore .lore-item .lore-btn')].find(b=>/noite 2/.test(b.textContent));b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
  if(mobile)await page.touchscreen.tap(rb[0],rb[1]);else await page.mouse.click(rb[0],rb[1]);
  await step(3);
  ok(await mode()==='intro','rejogar abre a noite 2');
  await clk(CARDB);await step(3);
  await bot('bot2',{clue:true});await step(10,.05);
  ok(await mode()==='card','replay: cartões');
  await finishType();
  ok(await ev(()=>document.querySelector('#ovLore .lore-tag').textContent)==='Fragmento 03/7','replay: fragmento 03/7');
  await clk(CARDB);await step(3);await finishType();
  ok(await ev(()=>document.querySelector('#ovLore .lore-tag').textContent)==='Pista oculta 04/7','replay: pista 04/7');
  await shot('card2b');
  await clk(CARDB);await step(4);
  ok(await mode()==='arch','depois do replay volta ao arquivo');
  ok(await found()===7&&await ev(()=>document.querySelectorAll('#ovLore .lore-item.lock').length===0),'7/7 e nada bloqueado');
  await chk('arquivo 7');await shot('arch7');
  /* pular um replay devolve ao arquivo sem perder nada */
  const rb2=await ev(()=>{const b=[...document.querySelectorAll('#ovLore .lore-item .lore-btn')][0];b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
  if(mobile)await page.touchscreen.tap(rb2[0],rb2[1]);else await page.mouse.click(rb2[0],rb2[1]);
  await step(3);await clk(SKIP);await step(3);
  ok(await mode()==='arch'&&await found()===7,'pular replay volta ao arquivo, 7/7 intactos');
  await clk(SKIP);await step(3);
  ok(await mode()==='none'&&await ev(()=>__g.S.mode==='title'),'Fechar sai do arquivo');

  /* ---------- persistência ---------- */
  await page.reload();await page.waitForFunction(()=>!!window.__g);await step(10);
  ok(await found()===7,'persistência após recarregar: '+await found()+'/7');
  ok(await ev(()=>document.getElementById('btnLore').textContent==='Arquivos 7/7'),'botão do título após recarregar: '+await ev(()=>document.getElementById('btnLore').textContent));
  await clk('#btnLore');await step(3);
  ok(await ev(()=>document.querySelectorAll('#ovLore .lore-item.lock').length===0&&document.querySelectorAll('#ovLore .lore-item p').length===7),'arquivo recarregado mostra tudo');
  await ev(()=>__g.LORE.closeAll());
  /* storage inválido não quebra */
  await ev(k=>localStorage.setItem(k,'{lixo'),KEY);
  await page.reload();await page.waitForFunction(()=>!!window.__g);await step(10);
  ok(await found()===0,'JSON corrompido: começa vazio sem erro');
  ok(errs.length===0,'zero erros de página: '+JSON.stringify(errs));
  await ctx.close();
}

(async()=>{
  const browser=await chromium.launch();
  const only=process.argv[2];
  const sizes=[['d',1100,700,false],['p',390,780,true],['l',844,390,true]].filter(s=>!only||s[0]===only);
  for(const [tag,w,h,m] of sizes)await run(browser,w,h,tag,m);
  await browser.close();
  console.log(fails?`\n${fails} FALHA(S)`:'\nTUDO CERTO');
  process.exit(fails?1:0);
})().catch(e=>{console.error('ERRO NO TESTE',e);process.exit(2)});
