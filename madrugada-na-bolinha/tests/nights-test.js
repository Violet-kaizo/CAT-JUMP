/* noites 3, 4, 6 e minigames, com three.js real (render desligado para ser rápido) */
const {boot}=require('./r3d');
let fails=0,passes=0;const ok=(c,m)=>{if(c)passes++;else{fails++;console.log('FAIL '+m)}};
(async()=>{for(const vp of[{width:844,height:390},{width:390,height:844}]){
const h=await boot(vp);await h.step(3);const {ev,step}=h;const P=vp.width>vp.height?'[deitado] ':'[em pé] ';
await ev(()=>{__g.renderer.render=()=>{};__g.progress.unlocked=6;__g.ADM.god=false});
const night=async i=>{await ev(()=>{__g.showTitle()});await step(2);await ev(i=>__g.startNight(i),i);await step(4)};
const mode=()=>ev(()=>__g.S.mode);const who=()=>ev(()=>__g.S.jump&&__g.S.jump.who);
const click=sel=>ev(sel=>{const e=document.querySelector(sel);if(!e||e.hidden)return false;e.click();return true},sel);

/* ---- noite 3 ---- */
await night(2);ok(await ev(()=>__g.S.set==='service'),P+'n3 abre na oficina');
await ev(()=>{__g.mod.SVC.next=999});
const t0=await ev(()=>__g.S.t);await click('#svFix');
await ev(()=>{const V=__g.mod.SVC,W=__g.mod.SVCA.wire;for(let c=0;c<4;c++){W(c*2);W(V.order.indexOf(c)*2+1)}});
ok(await ev(t=>__g.mod.SVC.repairs===1&&__g.S.t-t>=18,t0),P+'n3 consertar uma peça adianta o relógio');
await ev(()=>{const V=__g.mod.SVC;V.A={state:'down',k:0,cut:[0,0,0],t:0,fy:0,jerk:0};__g.mod.SVCA.lookUp()});await step(30);
const vis=await ev(()=>[...document.querySelectorAll('.svhud .hot')].filter(b=>!b.hidden).map(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}));
ok(vis.length===3&&vis.every(Boolean),P+'n3 os 3 fios aparecem dentro da tela '+JSON.stringify(vis));
await ev(()=>{for(let i=0;i<3;i++)__g.mod.SVCA.cut(i)});await step(30);
ok(await ev(()=>__g.mod.SVC.A.state==='away'&&__g.S.mode==='play'),P+'n3 cortar os fios derruba a Agulha');
await ev(()=>{Object.assign(__g.mod.SVC.X,{state:'rise',t:0,k:0,dur:3.5})});await step(130);
ok(await ev(()=>__g.mod.SVC.X.state==='away'&&__g.S.mode==='play'),P+'n3 ficar parado faz a Xereta ir embora');
await ev(()=>{__g.mod.SVC.M.w=.9;__g.mod.SVCA.turn()});await step(20);await ev(()=>{__g.mod.SVC.holding=true});await step(70);
ok(await ev(()=>__g.mod.SVC.M.w<.05&&__g.S.mode==='play'),P+'n3 segurar a manivela acalma o Mola');
await night(2);await ev(()=>{const V=__g.mod.SVC;V.next=999;Object.assign(V.X,{state:'rise',t:0,k:0,dur:4})});await step(52);await ev(()=>__g.mod.SVCA.turn());await step(14);
ok(await mode()==='jump'&&await who()==='xereta',P+'n3 mexer enquanto ela escuta dá susto');
await night(2);await ev(()=>{__g.mod.SVC.next=999;__g.mod.SVC.A.state='down'});await step(300);
ok(await who()==='agulha',P+'n3 ignorar a Agulha dá susto');
await night(2);await ev(()=>{__g.mod.SVC.next=999;__g.mod.SVC.M.w=.99});await step(40);
ok(await who()==='mola',P+'n3 ignorar a caixinha dá susto');
await night(2);await ev(()=>{__g.mod.SVC.next=999;__g.S.t=__g.S.cfg.dur-.2});await step(10);
ok(await ev(()=>__g.S.mode!=='play'&&__g.S.mode!=='jump'),P+'n3 chega às 6 e vence: '+await mode());
await ev(()=>__g.MINI.skip&&__g.MINI.skip());

/* ---- noite 4 ---- */
await night(3);ok(await ev(()=>__g.S.set==='basement'),P+'n4 abre no sonho');
await ev(()=>{const V=__g.mod.BASE;V.M.wait=1e9;V.G.forEach(q=>{q.wake=1e9;q.on=false})});
for(let i=0;i<3;i++){await ev(i=>{const V=__g.mod.BASE,n=__g.mod.DREAM.NL[i];V.x=n.x+.9;V.z=n.z+.9;__g.mod.DREAM.interact();V.G.forEach(q=>{q.wake=1e9})},i);await step(2)}
ok(await ev(()=>__g.mod.BASE.lights===3&&__g.mod.BASE.keyOn),P+'n4 três luzes fazem a chave aparecer');
await ev(()=>{const V=__g.mod.BASE,k=__g.mod.DREAM.keyG.position;V.x=k.x;V.z=k.z});await step(2);
ok(await ev(()=>__g.mod.BASE.hasKey),P+'n4 pegar a chave');
/* andando de verdade (com colisão), dá pra chegar em tudo? */
const alc=await ev(()=>{const D=__g.mod.DREAM,V=__g.mod.BASE,s=__g.mod.baseCS,st=.25,seen=new Set(),q=[[V.x,V.z]],pts=[];
  const G=__g.mod.baseGrid,d=__g.mod.DOORC;d.forEach(c=>{G[c[1]][c[0]]='.'});
  V.x=20*s;V.z=24.5*s;q[0]=[V.x,V.z];
  while(q.length){const[x,z]=q.pop(),k=Math.round(x/st)+','+Math.round(z/st);if(seen.has(k))continue;seen.add(k);pts.push([x,z]);for(const[a,b]of[[st,0],[-st,0],[0,st],[0,-st]])if(!D.blocked(x+a,z+b)&&!seen.has(Math.round((x+a)/st)+','+Math.round((z+b)/st)))q.push([x+a,z+b])}
  d.forEach(c=>{G[c[1]][c[0]]='D'});
  const near=(x,z,r)=>pts.some(p=>Math.hypot(p[0]-x,p[1]-z)<r);
  const bad=[];
  [[35,15],[5,14],[7,22],[32,22],[6,4],[34,5]].forEach(c=>{if(!near((c[0]+.5)*s,(c[1]+.5)*s,1.8))bad.push('luz '+c)});
  [[36,18],[3,16],[36,4],[3,3],[4,25]].forEach(c=>{if(!near((c[0]+.5)*s,(c[1]+.5)*s,1.3))bad.push('chave '+c)});
  D.LOCK.forEach((l,i)=>{if(!near(l.ox,l.z,1.3))bad.push('armário '+i)});
  if(!near(20*s,3.5*s,3.6))bad.push('porta');
  if(!pts.some(p=>p[1]<3*s))bad.push('saída');
  return bad});
ok(!alc.length,P+'n4 tudo alcançável a pé: '+alc.join(' | '));
/* do salão até a saída pelo lado do palco, andando */
await ev(()=>{const V=__g.mod.BASE,s=__g.mod.baseCS;V.x=14.5*s;V.z=7*s;V.yaw=0});
await h.page.keyboard.down('KeyW');await step(60);await h.page.keyboard.up('KeyW');
ok(await ev(()=>__g.mod.BASE.z<5*__g.mod.baseCS),P+'n4 passa pelo lado do palco');
await ev(()=>{const V=__g.mod.BASE,s=__g.mod.baseCS;V.z=4.5*s;V.yaw=-Math.PI/2});
await h.page.keyboard.down('KeyW');await step(Math.round(5.5*2.5/3.1/.05));await h.page.keyboard.up('KeyW');
ok(await ev(()=>Math.abs(__g.mod.BASE.x-20*__g.mod.baseCS)<1.5),P+'n4 corredor atrás do palco: '+await ev(()=>__g.mod.BASE.x));
await ev(()=>{const V=__g.mod.BASE,s=__g.mod.baseCS;V.x=20*s;V.yaw=0;__g.mod.DREAM.interact()});await step(2);
ok(await ev(()=>__g.mod.BASE.doorOpen),P+'n4 abrir a porta com a chave');
await h.page.keyboard.down('KeyW');await step(80);await h.page.keyboard.up('KeyW');
ok(await ev(()=>__g.S.mode!=='play'&&__g.S.mode!=='jump'),P+'n4 sair pela porta vence: '+await mode());
await ev(()=>__g.MINI.skip&&__g.MINI.skip());
await night(3);await ev(()=>{const V=__g.mod.BASE;V.M.wait=0;V.M.x=V.x+.3;V.M.z=V.z});await step(5);
ok(await who()==='maestro',P+'n4 o Maestro te pega');
await night(3);await ev(()=>{const V=__g.mod.BASE;V.M.wait=1e9;const q=V.G[0];q.on=true;q.wake=0;q.x=V.x;q.z=V.z+2.2;V.yaw=0});await step(60);
ok(await who()==='convidado',P+'n4 o Convidado anda quando você não olha');
await night(3);await ev(()=>{const V=__g.mod.BASE;V.M.wait=1e9;const q=V.G[0];q.on=true;q.wake=0;q.x=V.x;q.z=V.z-3;V.yaw=0;V.lampOn=true});await step(40);
ok(await ev(()=>__g.S.mode==='play'&&Math.abs(__g.mod.BASE.G[0].z-(__g.mod.BASE.z-3))<.05),P+'n4 olhando, o Convidado fica parado '+await ev(()=>[__g.S.mode,__g.mod.BASE.G[0].z-__g.mod.BASE.z].join()));

/* ---- noite 6 ---- */
const n6=async()=>{await ev(()=>{__g.progress.checkpoint=0});await night(5);await ev(()=>{__g.mod.FIN.next=1e9})};
await n6();ok(await ev(()=>__g.S.set==='final'),P+'n6 abre na última festa');
await ev(()=>__g.mod.finStart('door','L'));await step(95);await ev(()=>__g.mod.FINA.hold('L',true));await step(90);
ok(await ev(()=>__g.S.mode==='play'&&!__g.mod.finP),P+'n6 segurar a porta certa faz ele desistir '+await ev(()=>__g.mod.finP&&__g.mod.finP.state));
await ev(()=>__g.mod.FINA.hold('L',false));
await ev(()=>__g.mod.finStart('mask','L'));await ev(()=>{__g.mod.finP.face='smile';__g.mod.FINA.closeEyes(true)});await step(40);await ev(()=>__g.mod.FINA.closeEyes(false));await step(5);
ok(await ev(()=>__g.S.mode==='play'&&!__g.mod.finP),P+'n6 máscara sorrindo: fechar os olhos');
await ev(()=>__g.mod.finStart('mask','L'));await ev(()=>{__g.mod.finP.face='angry';__g.mod.FINA.lampT()});await step(50);
ok(await ev(()=>__g.S.mode==='play'&&!__g.mod.finP),P+'n6 máscara zangada: lanterna');
await ev(()=>__g.mod.finStart('hands','L'));await step(40);
const hv=await ev(()=>[...document.querySelectorAll('.fnhud .hot')].filter(b=>!b.hidden).map(b=>{const r=b.getBoundingClientRect();return r.left>=-6&&r.right<=innerWidth+6&&r.top>=0&&r.bottom<=innerHeight}));
ok(hv.length>=2&&hv.every(Boolean),P+'n6 botões das mãos visíveis '+JSON.stringify(hv));
await ev(()=>{for(let i=0;i<3;i++){__g.mod.FINA.hitHand(i);__g.mod.FINA.hitHand(i)}});await step(5);
ok(await ev(()=>__g.S.mode==='play'&&!__g.mod.finP),P+'n6 bater nas mãos espanta');
await ev(()=>__g.mod.finStart('candles','L'));await step(10);await ev(()=>{for(let i=0;i<5;i++)__g.mod.FINA.light(i)});await step(2);
ok(await ev(()=>__g.S.mode==='play'&&!__g.mod.finP),P+'n6 acender as velas');
for(const[type,prep]of[['door',0],['candles',0],['hands',0]]){await n6();await ev(t=>__g.mod.finStart(t,'R'),type);await step(260);ok(await who()==='dono',P+'n6 ignorar '+type+' dá susto')}
await n6();await ev(()=>{__g.S.t=__g.S.cfg.dur-.1});await step(40);
ok(await ev(()=>__g.S.mode==='play'),P+'n6 sem o bolo completo, o relógio não vira');
await ev(()=>{const V=__g.mod.FIN;V.given=5;for(let i=0;i<5;i++)__g.mod.FINA.place()});await step(140);
ok(await ev(()=>__g.S.mode!=='play'&&__g.S.mode!=='jump'),P+'n6 cinco fatias às 6h: final verdadeiro, modo '+await mode());
await ev(()=>__g.MINI.skip&&__g.MINI.skip());

/* ---- minigames ---- */
await ev(()=>{__g.showTitle();__g.mod.MI.setManual(true);localStorage.clear();__g.progress.cakes=[0,0,0,0,0]});await step(2);
const run=(n,bot,secs)=>ev(([n,bot,secs])=>{const MI=__g.mod.MI;let done=false;__g.MINI.play(n,()=>{done=true});const f=eval(bot);
  for(let i=0;i<secs*30&&!MI.M.cardOn;i++){MI.tick(1/30);if(!MI.M.result)f(MI,MI.M.g,i)}
  const r={result:MI.M.result,card:MI.M.cardOn,cake:!!__g.progress.cakes[n],txt:document.getElementById('miP').textContent};document.getElementById('miOk').click();r.done=done;return r},[n,bot,secs]);
const BOTS={
 ritmo:s=>`(MI,g)=>{const n=g.notes.find(n=>!n.hit&&Math.abs(n.t-g.t)<.02);if(n&&(${s}||n.kind!==3))MI.M.G.tap(g,n.lane)}`,
 memo:s=>`(MI,g,i)=>{if(${s}&&i<4){const sp=MI.M.G.spider(g);MI.press(sp.x,sp.y)}if(i>5&&i%9===0){const a=g.cards.findIndex(q=>!q.ok&&!q.up);if(a>=0&&g.open.length===0){MI.M.G.flip(g,a);MI.M.G.flip(g,g.cards.findIndex((q,k)=>k!==a&&q.f===g.cards[a].f))}}}`,
 mart:s=>`(MI,g,i)=>{if(${s}&&i<3)MI.M.G.whack(g,4);g.holes.forEach((h,k)=>{if(h.who&&h.who!=='convidado'&&h.up>.5&&!h.hit)MI.M.G.whack(g,k)})}`,
 corre:s=>`(MI,g,i)=>{const G=MI.M.G,px=G.px();const o=g.obs.find(o=>o.x>px&&o.x-px<g.sp*.2);if(o&&g.j===0)G.jump(g);if(${s}){const b=g.ball.find(b=>!b.got&&b.at-g.t<.46&&b.at-g.t>.3);if(b&&g.j===0)G.jump(g);if(g.j===1&&g.vy<60&&g.ball.some(b=>!b.got&&Math.abs(b.at-g.t)<.25))G.jump(g)}}`,
 fogo:s=>`(MI,g)=>{const f=g.fl.slice().sort((a,b)=>b.y-a.y)[0];const P=MI.M.G.port();g.tx=(${s}&&g.pt<25)?P.x:f?f.x:g.x;if(${s}&&g.pt<25)g.heat=0}`};
let k=0;for(const name of Object.keys(BOTS)){
  await ev(n=>{__g.progress.cakes[n]=0},k);
  let r=await run(k,BOTS[name](false),90);ok(r.result==='win'&&!r.cake&&r.card&&r.done&&/Pista/.test(r.txt),P+'mini '+name+' vence sem segredo e mostra pista '+JSON.stringify(r));
  r=await run(k,BOTS[name](true),90);ok(r.cake,P+'mini '+name+' segredo dá o bolo '+JSON.stringify(r));
  r=await run(k,'()=>{}',120);ok(name==='memo'||name==='ritmo'||name==='mart'||name==='fogo'||name==='corre'?r.result==='lose'&&r.done:true,P+'mini '+name+' parado perde '+JSON.stringify(r));
  k++}
ok(await ev(()=>__g.progress.cakes.join('')==='11111'),P+'os 5 bolos ficam salvos');
const errs=h.errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e));ok(!errs.length,P+'sem erros de página '+errs.slice(0,3));
await h.browser.close()}
console.log('passou',passes,'falhou',fails);process.exit(fails?1:0)})();
