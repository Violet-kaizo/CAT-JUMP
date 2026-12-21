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
  await ev(()=>{__g.progress.unlocked=6;__g.startNight(3)});await step(5);
  ok(await ev(()=>__g.S.set==='basement'&&__g.renderScene()===__g.mod.baseScene),'noite 4 entra no cenário basement');
  ok(await ev(()=>!document.getElementById('bsBox').parentElement.parentElement.hidden),'HUD do porão visível');
  ok(await ev(()=>getComputedStyle(document.getElementById('btnLight')).display==='none'),'HUD do escritório escondido');
  ok(await ev(()=>__g.BREU?true:!!__g.mod.BREU),'modelo Breu existe');
  const pos=()=>ev(()=>[__g.mod.BASE.x,__g.mod.BASE.z]);
  /* andar */
  const p0=await pos();
  await page.keyboard.down('KeyW');await step(20);await page.keyboard.up('KeyW');await step(2);
  const p1=await pos();
  ok(p1[1]<p0[1]-.5,'W anda para frente ('+p0[1].toFixed(2)+' -> '+p1[1].toFixed(2)+')');
  /* parede bloqueia */
  await ev(()=>{const V=__g.mod.BASE;V.x=0;V.z=3.9;V.yaw=Math.PI});
  await page.keyboard.down('KeyW');await step(60);await page.keyboard.up('KeyW');
  ok((await pos())[1]<=4.35,'parede de trás bloqueia');
  /* girar com arrastar */
  const yaw0=await ev(()=>__g.mod.BASE.yaw);
  await page.mouse.move(500,300);await page.mouse.down();await page.mouse.move(600,300,{steps:4});await page.mouse.up();await step(2);
  ok(Math.abs(await ev(()=>__g.mod.BASE.yaw)-yaw0)>.2,'arrastar gira a câmera');
  /* pegar e guardar caixas */
  const place=async(i)=>{
    const r=await ev((i)=>{const V=__g.mod.BASE,b=__g.mod.baseBoxes[i],z=__g.mod.baseZones[b.k];
      V.carry=null;
      /* vai até perto da caixa olhando para ela */
      V.x=b.x+.0;V.z=b.z+1.3;V.yaw=0;V.pitch=0;
      return{k:b.k}},i);
    await step(2);
    await page.keyboard.press('KeyE');await step(2);
    const carrying=await ev(()=>!!__g.mod.BASE.carry);
    await ev(([k])=>{const V=__g.mod.BASE,z=__g.mod.baseZones[k];V.x=z.x;V.z=z.z+.8},[r.k]);await step(2);
    await page.keyboard.press('KeyE');await step(2);
    return carrying;
  };
  await ev(()=>{const V=__g.mod.BASE;V.B.timer=9999});
  const c0=await place(0);
  ok(c0,'E pega uma caixa');
  ok(await ev(()=>__g.mod.BASE.placed===1),'caixa certa entra na zona (1/8)');
  ok(await ev(()=>__g.S.t>__g.S.cfg.dur*.1),'relógio salta ao guardar caixa');
  /* zona errada */
  await ev(()=>{const V=__g.mod.BASE,b=__g.mod.baseBoxes[1];V.x=b.x;V.z=b.z+1.3;V.yaw=0});await step(2);
  await page.keyboard.press('KeyE');await step(2);
  await ev(()=>{const V=__g.mod.BASE,z=__g.mod.baseZones[0];V.x=z.x;V.z=z.z+.8});await step(2);
  const before=await ev(()=>__g.mod.BASE.placed);
  await page.keyboard.press('KeyE');await step(2);
  ok(await ev(()=>__g.mod.BASE.placed)===before&&await ev(()=>!!__g.mod.BASE.carry),'símbolo errado não entra');
  await page.keyboard.press('KeyE');await step(2); /* larga */
  /* lanterna */
  await page.keyboard.press('KeyF');await step(3);
  ok(await ev(()=>__g.mod.BASE.lampOn),'F liga a lanterna');
  const bat=await ev(()=>__g.mod.BASE.bat);await step(40);
  ok(await ev(()=>__g.mod.BASE.bat)<bat,'bateria gasta');
  await page.keyboard.press('KeyF');await step(2);
  /* Breu: olhos vermelhos + lanterna */
  await ev(()=>{const V=__g.mod.BASE;V.x=0;V.z=0;V.yaw=0;V.pitch=0;V.B.timer=.01;V.B.state='away'});
  await step(4);
  await ev(()=>{const B=__g.mod.BASE.B;B.color='red'});
  await step(30);
  ok(await ev(()=>__g.mod.BASE.B.state==='tell'||__g.mod.BASE.B.state==='eyes'),'Breu aparece');
  await ev(()=>{const B=__g.mod.BASE.B;B.state='eyes';B.t=0;B.p=0;B.W=5;B.color='red';B.swap=false;__g.mod.BREU.eyes('red')});
  await page.keyboard.press('KeyF');
  await step(40);
  ok(await ev(()=>['flee','away'].includes(__g.mod.BASE.B.state)),'olho vermelho: lanterna na cabeça faz ele fugir');
  await step(40);
  /* olhos brancos + portão */
  await ev(()=>{const V=__g.mod.BASE;V.lampOn=false;V.x=1.8;V.z=-3.0;V.yaw=0;V.B.state='eyes';V.B.t=0;V.B.p=0;V.B.W=5;V.B.color='white';V.B.swap=false;__g.mod.BREU.eyes('white')});
  await step(2);
  await page.keyboard.press('KeyG');await step(30);
  ok(await ev(()=>__g.mod.BASE.gateClosed&&__g.mod.BASE.gatePos>.85),'G fecha o portão');
  await step(20);
  ok(await ev(()=>['flee','away'].includes(__g.mod.BASE.B.state)),'olho branco: portão fechado faz ele fugir');
  await step(60);
  /* falha: ignora olhos */
  await ev(()=>{const V=__g.mod.BASE;V.gateClosed=false;V.gatePos=0;V.x=0;V.z=0;V.B.state='eyes';V.B.t=0;V.B.p=0;V.B.W=2.6;V.B.color='red';V.B.swap=false;__g.mod.BREU.eyes('red')});
  await step(120);
  ok(await ev(()=>__g.S.mode==='jump'||__g.S.mode==='lost'),'ignorar o Breu termina em jumpscare');
  ok(await ev(()=>/Breu|olhos/i.test(String(__g.DEATH_TXT.breu))),'texto de morte do Breu');
  /* noite completa: guardar as 8 caixas vence */
  await ev(()=>{__g.startNight(3)});await step(5);
  await ev(()=>{__g.mod.BASE.B.timer=9999});
  for(let i=0;i<8;i++){await place(i)}
  await step(10);
  ok(await ev(()=>__g.mod.BASE.placed===8),'8 caixas guardadas ('+await ev(()=>__g.mod.BASE.placed)+')');
  await step(30);
  ok(await ev(()=>['won','mini','between','ending'].includes(__g.S.mode)||__g.S.mode!=='play'),'guardar todas vence a noite (modo '+await ev(()=>__g.S.mode)+')');
  /* tempo esgotado sem caixas = derrota */
  await ev(()=>{__g.startNight(3)});await step(5);
  await ev(()=>{__g.mod.BASE.B.timer=9999;__g.S.t=__g.S.cfg.dur-1});
  await step(100);
  ok(await ev(()=>__g.S.mode==='jump'||__g.S.mode==='lost'),'relógio esgota sem as caixas: o Breu ataca');
  /* simulação longa com bot */
  await ev(()=>{__g.startNight(3)});await step(5);
  let won=false,lost=false,ov=0;
  for(let i=0;i<2600&&!won&&!lost;i++){
    await ev(()=>{
      const V=__g.mod.BASE,B=V.B,S=__g.S;
      const act=document.getElementById('bsAct');
      if(B.state==='eyes'){
        if(B.color==='red'){V.x=0;V.z=0;V.yaw=0;V.pitch=.12;V.lampOn=true;V.bat=1}
        else{V.lampOn=false;V.x=1.8;V.z=-3;if(!V.gateClosed){V.gateClosed=true;V.gateT=0}}
      }else if(B.state==='away'||B.state==='flee'){
        if(V.gateClosed&&V.gateT>3)V.gateClosed=false;
        V.lampOn=false;
        /* organiza uma caixa por vez, teleportando */
        const b=__g.mod.baseBoxes.find(b=>b.state==='floor');
        if(b&&!V.carry){V.carry=b;b.state='carry'}
        else if(V.carry){const z=__g.mod.baseZones[V.carry.k];V.x=z.x;V.z=z.z+.8;V.carry.g.position.set(V.x,0,V.z-.8);const k=V.carry.k;V.x=z.x;V.z=z.z+.8;V.yaw=0;
          window.__fire=true}
      }
    });
    if(await ev(()=>{const r=window.__fire;window.__fire=false;return r}))await page.keyboard.press('KeyE');
    await step(3,.05);
    const m=await ev(()=>__g.S.mode);if(m==='won')won=true;if(m==='lost'||m==='jump')lost=true;
  }
  const info=await ev(()=>({m:__g.S.mode,pl:__g.mod.BASE.placed,t:__g.S.t.toFixed(0)}));
  ok(won||lost,'noite do porão termina com bot ('+JSON.stringify(info)+')');
  ok(errs.length===0,'sem erros de página '+errs.slice(0,3).join('|'));
  console.log(fails?'FALHAS '+fails:'TUDO CERTO');await browser.close();process.exit(fails?1:0);
})();
