
/* ---------- painel de ADM: testar noites, inimigos, sustos e chefão ---------- */
const ADM_N={j:'Jorjão',t:'Teia',q:'Queijinho',e:'Elástico',r:'Retalho',l:'Lume',b:'Bolinhão'};
const ADM_C={j:'#ffd23f',t:'#43e0d0',q:'#ff9a4a',e:'#ffe06a',r:'#4be8ff',l:'#ffd94a',b:'#ff7a1a'};
const ADM_KEYS=['j','t','q','e','r','l','b'];
const ADM_JUMPS=[['jorjao','Jorjão','#ffd23f'],['queijo','Queijinho','#ff9a4a'],['agulha','Agulha','#ff5a6a'],['xereta','Xereta','#ffa070'],['mola','Mola','#ffe23a'],['maestro','Maestro','#b06aff'],['convidado','Convidado','#c8d8ff'],['bolinhao','Bolinhão','#ff7a1a'],['dono','O Dono','#ff3a2a'],['elastico','Elástico','#ffe06a'],['retalho','Retalho','#4be8ff'],['lume','Lume','#ffd94a']];
const admName=who=>(ADM_JUMPS.find(x=>x[0]===who)||[who,who])[1];
const ADM_WHO={jorjao:'j',queijo:'q',elastico:'e',retalho:'r',lume:'l',bolinhao:'b'};
/* parâmetros que completam a noite quando o ADM chama um inimigo que ela não tem */
const ADM_FULL=Object.assign({},NIGHTS[NIGHT_BOSS],{eFirst:[14,22],eGap:[16,26],eRate:.2,rFirst:[18,26],rGap:[16,26],rWatch:[1,2.2,3.4],rWindow:9,rLurk:14,lFirst:[26,38],lGap:[26,40],lStage:2.7,lTaps:5});
const ADM_ST={away:'longe',peek:'espiando',stun:'atordoado',leave:'saindo',attack:'atacando',tamper:'mexendo na câmera',zapped:'chocada',lurk:'à espreita',office:'na sala',dark:'no escuro',off:'fora de campo',intro:'entrando',charge:'investindo',grab:'agarrando a porta',roar:'rugindo',stagger:'cambaleando',retreat:'recuando',dead:'derrubado',idle:'parada',holding:'segurando',slam:'trancada',locked:'trancada'};
const admSt=s=>ADM_ST[s]||s;

/* a configuração da noite vira uma cópia editável e ganha os parâmetros que a noite não tem */
function admCfg(){
  let c=S.cfg;
  if(!c.__adm){c=Object.assign({},c);c.en=Object.assign({},c.en);c.__adm=1;S.cfg=c}
  for(const k in ADM_FULL)if(!(k in c))c[k]=ADM_FULL[k];
  return c;
}
function admSay(m){ADMUI.say(m)}
function admPlay(){if(S.mode==='play')return true;admSay('Comece uma noite primeiro (aba Noites).');return false}
/* controles da noite atual (3, 4 e 6 têm os seus); null = sala de segurança */
function admSA(){const st=SETS[S.set];return(st&&st.adm)||null}
function admOffice(){if(!admPlay())return false;if(admSA()){admSay('Isso é só da sala de segurança (noites 1, 2 e 5).');return false}return true}
function admResetDoor(){Object.assign(S.door,{state:'idle',grip:0,angle:0,lockT:0,by:null});doorPivot.rotation.y=0;closeLock()}

