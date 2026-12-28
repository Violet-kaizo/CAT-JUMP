// joga os 5 capítulos em pixel art com robôs, confere segredo/bolo e tira fotos (px-*)
const {boot}=require('./r3d.js');
let passes=0,fails=0;const ok=(c,m)=>{c?passes++:fails++;if(!c)console.log('FALHA',m)};
const BOTS=[
 s=>`(MI,g)=>{const G=MI.M.G;if(g.way.length)return;if(!g.hold){G.go(g,G.counter.x,G.counter.y);return}if(${s}&&!MI.M.got){G.go(g,G.nico.x,G.nico.y);return}let i=-1,m=1e9;g.ord.forEach((v,k)=>{if(v&&v<m){m=v;i=k}});if(i>=0){const p=G.stand(i);G.go(g,p.x,p.y)}}`,
 s=>`(MI,g,f)=>{if(f%8)return;const G=MI.M.G;if(${s}&&!MI.M.got){g.lx=G.draw1.x;g.ly=G.draw1.y;MI.press(g.lx,g.ly);return}const q=g.kids.find(q=>!q.ok);if(q){const h=G.head(q);g.lx=h.x;g.ly=h.y;MI.press(h.x,h.y)}}`,
 s=>`(MI,g,f)=>{const G=MI.M.G;if(g.hold){if(f%5===0)G.down(g);return}const k=G.keyAt-g.d;if(${s}&&!g.key){if(g.j===0&&k<42&&k>30)G.jump(g);else if(g.j===1&&g.vy<40&&k<30&&k>-5)G.jump(g);if(k>-8&&k<60)return}if(g.j===0&&g.obs.some(o=>{const x=o.at-g.d-G.px;return x>4&&x<22}))G.jump(g)}`,
 s=>`(MI,g)=>{const V=__g.mod.MI,G=MI.M.G,p=V.epos(g.me);if(g.cool<=0&&g.en.some(e=>{const q=V.epos(e);return Math.hypot(q.x-p.x,q.y-p.y)<18}))G.flash(g);if(g.way.length||g.me.p<1)return;const t=(${s}&&!MI.M.got)?[V.BADGE]:V.PAGES.filter((x,i)=>!g.pages[i]);let best=null;for(const[x,y]of t){const w=V.path(g.me.x,g.me.y,x,y);if(w.length&&(!best||w.length<best.length))best=w}if(best)g.way=best}`,
 s=>`(MI,g)=>{const G=MI.M.G;if(g.cur||!G)return;const top=g.stack[g.stack.length-1],dx=Math.abs(G.swing(g)-top.x);if(${s}?dx<=3:(dx>3.6&&dx<9))G.down(g)}`];
const SHOT_AT=[150,45,200,110,75];
(async()=>{
  for(const [v,vp] of [['l',{width:844,height:390}],['p',{width:390,height:844}]]){
    const h=await boot(vp),{browser,ev,shot,step}=h;
    await ev(()=>{__g.mod.MI.setManual(true);localStorage.clear();__g.progress.cakes=[0,0,0,0,0]});await step(2);
    for(let n=0;n<5;n++){
      await ev(n=>{__g.MINI.play(n,()=>{window.__done=n})},n);await ev(()=>__g.mod.MI.tick(1/30));
      await shot(`px-${v}${n}i`);
      await ev(([bot,at])=>{const MI=__g.mod.MI;MI.begin();const f=eval(bot);for(let i=0;i<at&&!MI.M.result;i++){f(MI,MI.M.g,i);MI.tick(1/30)}},[BOTS[n](false),SHOT_AT[n]]);
      await shot(`px-${v}${n}g`);
      if(v==='p'){await ev(()=>__g.MINI.close());continue}
      const run=(bot,secs)=>ev(([n,bot,secs])=>{const MI=__g.mod.MI;let done=false;__g.MINI.play(n,()=>{done=true});MI.begin();const f=eval(bot);
        for(let i=0;i<secs*30&&!MI.M.cardOn;i++){if(!MI.M.result)f(MI,MI.M.g,i);MI.tick(1/30)}
        const r={result:MI.M.result,card:MI.M.cardOn,got:MI.M.got,cake:!!__g.progress.cakes[n],time:Math.round(MI.M.t)};window.__r=()=>{document.getElementById('miOk').click();return done};return r},[n,bot,secs]);
      const close=()=>ev(()=>window.__r());
      await ev(n=>{__g.progress.cakes[n]=0;__g.MINI.close()},n);
      let r=await run(BOTS[n](false),120);ok(r.result==='win'&&!r.cake&&r.card,`cap ${n+1} vence sem segredo ${JSON.stringify(r)}`);await shot(`px-${v}${n}f`);ok(await close(),`cap ${n+1} continua o fluxo`);
      r=await run(BOTS[n](true),120);ok(r.cake,`cap ${n+1} segredo dá o bolo ${JSON.stringify(r)}`);await close();
      if(n<4){r=await run('()=>{}',150);ok(r.result==='lose',`cap ${n+1} parado perde ${JSON.stringify(r)}`);await close()}
    }
    if(v==='l'){
      ok(await ev(()=>__g.progress.cakes.join('')==='11111'),'os 5 bolos ficam salvos');
      ok(await ev(()=>__g.LORE.found()===10),'arquivo completo '+await ev(()=>__g.LORE.found()));
      for(const k of ['normal','unlock','true']){await ev(k=>__g.MINI.ending(k,()=>{}),k);await new Promise(r=>setTimeout(r,k==='true'?11500:6000));await shot(`px-end-${k}`);ok(await ev(()=>!document.getElementById('ovMini').hidden),'final '+k);await ev(()=>__g.MINI.close())}
      await ev(()=>__g.LORE.openArchive());await shot('px-arq');
      await ev(()=>document.querySelector('#ovLore [data-n="2"]').click());ok(await ev(()=>__g.mod.MI.M.n===2&&document.getElementById('ovLore').hidden),'arquivo joga capítulo');
      await ev(()=>document.getElementById('miSkip').click());ok(await ev(()=>!document.getElementById('ovLore').hidden),'volta ao arquivo');
    }
    const errs=h.errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e));ok(!errs.length,v+' sem erros de página '+errs.slice(0,3));
    await browser.close();
  }
  console.log('passou',passes,'falhou',fails);process.exit(fails?1:0);
})();
