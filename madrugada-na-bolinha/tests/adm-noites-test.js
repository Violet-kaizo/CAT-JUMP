/* painel de ADM nas noites 3, 4 e 6 (three.js real, render desligado). uso: node adm-noites-test.js */
const {boot}=require('./r3d');
let fails=0,passes=0;const ok=(c,m)=>{if(c)passes++;else{fails++;console.log('FAIL '+m)}};
const A=(a,v)=>'#adm [data-a="'+a+'"]'+(v===undefined?'':'[data-v="'+v+'"]');
(async()=>{for(const vp of[{width:844,height:390},{width:390,height:844}]){
const h=await boot(vp);const{page,ev,step}=h;const P=vp.width>vp.height?'[deitado] ':'[em pé] ';
await step(3);await ev(()=>{__g.renderer.render=()=>{}});
const click=async s=>{const at=new Error().stack.split('\n').slice(1,8).join(' ').match(/test\.js:\d+/g);try{await page.tap(s,{timeout:5000})}catch(e){console.log('CLICK',s,at,JSON.stringify(await ev(()=>({m:__g.S.mode,o:__g.ADM.open,set:__g.S.set,n:__g.S.night,t:__g.S.t}))));throw e}};
const open=async t=>{if(!await ev(()=>__g.ADM.open))await click(await ev(()=>__g.S.mode==='title')?'#btnAdm':'#btnAdmHud');await click(A('tab',t))};
const shut=async()=>{if(await ev(()=>__g.ADM.open))await click(A('close'))};
const start=async i=>{await ev(()=>{__g.MINI.close();__g.showTitle()});await step(2);await open('noites');await click(A('start',i));await step(3)};
const until=async(f,max)=>{for(let n=0;n<max;n+=10){if(await ev(f))return true;await step(10)}return false};
const inScene=()=>ev(()=>{const s=__g.SETS[__g.S.set].scene;return __g.ALL_MODELS.filter(m=>m.group.visible).every(m=>m.group.parent===s)});

const CASES=[
  {i:2,set:'service',names:'Agulha,Xereta,Mola',calls:[['agulha','agulha'],['xereta','xereta'],['mola','mola']]},
  {i:3,set:'basement',names:'Maestro,Convidados',calls:[['maestro','maestro'],['guests','convidado']]},
  {i:5,set:'final',names:'Porta esquerda,Porta direita,Mãos,Máscara sorrindo,Máscara zangada,Apagão das velas',calls:[['doorL','dono'],['doorR','dono'],['hands','dono'],['smile','dono'],['angry','dono'],['candles','dono']]}
];
await ev(()=>{__g.progress.checkpoint=0});
for(const c of CASES){
  const N=P+c.set+' ';
  await ev(()=>{__g.ADM.god=false;__g.ADM.fzTime=false;__g.ADM.fzEn=false;__g.ADM.sand=false});
  await start(c.i);
  ok(await ev(s=>__g.S.mode==='play'&&__g.S.set===s,c.set),N+'começa pelo painel');
  await open('inimigos');
  const names=await ev(()=>[...document.querySelectorAll('#admEn .nm b')].map(b=>b.textContent).join());
  ok(names===c.names,N+'lista '+names);
  await click(A('tog','god'));
  for(const[id,who] of c.calls){
    await open('inimigos');await click(A('allOff'));await click(A('call',id));
    const st=await ev(id=>{__g.ADMUI.refresh();return document.querySelector('#adm [data-st="'+id+'"]').textContent},id);
    await shut();
    if(id==='xereta'){await until(()=>__g.mod.SVC.X.state==='listen'&&__g.mod.SVC.X.t>.5,200);await ev(()=>__g.mod.SVCA.noise())}
    const hit=await until(()=>__g.S.mode==='jump',700);
    const got=hit?await ev(()=>__g.S.jump.who):null;
    ok(got===who,N+'chamar '+id+' ('+st+') ataca: '+got);
    await step(130);
    ok(await ev(s=>__g.S.mode==='play'&&__g.S.set===s,c.set)&&await inScene(),N+id+': imortal volta para a noite com os modelos');
    await step(40);ok(await ev(()=>__g.S.mode==='play'),N+id+': não repete o susto em seguida');
  }
  /* desligar e parar */
  await open('inimigos');await click(A('allOff'));await shut();await step(900);
  ok(await ev(()=>__g.S.mode==='play'),N+'com todos desligados nada ataca');
  await open('inimigos');await click(A('allOn'));await click(A('tog','fzEn'));await shut();
  const snap=()=>ev(()=>{const m=__g.mod;return JSON.stringify([m.SVC&&m.SVC.M&&m.SVC.M.w,m.SVC&&m.SVC.next,m.BASE&&m.BASE.M&&[m.BASE.M.x,m.BASE.M.z],m.FIN&&m.FIN.next])});
  const s0=await snap();await step(60);ok(s0===await snap(),N+'parar inimigos congela');
  await open('inimigos');await click(A('tog','fzEn'));
  /* sustos de todos os personagens dentro desta noite */
  for(const who of ['jorjao','queijo','agulha','xereta','mola','maestro','convidado','bolinhao','dono','elastico','retalho','lume']){
    await open('inimigos');await click(A('allOff'));await click(A('tab','sustos'));await click(A('jump',who));
    const a=await ev(()=>__g.S.mode==='jump'&&__g.S.jump.who);await step(130);
    ok(a===who&&await ev(s=>__g.S.mode==='play'&&__g.S.set===s,c.set)&&await inScene(),N+'susto '+who);
  }
  await open('chefao');await click(A('boss','start'));
  ok(await ev(()=>/sala de segurança/.test(document.getElementById('admMsg').textContent)&&__g.S.B.state==='off'),N+'chefão avisa que é só na sala');
  await click(A('tab','sala'));await click(A('dark'));ok(await ev(()=>!__g.S.dark),N+'apagão da sala não vale aqui');
  await click(A('tog','god'));await shut();
  /* sandbox */
  await ev(()=>{__g.MINI.close();__g.showTitle()});await open('noites');await click(A('tog','sand'));await click(A('start',c.i));await step(1500);
  ok(await ev(()=>__g.S.mode==='play'&&__g.ADM.fzTime),N+'sandbox: 75 s sem ataque');
  await open('inimigos');await click(A('allRst'));
  ok(await ev(()=>/desligado/.test(document.querySelector('#admEn [data-st]').textContent)),N+'sandbox mostra desligado');
  await click(A('tab','noites'));await click(A('tog','sand'));await shut();
}
/* atalhos */
await start(2);await open('inimigos');await click(A('tool','fix'));ok(await ev(()=>__g.mod.SVC.repairs===1),P+'n3 consertar peça');
await click(A('tool','calm'));await click(A('tab','noites'));await click(A('win'));ok(await ev(()=>__g.S.mode==='won'),P+'n3 vencer');
await start(3);await open('inimigos');await click(A('tool','lamps'));ok(await ev(()=>__g.mod.BASE.lights===3&&__g.mod.BASE.keyOn),P+'n4 luzes');
await click(A('tool','key'));ok(await ev(()=>__g.mod.BASE.hasKey),P+'n4 chave');
await click(A('tool','exit'));ok(await ev(()=>__g.mod.BASE.doorOpen),P+'n4 porta');
await shut();await page.keyboard.down('KeyW');const fugiu=await until(()=>__g.S.mode==='won',300);await page.keyboard.up('KeyW');ok(fugiu,P+'n4 andando para a frente vence');
await start(5);await open('inimigos');const g0=await ev(()=>__g.mod.FIN.given);await click(A('tool','slice'));ok(await ev(g=>__g.mod.FIN.given===g+1,g0),P+'n6 fatia');
await click(A('tool','cake'));ok(await ev(()=>__g.mod.FIN.placed===5),P+'n6 bolo');
await click(A('tool','five'));ok(await ev(()=>__g.S.t===300),P+'n6 5 AM');
await click(A('tab','noites'));await click(A('time','end'));await shut();ok(await until(()=>__g.S.mode==='won',600),P+'n6 vence com o bolo');
/* progresso, minigames e finais */
await ev(()=>{__g.MINI.close();__g.showTitle()});await open('noites');
await click(A('unlock'));ok(await ev(()=>[0,1,2,3,4,5].every(i=>__g.canPlayNight(i))),P+'liberar tudo abre a noite 6');
await click(A('noCakes'));ok(await ev(()=>__g.cakeCount()===0&&!__g.canPlayNight(5)),P+'zerar bolos');
await ev(()=>{__g.progress.checkpoint=1});await click(A('noCp'));ok(await ev(()=>!__g.progress.checkpoint),P+'apagar save das 5');
for(let i=0;i<5;i++){await open('noites');await click(A('mini',i));await step(2);
  ok(await ev(i=>!__g.ADM.open&&!document.getElementById('ovMini').hidden&&__g.mod.MI.M.n===i,i),P+'minigame '+i+' abre');
  await page.tap('#miSkip');ok(await ev(()=>document.getElementById('ovMini').hidden),P+'minigame '+i+' fecha');}
for(const k of ['normal','unlock','true']){await open('noites');await click(A('fim',k));await step(2);
  ok(await ev(()=>!document.getElementById('ovMini').hidden),P+'final '+k+' abre');await ev(()=>__g.MINI.close());}
await open('noites');await click(A('mini',0));ok(await ev(()=>!document.getElementById('miSkip').hidden),P+'minigame depois de um final tem Pular');await ev(()=>__g.MINI.close());
await open('noites');await click(A('resetProg'));ok(await ev(()=>__g.progress.unlocked===1&&!__g.progress.beat5&&__g.cakeCount()===0),P+'resetar progresso');
const errs=h.errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e));ok(!errs.length,P+'sem erros '+errs.slice(0,3).join(' | '));
await h.browser.close();
}
console.log('passou '+passes+' falhou '+fails);process.exit(fails?1:0)})().catch(e=>{console.error(e.message.slice(0,600));process.exit(2)});