/* devolve um animatrônico ao estado "longe". soft = depois de um susto no modo imortal (o chefão mantém a vida) */
function admResetEnemy(k,soft){
  const c=admCfg(),r=a=>rand(a[0],a[1]);
  if(k==='j'){
    admResetDoor();
    Object.assign(S.J,{node:0,from:0,k:1,walk:0,gripK:0,timer:r(c.jGap)+5,exp:0,cd:0,stall:0,fl:0,flAge:9,boxT:0});
    placeJorjao(0);
  }else if(k==='t'){
    Object.assign(S.T,{state:'away',cam:-1,crack:0,zapT:0,timer:r(c.tFirst)});placeTeia(-1);
  }else if(k==='q'){
    Object.assign(S.Q,{state:'away',timer:r(c.qFirst),t:0,spot:0,exposure:0,ventK:0,reachK:0,at:0,broke:false,fl:0,stunT:0,landed:false});
    S.flashUses=0;for(const p of $('pips').children)p.classList.remove('on');jumpLight.intensity=0;
  }else if(k==='e'){
    Object.assign(S.E,{active:false,k:0,dk:0,lunge:0,stg:0,obs:false,exp:0,gl:0,timer:r(c.eFirst)});
  }else if(k==='r'){
    Object.assign(S.R,{state:'away',cam:-1,watch:0,lurkT:0,dead:0,hold:0,faceK:0,fo:false,gl:0,timer:r(c.rFirst)});
  }else if(k==='l'){
    Object.assign(S.L,{state:'away',stage:0,stageT:0,exp:0,cd:0,gl:0,timer:r(c.lFirst)});
    if(S.dark&&S.B.state!=='dark'){S.admDark=false;blackoutOff()}
  }else if(k==='b'){
    const B=S.B;
    if(S.door.by==='boss')admResetDoor();
    if(S.dark&&(B.state==='dark'||S.admDark)){S.admDark=false;blackoutOff()}
    if(soft&&c.en.b&&B.state!=='off'&&B.state!=='dead'){B.stage=0;bossLurkAgain()}
    else{Object.assign(B,{state:'off',stage:0,gl:0,t:0,dead:0});$('bossBar').hidden=true}
  }
}
function admEnable(k,on){
  const c=admCfg();c.en[k]=on?1:0;
  admResetEnemy(k);
  if(on&&k==='b')bossStart();
}
function admSummon(k){
  if(!admPlay()||S.jump)return;
  const c=admCfg();
  if(!c.en[k])admEnable(k,true);
  /* sem a pausa entre ataques; se outro estiver atacando, este espera a vez */
  ATK.cool=0;const wait=ATK.busyKeys().length>0;
  if(k==='j'){if(S.door.state==='idle')Object.assign(S.J,{node:4,from:4,k:1,timer:.4})}
  else if(k==='t'){if(S.T.state==='away')S.T.timer=0}
  else if(k==='q'){if(S.Q.state==='away')S.Q.timer=0}
  else if(k==='e'){if(!S.E.active)S.E.timer=0}
  else if(k==='r'){if(S.R.state==='away')S.R.timer=0}
  else if(k==='l'){if(S.L.state==='away'&&!S.dark)startLume()}
  else if(k==='b'){if(S.B.state==='off'||S.B.state==='dead')bossStart()}
  admSay(ADM_N[k]+(wait?' chamado: aparece quando o ataque atual acabar.':' chamado.'));
}
/* começa uma noite qualquer, mesmo bloqueada. sand = sem inimigos e relógio parado */
function admClean(){if(MINI.close)MINI.close();if(LORE.closeAll)LORE.closeAll()}
function admStart(n,sand){
  admClean();selNight=n;startNight(n);
  const c=admCfg(),a=admSA();
  if(sand){
    if(a)a.list.forEach(e=>a.setOn(e[0],false));
    else ADM_KEYS.forEach(k=>{c.en[k]=0;admResetEnemy(k)});
    ADM.fzTime=true;
    toast('Modo teste: sem inimigos e relógio parado. Chame os inimigos pelo painel ADM.',false,4200);
  }else ADM.fzTime=false;
  ADMUI.close();
}
/* susto completo; fora de uma noite abre uma sala vazia para mostrar */
function admJump(k){
  const who=k;if(!JUMP_DEF[who]||S.mode==='jump')return;
  if(S.mode!=='play')admStart(Math.max(0,Math.min(NIGHTS.length-1,selNight)),true);
  ADMUI.close();
  jumpscare(who,!ADM.real);
}
/* fim de um susto de prévia ou do modo imortal: o jogo continua */
function admEndPreview(){
  const j=S.jump;if(!j)return;
  S.jump=null;S.mode='play';
  jumpLight.intensity=0;S.shake=0;cineReset();ambient(true);
  const a=admSA();
  if(a){JUMP_DEF[j.who].m().group.visible=false;a.resume()}
  else{
    const k=ADM_WHO[j.who];
    if(k)admResetEnemy(k,true);
    else JUMP_DEF[j.who].m().group.visible=false;/* personagem de outra noite mostrado na sala */
    placeTeia(S.T.state==='tamper'||S.T.state==='zapped'?S.T.cam:-1);
  }
  for(const x in cache)delete cache[x];
  if(ADM.god)toast('Imortal: '+admName(j.who)+' te pegaria. O jogo continua.',true,3200);
}
function admBoss(a){
  if(!admPlay())return;
  if(admSA()){admSay('O chefão só aparece na sala de segurança (noites 1, 2 e 5).');return}
  const B=S.B,c=admCfg();
  if(a==='start'){c.en.b=1;admResetEnemy('b');bossStart();admSay('Chefão em campo.');return}
  if(a==='stop'){c.en.b=0;admResetEnemy('b');admSay('Chefão fora de campo.');return}
  if(B.state==='off'||B.state==='dead'){admSay('O chefão não está em campo. Use Iniciar chefão.');return}
  if(a==='hit10')bossDamage(10);
  else if(a==='hit25')bossDamage(25);
  else if(a==='kill')bossDamage(B.max);
  else if(a==='full'){B.hp=B.max;B.phase=1;$('bossHp').style.width='100%'}
  else if(a==='p1'){B.hp=B.max;B.phase=1;$('bossHp').style.width='100%'}
  else if(a==='p2'||a==='p3'){const p=a==='p2'?2:3;B.phase=p-1;B.hp=B.max*(p===2?.55:.25);bossDamage(0)}
  else{
    /* um ataque novo desfaz o que estava em andamento */
    if(S.dark)blackoutOff();S.admDark=false;
    if(S.door.by==='boss')admResetDoor();
    if(a==='roar')bossRoar();
    else if(a==='charge')bossCharge();
    else if(a==='dark')bossDark();
    else if(a==='lurk')bossLurkAgain();
  }
}
function admTime(v){
  if(!admPlay())return;
  const d=S.cfg.dur;
  S.t=v==='end'?d-4:d*(+v)/6;
}
function admFixFlash(){
  S.flashBroken=false;S.flashUses=0;
  for(const p of $('pips').children)p.classList.remove('on');
  $('flashInfo').classList.remove('broken');$('flashLbl').textContent='Lanterna';
}
function admLore(unlock){
  const d={f:{},s:{}};
  if(unlock){LORE._dbg.fr.forEach(f=>{d.f[f.id]=1});[0,1,2].forEach(n=>{d.s[n]=1})}
  const sv=LORE._dbg.save();sv.f=d.f;sv.s=d.s;
  try{localStorage.setItem('madrugada-na-bolinha-lore',JSON.stringify(d))}catch(e){}
  refreshLore();
}
function admLoreGame(n){
  if(S.mode!=='title')showTitle();
  ADMUI.close();
  if(n<0)LORE.openArchive();else LORE.play(n,()=>{refreshLore()});
}
function admStatus(k){
  const en=S.cfg.en;if(!en[k])return'desligado';
  if(k==='j')return S.door.state==='holding'&&S.door.by!=='boss'?'segurando a porta '+Math.round(S.door.grip*100)+'%':'nó '+S.J.node+' ('+J_NODES[S.J.node].room+')';
  if(k==='t')return S.T.state==='away'?'longe':admSt(S.T.state)+' · cam '+(S.T.cam+1);
  if(k==='q')return admSt(S.Q.state);
  if(k==='e')return S.E.active?'estágio '+S.E.k.toFixed(1)+(S.E.obs?' (visto)':''):'longe';
  if(k==='r')return S.R.state==='away'?'longe':admSt(S.R.state)+' · cam '+(S.R.cam+1)+' · olhar '+S.R.watch.toFixed(1);
  if(k==='l')return S.L.state==='dark'?'no escuro · estágio '+S.L.stage:'longe';
  return S.B.state==='off'?'fora de campo':admSt(S.B.state)+' · vida '+Math.round(S.B.hp)+'/'+S.B.max+' · fase '+S.B.phase;
}

