const {chromium}=require('playwright');const path=require('path');const D=__dirname;
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{
  const browser=await chromium.launch();
  const vp=process.argv[3]==='phone'?{width:390,height:844}:process.argv[3]==='land'?{width:844,height:390}:{width:1100,height:700};
  const ctx=await browser.newContext({viewport:vp,hasTouch:process.argv[3]==='phone'||process.argv[3]==='land',isMobile:process.argv[3]==='phone'||process.argv[3]==='land'});
  const page=await ctx.newPage();const errs=[];
  page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push('console:'+m.text())});
  await page.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
  await page.addInitScript({path:path.join(D,'mock3.js')});
  await page.goto('file://'+path.join(D,process.argv[2]||'test.html'));await page.waitForFunction(()=>!!window.__g);
  const step=(n,dt)=>page.evaluate(([n,dt])=>__step(n,dt),[n,dt||.05]);const ev=(f,a)=>page.evaluate(f,a);
  await step(5);
  await ev(()=>{__mod.MI.setManual(true);window.__cb=0});
  const tk=(n,dt)=>ev(([n,dt])=>{for(let i=0;i<n;i++)__mod.MI.tick(dt)},[n,dt||.05]);
  const to=(x,y)=>ev(([x,y])=>{const M=__mod.MI.M;M.px=x;M.py=y},[x,y]);
  /* cada minigame */
  await ev(()=>{__g.progress.cakes=[0,0,0,0,0]});
  const names=['Jorjão','Teia','Elástico','Breu','Bolinhão'];
  for(let n=0;n<5;n++){
    await ev((n)=>{window.__cb=0;__g.MINI.play(n,()=>{window.__cb++})},n);
    await tk(3);
    ok(await ev(()=>!document.getElementById('ovMini').hidden),'minigame '+(n+1)+' ('+names[n]+') abre');
    const L=await ev((n)=>{const l=__mod.MI.LV[n];return{mode:l.mode,items:l.items,dest:l.dest,start:l.start,need:l.need,glitch:l.glitch}},n);
    /* perigo reinicia */
    if(n>0){
      await ev(()=>{const M=__mod.MI.M;M.hit=0;M.t=0.0;});
      const hp=await ev(()=>{const M=__mod.MI.M,o=M.hz[0],u=(M.t*o.h.sp*.5+o.ph)%2,k=u<1?u:2-u;return[o.h.x0+(o.h.x1-o.h.x0)*k+.5,o.h.y0+(o.h.y1-o.h.y0)*k+.5]});
      await to(hp[0],hp[1]);await tk(1,.001);
      ok(await ev(()=>{const M=__mod.MI.M;return M.hit>0&&Math.abs(M.px-(M.L.start[0]+.5))<.01}),'perigo devolve ao início');
      await ev(()=>{__mod.MI.M.hit=0});
    }
    /* cumpre o objetivo */
    const walkTo=async(x,y)=>{await ev(([x,y])=>{const M=__mod.MI.M;M.hit=9;M.px=x;M.py=y},[x,y]);await tk(2,.03)};
    if(L.mode==='fetch'){
      for(const it of L.items){await walkTo(it[0]+.5,it[1]+.5);await walkTo(L.dest[0]+L.dest[2]/2,L.dest[1]+L.dest[3]/2)}
    }else if(L.mode==='collect'){
      for(const it of L.items)await walkTo(it[0]+.5,it[1]+.5);
      await walkTo(L.dest[0]+L.dest[2]/2,L.dest[1]+L.dest[3]/2+(L.dest[1]===0?.4:0));
    }else{
      for(const it of L.items)await walkTo(it[0]+.5,it[1]+.5);
    }
    await tk(2);
    ok(await ev(()=>!document.getElementById('miCard').hidden&&__mod.MI.M.done),'objetivo cumprido mostra o cartão');
    await ev(()=>document.getElementById('miOk').click());await tk(1);
    ok(await ev(()=>window.__cb===1&&document.getElementById('ovMini').hidden),'continuar chama o callback ('+names[n]+')');
    /* falha escondida e bolo */
    await ev((n)=>{window.__cb=0;__g.MINI.play(n,()=>{window.__cb++})},n);await tk(2);
    await ev(([x,y])=>{const M=__mod.MI.M;M.hit=9;M.px=x+.5;M.py=y+.5},L.glitch);
    await tk(26,.05);
    ok(await ev(()=>__mod.MI.M.glitch>0||__mod.MI.M.room),'ficar na casa que falha abre as salas vazias');
    await tk(25,.05);
    ok(await ev(()=>__mod.MI.M.room===true),'salas vazias carregadas');
    /* andar até o bolo de verdade, com colisão */
    await ev(()=>{const M=__mod.MI.M;M.px=2.5;M.py=3.5});
    await ev(()=>{window.__k={KeyD:1}});
    let moved=0;
    for(let i=0;i<260;i++){await ev(()=>{const M=__mod.MI.M;M.px+=0});await page.keyboard.down('KeyD');await tk(1,.04);if(await ev(()=>__mod.MI.M.cakeGot))break}
    await page.keyboard.up('KeyD');
    ok(await ev(()=>__mod.MI.M.cakeGot===true),'atravessou três salas e pegou o bolo');
    ok(await ev((n)=>__g.progress.cakes[n]===1,n),'bolo '+(n+1)+' gravado');
    await tk(30,.05);
    ok(await ev(()=>__mod.MI.M.room===false),'voltou ao minigame depois do bolo');
    await ev(()=>__g.MINI.skip());await tk(1);
    ok(await ev(()=>window.__cb===1),'pular também chama o callback');
  }
  ok(await ev(()=>__g.cakeCount()===5),'cinco bolos contados');
  ok(await ev(()=>{__g.progress.beat5=1;return __g.canPlayNight(5)}),'cinco bolos + chefão liberam a noite 6');
  /* finais */
  for(const k of['normal','unlock','true']){
    await ev((k)=>{window.__cb=0;__g.MINI.ending(k,()=>{window.__cb++})},k);await page.waitForTimeout(300);
    ok(await ev(()=>!document.getElementById('ovMini').hidden&&document.getElementById('miH').textContent.length>3),'final '+k+' aparece');
    await ev(()=>{document.getElementById('miOk').hidden=false;document.getElementById('miOk').click()});await page.waitForTimeout(50);
    ok(await ev(()=>window.__cb===1&&document.getElementById('ovMini').hidden),'final '+k+' termina e chama o callback');
  }
  /* fluxo real: vencer a noite 1 */
  await ev(()=>{__g.progress.cakes=[0,0,0,0,0];__g.progress.beat5=0;__g.startNight(0)});await step(5);
  await ev(()=>{__g.S.t=__g.S.cfg.dur-.1});await step(10);
  ok(await ev(()=>!document.getElementById('ovMini').hidden),'vencer a noite 1 abre o minigame');
  await ev(()=>__g.MINI.skip());await page.waitForTimeout(50);
  ok(await ev(()=>!document.getElementById('ovEnd').hidden),'depois do minigame aparece a tela de fim da noite');
  ok(await ev(()=>/Próxima noite/.test(document.getElementById('endBtns').textContent)),'botão de próxima noite');
  if(process.argv[3]){await ev(()=>{__g.MINI.play(2,()=>{})});await tk(3);await page.screenshot({path:'mini-'+process.argv[3]+'.png'})}
  ok(errs.length===0,'sem erros de página '+errs.slice(0,3).join('|'));
  console.log(fails?'FALHAS '+fails:'TUDO CERTO');await browser.close();process.exit(fails?1:0);
})();