const ADMUI=(()=>{
  const css=`
.adm{position:absolute;z-index:90;top:0;right:0;bottom:0;width:min(400px,100%);display:flex;flex-direction:column;background:rgba(7,9,14,.95);border-left:2px solid var(--cyan);box-shadow:-12px 0 40px rgba(0,0,0,.55);font-family:var(--mono);font-size:.8rem;color:var(--ink);padding-top:env(safe-area-inset-top,0px);touch-action:manipulation}
.adm[hidden]{display:none!important}
.adm *{box-sizing:border-box}
.adm-h{display:flex;align-items:center;gap:8px;padding:8px max(12px,env(safe-area-inset-right,0px)) 8px 12px;border-bottom:1px solid var(--line)}
.adm-h b{font-family:var(--display);font-weight:400;font-size:1.15rem;letter-spacing:.06em;color:var(--cyan)}
.adm-h .tag{font-size:.62rem;letter-spacing:.14em;text-transform:uppercase;color:var(--amber);border:1px solid var(--amber);border-radius:5px;padding:1px 6px}
.adm-h .x{margin-left:auto}
.adm-q{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;padding:8px max(12px,env(safe-area-inset-right,0px)) 8px 12px;border-bottom:1px solid var(--line)}
.adm-t{display:flex;flex-wrap:wrap;gap:2px;padding:6px max(12px,env(safe-area-inset-right,0px)) 0 12px;overflow-x:auto;border-bottom:1px solid var(--line);flex:none}
.adm-t button{font:inherit;font-size:.78rem;letter-spacing:.06em;color:var(--dim);background:none;border:0;border-bottom:3px solid transparent;padding:8px 9px;cursor:pointer;white-space:nowrap;touch-action:manipulation}
.adm-t button[aria-selected="true"]{color:var(--cyan);border-bottom-color:var(--cyan)}
.adm-t button:focus-visible,.ab:focus-visible,.adm summary:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
.adm-b{flex:1;min-height:0;overflow:auto;padding:12px max(12px,env(safe-area-inset-right,0px)) 12px 12px;touch-action:pan-y;overscroll-behavior:contain}
.adm-b[hidden],.adm-p[hidden]{display:none}
.adm-s{margin:0 0 16px}
.adm-s h4{margin:0 0 6px;font-weight:400;font-size:.66rem;letter-spacing:.16em;text-transform:uppercase;color:var(--dim)}
.adm .g1,.adm .g2,.adm .g3,.adm .g4,.adm .g5{display:grid;gap:6px;margin-bottom:6px}
.adm .g1{grid-template-columns:1fr}.adm .g2{grid-template-columns:repeat(2,1fr)}.adm .g3{grid-template-columns:repeat(3,1fr)}.adm .g4{grid-template-columns:repeat(4,1fr)}.adm .g5{grid-template-columns:repeat(5,1fr)}
.ab{font-family:var(--mono);font-size:.78rem;line-height:1.2;color:var(--ink);background:#10131c;border:1.5px solid var(--line);border-radius:8px;padding:8px 6px;min-height:36px;min-width:0;cursor:pointer;touch-action:manipulation;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;text-align:center}
.ab small{font-size:.62rem;color:var(--dim)}
@media (hover:hover){.ab:hover{border-color:var(--cyan)}}
.ab:active{transform:translateY(1px)}
.ab[aria-pressed="true"]{border-color:var(--ok);color:var(--ok);background:rgba(83,224,160,.1)}
.ab[aria-pressed="true"] small{color:var(--ok)}
.ab.go{border-color:var(--cyan);color:var(--cyan)}
.ab.warn{border-color:var(--warn);color:#ffb0a8}
.ab.x{width:40px;min-height:40px;font-size:1.1rem}
.stage.touch .ab{min-height:44px}
.adm .rd{margin:0 0 8px;padding:6px 8px;border:1px dashed var(--line);border-radius:6px;color:var(--dim);font-size:.74rem;line-height:1.45}
.adm .hint{margin:4px 0 0;color:var(--dim);font-size:.72rem;line-height:1.45}
.adm .en{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;padding:9px 0;border-bottom:1px solid #1b1f2c}
.adm .en .nm{display:flex;flex-direction:column;gap:1px;min-width:0}
.adm .en .nm b{font-family:var(--display);font-weight:400;letter-spacing:.03em;font-size:.95rem}
.adm .en .nm span{color:var(--dim);font-size:.72rem}
.adm .en .eb{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.adm .jl{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.adm .jl .ab{flex-direction:row;justify-content:flex-start;gap:8px;padding:10px;text-align:left}
.adm .jl i{width:10px;height:10px;border-radius:50%;flex:none;background:var(--c);box-shadow:0 0 8px var(--c)}
.adm details{margin:0 0 6px}
.adm summary{cursor:pointer;color:var(--dim);font-size:.74rem;padding:4px 0}
.adm .snd{display:flex;flex-wrap:wrap;gap:5px;padding-top:6px}
.adm .snd .ab{min-height:30px;padding:4px 8px;font-size:.7rem}
.stage.touch .adm .snd .ab{min-height:38px}
.adm-f{flex:none;padding:6px max(12px,env(safe-area-inset-right,0px)) max(6px,env(safe-area-inset-bottom,0px)) 12px;border-top:1px solid var(--line);color:var(--amber);font-size:.74rem;min-height:30px}
.admdbg{position:absolute;z-index:80;left:var(--sl,16px);top:112px;margin:0;padding:5px 8px;font:400 .66rem/1.35 var(--mono);color:#9ff5c8;background:rgba(0,0,0,.62);border:1px solid rgba(83,224,160,.35);border-radius:6px;pointer-events:none;white-space:pre;max-width:calc(100% - 32px);overflow:hidden}
.admdbg[hidden]{display:none}
@media (orientation:portrait){
  .adm{top:auto;left:0;right:0;width:auto;max-height:68%;border-left:0;border-top:2px solid var(--cyan);border-radius:14px 14px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.55);padding-top:0}
  .adm-h,.adm-q,.adm-t,.adm-b,.adm-f{padding-left:max(12px,env(safe-area-inset-left,0px));padding-right:max(12px,env(safe-area-inset-right,0px))}
}
@media (orientation:landscape) and (max-height:520px){
  .adm{width:min(380px,58%)}
  .adm-q{grid-template-columns:repeat(4,1fr)}
  .adm-q .ab{font-size:.68rem;padding:4px}
  .admdbg{top:96px}
}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  const ab=(a,v,l,c)=>'<button type="button" class="ab'+(c?' '+c:'')+'" data-a="'+a+'"'+(v===undefined?'':' data-v="'+v+'"')+'>'+l+'</button>';
  const sec=(t,b)=>'<div class="adm-s"><h4>'+t+'</h4>'+b+'</div>';
  const NN=['Sala','Sala II','Oficina','Sonho','Chefão','Festa'];
  const TABS=[
    ['noites','Noites',
      sec('Começar noite','<div class="g3">'+NN.map((n,i)=>ab('start',i,'N'+(i+1)+'<small>'+n+'</small>')).join('')+'</div><div class="g1">'+ab('tog','sand','Sem inimigos (sandbox)')+'</div><p class="hint">Vale mesmo com a noite bloqueada. No sandbox o relógio fica parado e você chama os inimigos na aba Inimigos.</p>')
      +sec('Relógio','<div class="rd" data-rd="clock"></div><div class="g3">'+['12 AM','1 AM','2 AM','3 AM','4 AM','5 AM'].map((h,i)=>ab('time',i,h)).join('')+'</div><div class="g2">'+ab('time','end','Pular para 5:56')+ab('win','','Vencer a noite','go')+'</div><div class="g5">'+[.5,1,2,4,8].map(s=>ab('speed',s,'×'+s)).join('')+'</div><p class="hint">Na noite 4, chegar às 6 AM sem fugir é derrota.</p>')
      +sec('Progresso','<div class="g2">'+ab('unlock','','Liberar tudo')+ab('resetProg','','Resetar progresso','warn')+ab('noCakes','','Zerar bolos','warn')+ab('noCp','','Apagar save das 5 AM','warn')+'</div><p class="hint">Liberar tudo abre as 6 noites e dá os 5 bolos.</p>')
      +sec('Minigames dos bolos','<div class="g3">'+['Ritmo','Memória','Martelo','Corrida','Fogo'].map((n,i)=>ab('mini',i,n)).join('')+'</div>')
      +sec('Finais','<div class="g3">'+ab('fim','normal','Normal')+ab('fim','unlock','Libera noite 6')+ab('fim','true','Verdadeiro')+'</div>')
      +sec('Lore','<div class="g4">'+ab('lore',0,'Lore 1')+ab('lore',1,'Lore 2')+ab('lore',2,'Lore 3')+ab('lore',-1,'Arquivos')+'</div><div class="g2">'+ab('loreAll','','Liberar arquivos')+ab('loreClear','','Apagar arquivos','warn')+'</div><p class="hint">Minigames e finais abrem pelo menu: uma noite em andamento é encerrada.</p>')
      +sec('Sair','<div class="g1">'+ab('menu','','Voltar ao menu')+'</div>')],
    ['inimigos','Inimigos','<div id="admEn"></div>'],
    ['chefao','Chefão',
      sec('Estado','<div class="rd" data-rd="boss"></div>')
      +sec('Em campo','<div class="g2">'+ab('boss','start','Iniciar chefão','go')+ab('boss','stop','Tirar de campo')+'</div>')
      +sec('Vida e fases','<div class="g4">'+ab('boss','hit10','−10')+ab('boss','hit25','−25')+ab('boss','full','Cheia')+ab('boss','kill','Matar','warn')+'</div><div class="g3">'+ab('boss','p1','Fase 1')+ab('boss','p2','Fase 2')+ab('boss','p3','Fase 3')+'</div>')
      +sec('Ataques','<div class="g2">'+ab('boss','roar','Rugido')+ab('boss','charge','Investida')+ab('boss','dark','Apagão')+ab('boss','lurk','Voltar a rondar')+'</div><p class="hint">Rugido: lanterna na boca ou esconder. Investida: trinco da porta. Apagão: disjuntor e lanterna nos olhos.</p>')],
    ['sustos','Sustos',
      sec('Jumpscares','<div class="jl">'+ADM_JUMPS.map(x=>'<button type="button" class="ab" style="--c:'+x[2]+'" data-a="jump" data-v="'+x[0]+'"><i></i>'+x[1]+'</button>').join('')+'</div><p class="hint">Toca o susto inteiro e o jogo continua. Fora de uma noite, abre uma sala vazia só para mostrar. A Teia não tem susto: ela quebra câmeras.</p>')
      +sec('Opções','<div class="g1">'+ab('tog','real','O susto termina a noite (tela de derrota)')+'</div><p class="hint">Com Imortal ligado o jogo continua mesmo assim, a não ser que esta opção esteja ligada.</p>')],
    ['gfx','Gráficos',
      sec('Qualidade','<div class="g4">'+Object.keys(FX.levels).map(k=>ab('gfxq',k,FX.levels[k])).join('')+'</div><p class="hint">No Auto o jogo baixa a qualidade sozinho se começar a travar.</p>')
      +sec('Efeitos (ligue e desligue para comparar)','<div class="g2">'+Object.keys(FX.names).map(k=>ab('gfx',k,FX.names[k])).join('')+'</div>')],
    ['sala','Sala',
      sec('Equipamentos','<div class="g2">'+ab('fixFlash','','Consertar lanterna')+ab('flash','','Ligar/desligar lanterna')+ab('charge','','Recarregar choque')+ab('fixCams','','Consertar câmeras')+ab('breakCam','','Quebrar câmera atual')+ab('hideT','','Esconder/sair')+'</div>')
      +sec('Luz e energia','<div class="g2">'+ab('dark','','Apagão de teste')+ab('brk','','Disjuntor +1')+ab('flick','','Piscar a luz')+ab('amb','','Evento aleatório')+'</div><p class="hint">O apagão de teste termina com o disjuntor cheio (tecla B) ou apertando de novo.</p>')
      +sec('Depuração','<div class="g1">'+ab('tog','dbg','Mostrar info na tela')+'</div>')
      +sec('Sons','<details><summary>Ouvir cada som</summary><div class="snd" id="admSnd"></div></details>')]
  ];
  const el=document.createElement('aside');
  el.className='adm';el.id='adm';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','Painel de ADM');
  el.innerHTML='<div class="adm-h"><b>ADM</b><span class="tag">modo teste</span>'+ab('close','','×','x')+'</div>'
    +'<div class="adm-q">'+ab('tog','god','Imortal')+ab('tog','hold','Congelar ao abrir')+ab('tog','fzTime','Parar relógio')+ab('tog','fzEn','Parar inimigos')+'</div>'
    +'<div class="adm-t" role="tablist">'+TABS.map(t=>'<button type="button" role="tab" data-a="tab" data-v="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>'
    +TABS.map(t=>'<div class="adm-b" role="tabpanel" data-p="'+t[0]+'" hidden>'+t[2]+'</div>').join('')
    +'<div class="adm-f" id="admMsg" aria-live="polite">Pronto.</div>';
  stage.appendChild(el);
  FX.set&&FX.set(FX.state().mode);
  const dbg=document.createElement('pre');dbg.className='admdbg';dbg.hidden=true;dbg.setAttribute('aria-hidden','true');stage.appendChild(dbg);
  const msg=el.querySelector('#admMsg');
  let tab='noites';

  /* lista de sons */
  const snd=el.querySelector('#admSnd');
  Object.keys(SFX).filter(f=>typeof SFX[f]==='function').forEach(f=>{snd.insertAdjacentHTML('beforeend',ab('snd',f,f))});

  let enFor=null;
  function renderEn(){
    const a=admSA(),key=a?S.set:'office';
    if(key===enFor)return;enFor=key;
    const list=a?a.list:ADM_KEYS.map(k=>[k,ADM_N[k],ADM_C[k]]);
    el.querySelector('#admEn').innerHTML='<p class="hint" style="margin:0 0 4px">'+(a?a.title:'Sala de segurança (noites 1, 2 e 5). As noites 3, 4 e 6 mostram os personagens delas quando começam.')+'</p>'
      +list.map(e=>'<div class="en"><div class="nm"><b style="color:'+e[2]+'">'+e[1]+'</b><span data-st="'+e[0]+'"></span></div><div class="eb">'+ab('on',e[0],'Ligado')+ab('call',e[0],'Chamar','go')+ab('rst',e[0],'Resetar')+'</div></div>').join('')
      +'<div class="adm-s" style="margin-top:12px"><h4>Todos</h4><div class="g3">'+ab('allOn','','Ligar todos')+ab('allOff','','Desligar todos')+ab('allRst','','Resetar todos')+'</div><p class="hint">Chamar liga o inimigo se ele estiver desligado e faz ele aparecer agora. Feche o painel para ver.</p></div>'
      +(a?sec('Atalhos da noite','<div class="g2">'+a.tools.map(t=>ab('tool',t[0],t[1])).join('')+'</div>'):'');
  }
  const enName=(a,v)=>(a.list.find(e=>e[0]===v)||[v,v])[1];
  function setTab(t){
    tab=t;
    el.querySelectorAll('.adm-t button').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===t?'true':'false'));
    el.querySelectorAll('.adm-b').forEach(p=>{p.hidden=p.dataset.p!==t});
    refresh();
  }
  function say(m){msg.textContent=m}
  function open(t){
    ADM.open=true;el.hidden=false;if(t)tab=t;setTab(tab);
  }
  function close(){ADM.open=false;el.hidden=true}
  function toggle(){ADM.open?close():open()}

  const ACT={
    tab:v=>setTab(v),
    close:()=>close(),
    gfxq:v=>{FX.set(v);say('Gráficos: '+FX.levels[v]+'.')},
    gfx:v=>{say(FX.names[v]+(FX.toggle(v)?': ligado.':': desligado.'))},
    tog:v=>{ADM[v]=!ADM[v];if(v==='dbg'){dbg.hidden=!ADM.dbg;if(ADM.dbg)dbg.textContent=dbgText()}
      say(({god:'Imortal',hold:'Congelar ao abrir',fzTime:'Relógio parado',fzEn:'Inimigos parados',sand:'Sandbox',real:'Susto termina a noite',dbg:'Info na tela'})[v]+(ADM[v]?': ligado.':': desligado.'))},
    start:v=>{admStart(+v,ADM.sand);},
    time:v=>{admTime(v);if(S.mode==='play')say('Relógio: '+fmtClock()+'.')},
    win:()=>{if(admPlay())win()},
    speed:v=>{ADM.speed=+v;say('Velocidade ×'+v+'.')},
    unlock:()=>{progress.unlocked=NIGHT_BOSS+1;progress.beat5=1;progress.cakes=[1,1,1,1,1];writeSave(progress);refreshNights();say('6 noites liberadas, com os 5 bolos.')},
    resetProg:()=>{progress.unlocked=1;delete progress.boss;delete progress.beat5;delete progress.trueEnd;progress.checkpoint=0;progress.cakes=[0,0,0,0,0];writeSave(progress);selNight=0;refreshNights();say('Progresso resetado: só a noite 1.')},
    loreAll:()=>{admLore(true);say('Todos os arquivos liberados.')},
    loreClear:()=>{admLore(false);say('Arquivos apagados.')},
    lore:v=>admLoreGame(+v),
    mini:v=>{admClean();showTitle();close();MINI.play(+v,()=>{refreshNights()})},
    fim:v=>{admClean();showTitle();close();MINI.ending(v,()=>{refreshNights()})},
    noCakes:()=>{progress.cakes=[0,0,0,0,0];writeSave(progress);refreshNights();say('Bolos zerados.')},
    noCp:()=>{progress.checkpoint=0;writeSave(progress);say('Save das 5 AM apagado.')},
    tool:v=>{const a=admSA();if(a&&admPlay()&&!S.jump)say(a.tool(v))},
    menu:()=>{close();admClean();showTitle()},
    on:v=>{const a=admSA();if(a){if(!admPlay()||S.jump)return;a.setOn(v,!a.isOn(v));say(enName(a,v)+(a.isOn(v)?': ligado.':': desligado.'));return}
      const c=admCfg();admEnable(v,!c.en[v]);say(ADM_N[v]+(c.en[v]?' ligado.':' desligado.'))},
    call:v=>{const a=admSA();if(a){if(!admPlay()||S.jump)return;a.call(v);say(enName(a,v)+': chamado.');return}admSummon(v)},
    rst:v=>{const a=admSA();if(a){if(!admPlay()||S.jump)return;a.reset(v);say(enName(a,v)+': resetado.');return}admResetEnemy(v);say(ADM_N[v]+' resetado.')},
    allOn:()=>{const a=admSA();if(a){if(!admPlay()||S.jump)return;a.list.forEach(e=>a.setOn(e[0],true))}else ADM_KEYS.forEach(k=>admEnable(k,true));say('Todos ligados.')},
    allOff:()=>{const a=admSA();if(a){if(!admPlay()||S.jump)return;a.list.forEach(e=>a.setOn(e[0],false))}else ADM_KEYS.forEach(k=>admEnable(k,false));say('Todos desligados.')},
    allRst:()=>{const a=admSA();if(a){if(!admPlay()||S.jump)return;a.list.forEach(e=>a.reset(e[0]))}else ADM_KEYS.forEach(k=>admResetEnemy(k));say('Todos resetados.')},
    boss:v=>admBoss(v),
    jump:v=>admJump(v),
    fixFlash:()=>{admFixFlash();say('Lanterna consertada.')},
    flash:()=>{if(admOffice())toggleLight()},
    charge:()=>{S.shock.charge=1;say('Choque carregado.')},
    fixCams:()=>{S.cams.forEach(c=>{c.broken=false;c.rebooting=false;c.reboot=0});say('Câmeras consertadas.')},
    breakCam:()=>{if(admOffice()){S.cams[S.camIdx].broken=true;say('Câmera '+(S.camIdx+1)+' quebrada.')}},
    hideT:()=>{if(admOffice())toggleHide()},
    dark:()=>{
      if(!admOffice())return;
      if(S.dark){S.admDark=false;blackoutOff();say('Luz de volta.')}
      else{S.admDark=true;S.brkNeed=5;blackoutOn('Apagão de teste: aperte o disjuntor (B).');say('Apagão ligado.')}
    },
    brk:()=>{if(admOffice()){if(S.dark)breakerTap();else say('Sem apagão: nada para consertar.')}},
    flick:()=>{if(admOffice()){S.flick=1;SFX.glitch()}},
    amb:()=>{if(admOffice()){ambientEvent();say('Evento de ambiente tocado.')}},
    snd:v=>{initAudio();try{SFX[v](0)}catch(e){say('Som '+v+' precisa de argumentos.')}}
  };
  el.addEventListener('click',e=>{
    const b=e.target.closest('[data-a]');if(!b||!el.contains(b))return;
    const f=ACT[b.dataset.a];if(f)f(b.dataset.v);
    if(b.tagName==='BUTTON'&&b.dataset.a!=='tab')b.blur();
    refresh();
  });
  /* o painel não mexe na câmera nem na mira do jogo */
  ['pointerdown','pointermove','pointerup','pointercancel'].forEach(t=>el.addEventListener(t,e=>e.stopPropagation()));

  const setP=(sel,on)=>{const b=el.querySelector(sel);if(b)b.setAttribute('aria-pressed',on?'true':'false')};
  function refresh(){
    ['god','hold','fzTime','fzEn','sand','real','dbg'].forEach(k=>setP('[data-a="tog"][data-v="'+k+'"]',ADM[k]));
    [.5,1,2,4,8].forEach(s=>setP('[data-a="speed"][data-v="'+s+'"]',ADM.speed===s));
    for(let i=0;i<NIGHTS.length;i++)setP('[data-a="start"][data-v="'+i+'"]',S.mode==='play'&&S.night===i);
    if(tab==='inimigos'){
      renderEn();
      const a=admSA();
      (a?a.list.map(e=>e[0]):ADM_KEYS).forEach(k=>{
        const on=a?a.isOn(k):!!S.cfg.en[k];
        const s=el.querySelector('[data-st="'+k+'"]');if(s)s.textContent=a?(on?a.status(k):'desligado'):admStatus(k);
        const b=el.querySelector('[data-a="on"][data-v="'+k+'"]');
        if(b){b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'Ligado':'Desligado'}
      });
    }
    if(tab==='noites'){
      const r=el.querySelector('[data-rd="clock"]');
      if(r)r.textContent=S.mode==='play'||S.mode==='jump'?'Noite '+(S.night+1)+' · '+fmtClock()+' · '+S.t.toFixed(0)+' de '+S.cfg.dur+' s'+(ADM.fzTime?' · parado':''):'Nenhuma noite em andamento.';
    }
    if(tab==='chefao'){
      const r=el.querySelector('[data-rd="boss"]');
      if(r){const B=S.B;r.textContent=B.state==='off'?'Fora de campo.':admSt(B.state)+' · vida '+Math.round(B.hp)+' de '+B.max+' · fase '+B.phase}
    }
  }

  let fpsN=0,fpsT=0,fps=0,uiT=0;
  function dbgText(){
    const J=S.J,Q=S.Q,T=S.T,E=S.E,R=S.R,L=S.L,B=S.B,en=S.cfg.en,f=(k,s)=>en[k]?s:'('+ADM_N[k]+' off)';
    const ri=renderer.info&&renderer.info.render,a=admSA();
    if(a)return['FPS '+fps+(ri?' · '+ri.calls+' chamadas · '+Math.round(ri.triangles/1000)+'k tri':''),
      'Noite '+(S.night+1)+' · '+S.t.toFixed(0)+'/'+S.cfg.dur+'s · '+S.mode+(ADM.god?' · IMORTAL':'')+(ADM.fzTime?' · RELÓGIO PARADO':'')+(ADM.fzEn?' · INIMIGOS PARADOS':''),
      a.info()].concat(a.list.map(e=>e[1]+': '+(a.isOn(e[0])?a.status(e[0]):'off')),['vel ×'+ADM.speed]).join('\n');
    return[
      'FPS '+fps+(ri?' · '+ri.calls+' chamadas · '+Math.round(ri.triangles/1000)+'k tri':''),
      'Noite '+(S.night+1)+' · '+S.t.toFixed(0)+'/'+S.cfg.dur+'s · '+S.mode+(ADM.god?' · IMORTAL':'')+(ADM.fzTime?' · RELÓGIO PARADO':'')+(ADM.fzEn?' · INIMIGOS PARADOS':''),
      f('j','Jorjão nó '+J.node+' '+admSt(S.door.state)+' '+S.door.grip.toFixed(2)),
      f('q','Queijinho '+admSt(Q.state)+' '+(Q.spot||0).toFixed(1))+' · '+f('t','Teia '+admSt(T.state)+' '+T.crack.toFixed(2)),
      f('e','Elástico '+(E.active?E.k.toFixed(1):'-'))+' · '+f('r','Retalho '+admSt(R.state)+' '+R.watch.toFixed(1)),
      f('l','Lume '+admSt(L.state)+' '+L.stage)+' · '+f('b','Bolinhão '+admSt(B.state)+' '+Math.round(B.hp)),
      'tensão '+S.tension.toFixed(2)+' · escuro '+S.darkK.toFixed(2)+' · vel ×'+ADM.speed
    ].join('\n');
  }
  function frame(now){
    fpsN++;if(!fpsT)fpsT=now;
    if(now-fpsT>=500){fps=Math.round(fpsN*1000/(now-fpsT));fpsN=0;fpsT=now}
    if(now-uiT>=250){uiT=now;if(ADM.dbg)dbg.textContent=dbgText();if(ADM.open)refresh()}
  }

  /* abrir e fechar: botões, tecla ` ou F2, Esc fecha */
  $('btnAdm').addEventListener('click',e=>{toggle();e.currentTarget.blur()});
  $('btnAdmHud').addEventListener('click',e=>{toggle();e.currentTarget.blur()});
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.code;
    if(k==='Backquote'||k==='F2'){e.preventDefault();e.stopPropagation();toggle();return}
    if(!ADM.open)return;
    if(k==='Escape'){e.preventDefault();e.stopPropagation();close();return}
    /* teclas digitadas dentro do painel não viram comandos do jogo */
    if(e.target&&e.target.closest&&e.target.closest('#adm'))e.stopPropagation();
  },true);

  setTab('noites');
  return{open,close,toggle,say,refresh,frame,setTab,dbgText};
})();
function admFrame(now){ADMUI.frame(now)}
