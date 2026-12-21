
/* ---------- lore: minigames de fim de noite e arquivos ---------- */
const LORE=(()=>{
const KEY='madrugada-na-bolinha-lore';
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* fragmentos da história (7): 3 principais, 3 pistas ocultas, 1 epílogo */
const FR=[
  {id:'n1',kind:'main',night:0,title:'Seis cadeiras',date:'14/03/1987',
   text:'Festa de 1987. A mesa tinha seis cadeiras, e a lista, cinco convidados. Queijinho serviu seis fatias. A sexta ficou intocada no prato, ao lado de um crachá sem nome. Ninguém lembra de ter visto o sexto convidado sair. Seu Osvaldo só repetia: "Já tinha ido embora."',
   hint:'Fim da noite 1. O fliperama dos fundos.'},
  {id:'c1',kind:'clue',night:0,title:'O desenho a giz',date:'sem data',
   text:'Na parede do corredor da festa, um desenho a giz: Queijinho, Jorjão e Teia de mãos dadas com uma figura pequena, sem rosto. Teia ainda tem oito olhos pintados. O olho-câmera só chegaria em 1991. Os três sorriem. A figura pequena, não.',
   hint:'Algo na parede do corredor da festa.'},
  {id:'n2',kind:'main',night:1,title:'A porta da cozinha',date:'1993',
   text:'1993. Incêndio na cozinha. Jorjão fechou a porta e a segurou até alguém mandar abrir. Ninguém mandou. A porta foi trancada por fora com um cadeado e um bilhete: NÃO ABRA. ELE ESTÁ SEGURANDO. Desde então, Jorjão segura todas as portas.',
   hint:'Fim da noite 2. A tela da cozinha.'},
  {id:'c2',kind:'clue',night:1,title:'A chave do vigia',date:'sem data',
   text:'Debaixo da mesa de preparo, uma chave com etiqueta: VIGIA 6. Os registros dizem que houve seis vigias antes de você. Nenhum pediu demissão. Nenhum assinou a saída.',
   hint:'Algo que a cozinha esconde embaixo da mesa.'},
  {id:'n3',kind:'main',night:2,title:'O olho da Teia',date:'última noite de 1993',
   text:'Gravação da última noite de 1993. O vigia está na mesa, de lanterna na mão, e olha para a câmera como quem sabe que alguém assiste. As três silhuetas no corredor só aparecem depois das 06:00. A fita termina aí.',
   hint:'Fim da noite 3. O monitor da Teia.'},
  {id:'c3',kind:'clue',night:2,title:'O crachá riscado',date:'1993',
   text:'No crachá do vigia há um 7 escrito a lápis sobre outro número, apagado. A fita é de 1993. Você é o vigia 7. Mas ele também era.',
   hint:'Um número que foi trocado.'},
  {id:'ep',kind:'epi',night:2,title:'Arquivo da Teia',date:'hoje',
   text:'Vigia 7: se você lê isto, a noite quatro já começou. A Teia guarda tudo o que viu. Os três ainda lembram da sexta cadeira. Falta descobrir quem a ocupa.',
   hint:'Só aparece depois do último sinal.'}
];
const MAIN=['n1','n2','n3'],CLUE=['c1','c2','c3'];
FR.forEach((f,i)=>{f.n=i+1});
const byId={};FR.forEach(f=>{byId[f.id]=f});

const INTRO=[
  {tag:'NOITE 1 CONCLUÍDA',title:'O fliperama dos fundos',text:'Seis da manhã. No fundo do salão, um fliperama liga sozinho. Na tela, uma festa de 1987.'},
  {tag:'NOITE 2 CONCLUÍDA',title:'A tela da cozinha',text:'Seis da manhã. Um monitor velho acende na cozinha. A imagem cheira a fumaça, mesmo sendo só pixels.'},
  {tag:'NOITE 3 CONCLUÍDA',title:'O monitor da Teia',text:'Seis da manhã. Todas as câmeras caem num único sinal, e a imagem se parte em nove pedaços. Alguém quer que você a remonte.'}
];
const THEME=[
  {lt:'#46ff7a',glow:'rgba(70,255,122,.26)'},
  {lt:'#ff9d1e',glow:'rgba(255,157,30,.26)'},
  {lt:'#3ad7ff',glow:'rgba(58,215,255,.26)'}
];

/* ---------- salvamento ---------- */
function readSave(){
  try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');return{f:(d&&d.f)||{},s:(d&&d.s)||{}}}
  catch(e){return{f:{},s:{}}}
}
let save=readSave();
function writeSave(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}
const has=id=>!!save.f[id];
function unlock(id){const nw=!save.f[id];save.f[id]=1;writeSave();return nw}
function found(){return FR.filter(f=>save.f[f.id]).length}
function canReplay(n){return !!(save.s[n]||has(MAIN[n])||progress.unlocked>n+1)}

/* ---------- ajudantes ---------- */
const mk=(cls,tag)=>{const e=document.createElement(tag||'div');if(cls)e.className=cls;return e};
const bleep=(f,d,v,o)=>{try{tone(f,d,Object.assign({type:'square',v:v||.05},o||{}))}catch(e){}};
const thud=()=>{try{noise(.16,{v:.25,hp:60,lp:500})}catch(e){}};

/* ---------- CSS ---------- */
const css=`
.lore-ov{position:absolute;inset:0;z-index:60;background:#010203;display:flex;flex-direction:column;align-items:center;
  padding:max(8px,env(safe-area-inset-top,0px)) var(--sr,16px) max(8px,env(safe-area-inset-bottom,0px)) var(--sl,16px);
  --lc:#46ff7a;--lg:rgba(70,255,122,.26);color:var(--lc);font-family:var(--mono,'Share Tech Mono','Consolas',monospace);overflow:hidden}
.lore-ov[hidden]{display:none!important}
.lore-ov *{box-sizing:border-box}
.lore-head{width:100%;max-width:1000px;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:46px;flex:none;
  font-size:.85rem;letter-spacing:.12em;text-transform:uppercase}
.lore-head span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lore-btn{font:inherit;font-size:.9rem;letter-spacing:.08em;color:var(--lc);background:transparent;border:2px solid var(--lc);border-radius:8px;
  min-height:44px;padding:0 16px;cursor:pointer;touch-action:manipulation;text-transform:uppercase}
.lore-btn:focus-visible{outline:3px solid #fff;outline-offset:3px}
@media (hover:hover){.lore-btn:hover{background:var(--lg)}}
.lore-btn.go{background:var(--lc);color:#020403}
.lore-btn[hidden]{display:none}
.lore-main{flex:1;min-height:0;width:100%;max-width:1000px;display:grid;place-items:center;position:relative;overflow:auto}
.lore-box{position:relative;border:2px solid var(--lc);box-shadow:0 0 26px var(--lg);background:#000;touch-action:none;line-height:0}
.lore-box canvas{display:block;image-rendering:pixelated;image-rendering:crisp-edges;touch-action:none}
.lore-crt{position:absolute;inset:0;pointer-events:none;
  background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,transparent 58%,rgba(0,0,0,.55) 100%)}
.lore-hud{position:absolute;left:3%;top:3%;line-height:1.25;font-size:max(11px,calc(var(--s,3)*4.6px));letter-spacing:.1em;white-space:pre;
  text-shadow:0 0 6px var(--lc);pointer-events:none}
.lore-hud.br{left:auto;right:4%;top:auto;bottom:5%;text-align:right}
.lore-note{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%) rotate(-2deg);max-width:84%;padding:.5em .9em;text-align:center;
  background:#150b02;border:2px solid var(--lc);color:#ffe2a6;line-height:1.3;font-size:max(12px,calc(var(--s,3)*5px));letter-spacing:.06em;
  box-shadow:0 0 18px var(--lg);pointer-events:none}
.lore-foot{width:100%;max-width:1000px;min-height:48px;flex:none;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 14px;
  text-align:center;font-size:.8rem;opacity:.9;padding:4px 0}
.lore-card{width:100%;max-width:640px;margin:auto;padding:20px;border:2px solid var(--lc);background:#030403;box-shadow:0 0 30px var(--lg);line-height:1.5}
.lore-tag{font-size:.75rem;letter-spacing:.2em;opacity:.8;margin-bottom:6px;text-transform:uppercase}
.lore-title{margin:0 0 4px;font-family:var(--display,'Bungee','Impact',sans-serif);font-weight:400;font-size:clamp(1.4rem,5vw,2.1rem);line-height:1.1}
.lore-date{font-size:.8rem;opacity:.7;margin-bottom:12px;letter-spacing:.1em}
.lore-text{font-size:clamp(.95rem,2.5vw,1.12rem);min-height:7.6em;white-space:pre-wrap;margin-bottom:16px}
.lore-text.cur::after{content:"\\2588";margin-left:2px;animation:loreblink .8s steps(2) infinite}
@keyframes loreblink{50%{opacity:0}}
.lore-arch{width:100%;max-width:680px;height:100%;display:flex;flex-direction:column;border:2px solid var(--lc);background:#030403;box-shadow:0 0 30px var(--lg);min-height:0}
.lore-list{flex:1;min-height:0;overflow:auto;padding:12px 14px;display:grid;gap:12px;align-content:start}
.lore-item{border:1px solid var(--lc);padding:10px 12px;line-height:1.45}
.lore-item.lock{opacity:.55;border-style:dashed}
.lore-item h3{margin:0 0 2px;font-family:var(--display,'Bungee','Impact',sans-serif);font-weight:400;font-size:1.05rem;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
.lore-item h3 i{font-style:normal;font-size:.75rem;opacity:.7;letter-spacing:.1em}
.lore-item p{margin:6px 0 0;font-size:.92rem}
.lore-item .lore-btn{margin-top:8px;min-height:44px;font-size:.8rem}
.lore-sum{padding:10px 14px;border-bottom:1px solid var(--lc);font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;display:flex;justify-content:space-between}
@media (max-height:520px){
  .lore-head{min-height:40px}
  .lore-btn{min-height:40px}
  .lore-card{padding:12px 16px}
  .lore-text{min-height:0;font-size:.95rem;margin-bottom:10px}
  .lore-title{font-size:1.25rem}
  .lore-date{margin-bottom:6px}
  .lore-foot{min-height:36px}
}
@media (pointer:coarse){.lore-btn{min-height:46px}}
@media (prefers-reduced-motion:reduce){.lore-text.cur::after{animation:none}}
`;
const styleEl=document.createElement('style');styleEl.textContent=css;document.head.appendChild(styleEl);

/* ---------- fonte de pixels 3x5 ---------- */
const FONT={};
('A=.X.|X.X|XXX|X.X|X.X;B=XX.|X.X|XX.|X.X|XX.;C=.XX|X..|X..|X..|.XX;D=XX.|X.X|X.X|X.X|XX.;E=XXX|X..|XX.|X..|XXX;F=XXX|X..|XX.|X..|X..;'+
 'G=.XX|X..|X.X|X.X|.XX;H=X.X|X.X|XXX|X.X|X.X;I=XXX|.X.|.X.|.X.|XXX;J=..X|..X|..X|X.X|.X.;K=X.X|X.X|XX.|X.X|X.X;L=X..|X..|X..|X..|XXX;'+
 'M=X.X|XXX|XXX|X.X|X.X;N=XX.|X.X|X.X|X.X|X.X;O=.X.|X.X|X.X|X.X|.X.;P=XX.|X.X|XX.|X..|X..;Q=.X.|X.X|X.X|XX.|.XX;R=XX.|X.X|XX.|X.X|X.X;'+
 'S=.XX|X..|.X.|..X|XX.;T=XXX|.X.|.X.|.X.|.X.;U=X.X|X.X|X.X|X.X|XXX;V=X.X|X.X|X.X|.X.|.X.;W=X.X|X.X|XXX|XXX|X.X;X=X.X|X.X|.X.|X.X|X.X;'+
 'Y=X.X|X.X|.X.|.X.|.X.;Z=XXX|..X|.X.|X..|XXX;0=XXX|X.X|X.X|X.X|XXX;1=.X.|XX.|.X.|.X.|XXX;2=XX.|..X|.X.|X..|XXX;3=XX.|..X|.X.|..X|XX.;'+
 '4=X.X|X.X|XXX|..X|..X;5=XXX|X..|XX.|..X|XX.;6=.XX|X..|XXX|X.X|XXX;7=XXX|..X|.X.|.X.|.X.;8=XXX|X.X|XXX|X.X|XXX;9=XXX|X.X|XXX|..X|XX.;'+
 '/=..X|..X|.X.|X..|X..;:=...|.X.|...|.X.|...;-=...|...|XXX|...|...;.=...|...|...|...|.X.;?=XX.|..X|.X.|...|.X.;!=.X.|.X.|.X.|...|.X.')
 .split(';').forEach(d=>{FONT[d[0]]=d.slice(2).split('|')});

/* ---------- estado do motor ---------- */
let root=null,main=null,box=null,cv=null,ctx=null,hudEl=null,noteEl=null,hintEl=null,contBtn=null,skipBtn=null,headTitle=null,foot=null;
let cardEl=null,cTag=null,cTitle=null,cDate=null,cText=null,cBtn=null,archEl=null,archList=null,archSum=null;
let mode='none',cur=null,playing=null,queue=[],qi=0,typer=null,raf=0,lastT=0,listening=false,archReturn=false,ro=null;

const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
function txt(s,x,y,c,sc){
  sc=sc||1;ctx.fillStyle=c;
  for(let i=0;i<s.length;i++){
    const g=FONT[s[i]];if(!g)continue;
    for(let r=0;r<5;r++)for(let q=0;q<3;q++)if(g[r][q]==='X')ctx.fillRect(Math.round(x)+(i*4+q)*sc,Math.round(y)+r*sc,sc,sc);
  }
}
const txtW=(s,sc)=>(s.length*4-1)*(sc||1);

/* ---------- construção do overlay ---------- */
function ensureRoot(){
  if(root)return;
  root=mk('lore-ov');root.id='ovLore';root.hidden=true;
  const head=mk('lore-head');headTitle=mk('',  'span');
  skipBtn=mk('lore-btn','button');skipBtn.type='button';skipBtn.textContent='Pular';
  head.append(headTitle,skipBtn);
  main=mk('lore-main');
  box=mk('lore-box');cv=document.createElement('canvas');cv.width=160;cv.height=90;cv.style.touchAction='none';
  ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
  hudEl=mk('lore-hud');noteEl=mk('lore-note');noteEl.hidden=true;
  box.append(cv,mk('lore-crt'),hudEl,noteEl);
  cardEl=mk('lore-card');cTag=mk('lore-tag');cTitle=mk('lore-title','h2');cDate=mk('lore-date');cText=mk('lore-text');
  cBtn=mk('lore-btn go','button');cBtn.type='button';
  cardEl.append(cTag,cTitle,cDate,cText,cBtn);
  archEl=mk('lore-arch');archSum=mk('lore-sum');archList=mk('lore-list');archEl.append(archSum,archList);
  main.append(box,cardEl,archEl);
  foot=mk('lore-foot');hintEl=mk('','span');contBtn=mk('lore-btn go','button');contBtn.type='button';contBtn.textContent='Continuar';contBtn.hidden=true;
  foot.append(hintEl,contBtn);
  root.append(head,main,foot);
  stage.appendChild(root);
  /* o palco 3D também escuta ponteiro; aqui dentro o jogo é nosso */
  ['pointerdown','pointermove','pointerup','pointercancel'].forEach(t=>root.addEventListener(t,e=>e.stopPropagation()));
  cv.addEventListener('pointerdown',e=>{
    if(!cur||mode!=='game')return;e.preventDefault();
    try{cv.setPointerCapture(e.pointerId)}catch(_){}
    const p=cvPos(e);cur.pointer('down',p[0],p[1]);
  });
  cv.addEventListener('pointermove',e=>{
    if(!cur||mode!=='game')return;
    if(e.pointerType==='mouse'&&!e.buttons)return;
    const p=cvPos(e);cur.pointer('move',p[0],p[1]);
  });
  const up=e=>{if(!cur||mode!=='game')return;const p=cvPos(e);cur.pointer('up',p[0],p[1])};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  skipBtn.addEventListener('click',()=>{
    if(mode==='arch'){closeAll();return}
    finishPlay(false);
  });
  contBtn.addEventListener('click',()=>{if(cur&&cur.ready)cur.done=true});
  cBtn.addEventListener('click',advance);
  if(window.ResizeObserver){ro=new ResizeObserver(fit);ro.observe(main)}
  else addEventListener('resize',fit);
}
function cvPos(e){
  const r=cv.getBoundingClientRect();
  return[(e.clientX-r.left)/Math.max(1,r.width)*160,(e.clientY-r.top)/Math.max(1,r.height)*90];
}
function fit(){
  if(!root||root.hidden||mode!=='game')return;
  const w=main.clientWidth-12,h=main.clientHeight-12;
  let s=Math.max(.5,Math.min(w/160,h/90));
  if(s>=4)s=Math.floor(s);
  cv.style.width=(160*s)+'px';cv.style.height=(90*s)+'px';
  box.style.setProperty('--s',s.toFixed(2));
}

/* ---------- teclado enquanto o overlay existe ---------- */
function onKey(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  e.stopImmediatePropagation();
  const k=e.code,down=e.type==='keydown';
  if(mode==='game'&&cur){
    if(cur.ready&&down&&(k==='Enter'||k==='Space')){e.preventDefault();cur.done=true;return}
    if(cur.key(k,down))e.preventDefault();
    return;
  }
  if(!down)return;
  if(k==='Escape'&&mode==='arch'){e.preventDefault();closeAll();return}
  if((k==='Enter'||k==='Space')&&(mode==='card'||mode==='intro')){
    const ae=document.activeElement;
    if(ae&&ae.tagName==='BUTTON'&&root.contains(ae))return; /* o clique nativo do botão avança */
    e.preventDefault();advance();
  }
}
function listen(on){
  if(on===listening)return;listening=on;
  const f=on?addEventListener:removeEventListener;
  f.call(window,'keydown',onKey,true);f.call(window,'keyup',onKey,true);
}
function startLoop(){
  if(raf)return;lastT=0;
  const loop=now=>{
    raf=requestAnimationFrame(loop);
    if(!lastT)lastT=now;
    const dt=Math.min(.05,Math.max(0,(now-lastT)/1000));lastT=now;
    tick(dt);
  };
  raf=requestAnimationFrame(loop);
}
function stopLoop(){if(raf){cancelAnimationFrame(raf);raf=0}}
function tick(dt){
  if(typer)typer.update(dt);
  if(mode==='game'&&cur){
    cur.update(dt);cur.draw();
    if(hudEl._v!==cur.hud){hudEl._v=cur.hud;hudEl.textContent=cur.hud}
    if(cur.hint!==hintEl._v){hintEl._v=cur.hint;hintEl.textContent=cur.hint}
    const nt=cur.note||'';
    if(noteEl._v!==nt){noteEl._v=nt;noteEl.textContent=nt;noteEl.hidden=!nt}
    contBtn.hidden=!cur.ready;
    if(cur.done&&!cur._handled){cur._handled=true;gameDone()}
  }
}

/* ---------- máquina de escrever ---------- */
function typeInto(el,text){
  el.textContent='';
  const t={i:0,acc:0,done:false,
    update(dt){
      if(t.done)return;
      t.acc+=dt*58;
      const n=Math.min(text.length,Math.floor(t.acc));
      if(n!==t.i){if(n%3===0&&text[n-1]!==' ')bleep(520+(n%5)*40,.02,.015);t.i=n;el.textContent=text.slice(0,n)}
      if(n>=text.length)t.finish();
    },
    finish(){t.i=text.length;el.textContent=text;t.done=true;el.classList.remove('cur')}
  };
  el.classList.add('cur');
  if(RM||LORE.instant)t.finish();
  typer=t;return t;
}

/* ---------- fluxo ---------- */
function setTheme(n){
  const th=THEME[n];
  root.style.setProperty('--lc',th.lt);root.style.setProperty('--lg',th.glow);
}
function view(m){
  mode=m;
  box.hidden=m!=='game';
  cardEl.hidden=!(m==='card'||m==='intro');
  archEl.hidden=m!=='arch';
  foot.hidden=m!=='game';
  skipBtn.hidden=m==='card';
  skipBtn.textContent=m==='arch'?'Fechar':'Pular';
  if(m!=='game'){contBtn.hidden=true}
}
function open(){
  ensureRoot();root.hidden=false;listen(true);startLoop();
}
function close(){
  if(!root)return;
  root.hidden=true;listen(false);stopLoop();
  cur=null;typer=null;mode='none';
  try{if(document.activeElement&&root.contains(document.activeElement))document.activeElement.blur()}catch(e){}
}
function finishPlay(ok){
  const p=playing;playing=null;
  close();
  if(p&&!p.finished){p.finished=true;if(p.done)p.done(ok)}
  if(p&&archReturn){archReturn=false;openArchive()}
}
function showIntro(){
  const n=playing.n,it=INTRO[n];
  setTheme(n);view('intro');
  headTitle.textContent='Arquivo '+(n+1)+' / 3';
  cTag.textContent=it.tag;cTitle.textContent=it.title;cDate.textContent='';
  cBtn.textContent='Jogar';
  typeInto(cText,it.text);
  cBtn.focus();
}
function startGame(){
  const n=playing.n;
  cur=GAMES[n]();
  setTheme(n);view('game');
  headTitle.textContent=(n+1)+' · '+cur.title;hudEl.classList.toggle('br',cur.hudPos==='br');
  hintEl.textContent=cur.hint;hintEl._v=cur.hint;hudEl._v=null;noteEl._v=null;
  typer=null;
  try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}catch(e){}
  fit();
  cur.draw();
}
function gameDone(){
  const n=playing.n;playing.won=true;
  queue=[];
  unlock(MAIN[n]);queue.push({f:byId[MAIN[n]],tag:'Fragmento'});
  if(cur.clue){unlock(CLUE[n]);queue.push({f:byId[CLUE[n]],tag:'Pista oculta'})}
  if(n===2){unlock('ep');queue.push({f:byId.ep,tag:'Epílogo'})}
  qi=0;showCard();
}
function showCard(){
  const q=queue[qi],f=q.f;
  view('card');
  headTitle.textContent='Arquivo '+(playing.n+1)+' / 3';
  cTag.textContent=q.tag+' '+String(f.n).padStart(2,'0')+'/'+FR.length;
  cTitle.textContent=f.title;cDate.textContent=f.date;
  cBtn.textContent=qi===queue.length-1?'Fechar arquivo':'Continuar';
  bleep(f.kind==='clue'?1180:880,.12,.05);
  typeInto(cText,f.text);
  cBtn.focus();
}
function advance(){
  if(mode==='intro'){startGame();return}
  if(mode!=='card')return;
  if(typer&&!typer.done){typer.finish();return}
  if(qi<queue.length-1){qi++;showCard();return}
  finishPlay(true);
}

function play(n,done){
  n=clamp(n|0,0,2);
  if(playing)closeAll();
  save.s[n]=1;writeSave();
  if(LORE.instant){if(done)done(true);return}
  try{initAudio()}catch(e){}
  playing={n,done,finished:false};
  open();showIntro();
}
function openArchive(){
  if(playing)return;
  ensureRoot();open();setTheme(2);view('arch');
  headTitle.textContent='Pizzaria Bolinha';
  archSum.textContent='';
  const a=mk('','span');a.textContent='Arquivos';const b=mk('','span');b.textContent=found()+' / '+FR.length;
  archSum.append(a,b);
  archList.textContent='';
  FR.forEach(f=>{
    const ok=has(f.id);
    const it=mk('lore-item'+(ok?'':' lock'));
    const h=mk('','h3');h.textContent=ok?f.title:'???';
    const num=mk('','i');num.textContent=String(f.n).padStart(2,'0')+(f.kind==='clue'?' · pista':f.kind==='epi'?' · epílogo':'')+(ok&&f.date?' · '+f.date:'');
    h.appendChild(num);it.appendChild(h);
    const p=mk('','p');p.textContent=ok?f.text:f.hint;it.appendChild(p);
    if(f.kind==='main'&&canReplay(f.night)){
      const rb=mk('lore-btn','button');rb.type='button';rb.textContent='Rejogar noite '+(f.night+1);
      rb.addEventListener('click',()=>{close();archReturn=true;play(f.night,null)});
      it.appendChild(rb);
    }
    archList.appendChild(it);
  });
  archList.scrollTop=0;
  skipBtn.focus();
}
function closeAll(){
  const p=playing;
  archReturn=false;
  if(p){playing=null;close();if(!p.finished){p.finished=true;if(p.done)p.done(!!p.won)}return}
  close();
}

/* =====================================================================
   MINIGAME 1 · FESTA DO QUEIJINHO (verde fosfórico)
   ===================================================================== */
function mkMG1(){
  const P={bg:'#020c06',dk:'#0a3a1a',md:'#17803a',lt:'#46ff7a',hi:'#d6ffe2'};
  const FL=70,SPEED=42,STOPX=420,TX=452,SX=30;
  const OB=[{x:110,w:10,h:4},{x:190,w:9,h:7},{x:265,w:10,h:4},{x:340,w:9,h:7}];
  const CAL={x:232,y:20,w:8,h:10};
  const seat=i=>TX+9+i*13;
  const g={pal:P,hud:'',note:'',done:false,clue:false,ready:false,
    title:'Festa do Queijinho',hint:'Toque ou Espaço: pular e entregar as fatias.',
    px:0,y:0,vy:0,t:0,stumble:0,st:'run',n:0,slices:[],kids:[0,0,0,0,0],flick:0,endT:0,msg:'',msgT:0,lastDeliver:-1};
  const camX=()=>g.px-SX;
  function jump(){if(g.st==='run'&&g.y===0&&g.stumble<=0){g.vy=120;g.y=.01;bleep(420,.1,.05,{slide:1.7})}}
  function deliver(){
    if(g.t-g.lastDeliver<.28)return;
    if(g.st==='serve'||g.st==='sixth'){
      const i=g.st==='serve'?g.n:5;
      g.lastDeliver=g.t;
      g.slices.push({i,t:0});bleep(660,.08,.05);
      if(g.st==='serve'){g.n++;if(g.n>=5)g.st='sixth'}
      else g.st='waiting';
    }
  }
  function action(){if(g.st==='run')jump();else deliver()}
  g.pointer=(type,x,y)=>{
    if(type!=='down')return;
    const cx=CAL.x-camX();
    if(!g.clue&&cx>-12&&cx<160&&x>=cx-5&&x<=cx+CAL.w+5&&y>=CAL.y-5&&y<=CAL.y+CAL.h+5){
      g.clue=true;g.msg='PISTA ENCONTRADA';g.msgT=2.6;bleep(1180,.12,.06);bleep(1570,.16,.06,{delay:.1});
      return;
    }
    action();
  };
  g.key=(k,down)=>{
    if(k==='Space'||k==='ArrowUp'||k==='KeyW'||k==='Enter'){if(down)action();return true}
    return false;
  };
  g.update=dt=>{
    g.t+=dt;g.msgT-=dt;
    if(g.st==='run'){
      if(g.stumble>0)g.stumble-=dt;else g.px+=SPEED*dt;
      if(g.y>0||g.vy>0){g.vy-=380*dt;g.y+=g.vy*dt;if(g.y<=0){g.y=0;g.vy=0}}
      for(const o of OB){
        if(g.px+9>o.x&&g.px+3<o.x+o.w&&g.y<o.h-.5&&g.stumble<=0){
          g.stumble=.4;g.px=o.x-34;thud();break;
        }
      }
      if(g.px>=STOPX){g.px=STOPX;g.st='serve'}
    }
    for(let i=g.slices.length-1;i>=0;i--){
      const s=g.slices[i];s.t+=dt/.42;
      if(s.t>=1){
        g.kids[s.i]=.7;g.slices.splice(i,1);bleep(988,.07,.05);bleep(1318,.1,.04,{delay:.06});
        if(s.i===5){g.st='flicker';g.flick=0;try{noise(1.2,{v:.12,hp:200,lp:1800})}catch(e){}}
      }
    }
    for(let i=0;i<5;i++)if(g.kids[i]>0)g.kids[i]-=dt;
    if(g.st==='flicker'){g.flick+=dt;if(g.flick>1.7){g.st='after';g.endT=0}}
    else if(g.st==='after'){g.endT+=dt;if(g.endT>2.4)g.done=true}
    g.hud='FATIAS '+Math.min(g.n,5)+'/5'+(g.msgT>0?'\n'+g.msg:'');
  };
  /* sprites */
  function mouse(x,y,f){
    const a=f?1:0;
    /* rabo */
    R(x-4,y+10,5,1,P.md);R(x-5,y+9,1,1,P.md);R(x-6,y+8,1,1,P.md);
    /* corpo */
    R(x+1,y+6,10,6,P.lt);R(x+2,y+5,8,1,P.lt);R(x+2,y+12,8,1,P.lt);R(x+4,y+8,6,4,P.hi);
    /* cabeça, focinho, olho, orelha */
    R(x+9,y+3,6,6,P.lt);R(x+14,y+5,3,3,P.lt);px(x+17,y+6,P.hi);px(x+12,y+5,P.bg);
    R(x+8,y+3,3,3,P.md);px(x+9,y+4,P.hi);
    /* chapéu de queijo */
    px(x+12,y-2,P.hi);R(x+11,y-1,3,1,P.hi);R(x+10,y,5,1,P.hi);R(x+9,y+1,7,1,P.hi);R(x+8,y+2,9,1,P.hi);
    px(x+11,y,P.dk);px(x+13,y+1,P.dk);px(x+10,y+2,P.dk);px(x+15,y+2,P.dk);
    /* pernas */
    R(x+3,y+13,2,1+a,P.md);R(x+8,y+13,2,2-a,P.md);
  }
  function px(x,y,c){R(x,y,1,1,c)}
  function kid(i,x,cheer){
    const y=(cheer>0?38:40);
    const hc=i%2?P.lt:P.hi;
    px(x,y-4,hc);R(x-1,y-3,3,1,hc);R(x-2,y-2,5,1,hc);
    R(x-2,y-1,5,5,P.lt);px(x-1,y+1,P.bg);px(x+1,y+1,P.bg);R(x-1,y+3,3,1,P.bg);
    R(x-3,y+5,7,9,P.md);
    if(cheer>0){R(x-4,y+2,1,4,P.md);R(x+4,y+2,1,4,P.md)}
  }
  function slice(x,y){R(x-2,y,4,1,P.hi);R(x-1,y-1,2,1,P.hi);px(x,y-2,P.lt)}
  g.draw=()=>{
    const cx=camX(),t=g.t;
    ctx.save();
    R(0,0,160,90,P.bg);
    /* parede */
    for(let k=-1;k<9;k++){const x=k*24-(((cx*.9)%24)+24)%24;R(x,0,1,FL,P.dk)}
    R(0,FL-2,160,2,P.dk);
    /* bandeirinhas */
    for(let k=-1;k<15;k++){
      const x=k*12-(((cx*.5)%12)+12)%12,c=k%2?P.lt:P.md;
      R(x,6,5,1,c);R(x+1,7,3,1,c);R(x+2,8,1,1,c);
    }
    R(0,5,160,1,P.dk);
    /* balões */
    for(let k=0;k<9;k++){
      const wx=60+k*72,sx=wx-cx*.8;
      if(sx<-8||sx>166)continue;
      const c=k%2?P.lt:P.md;
      R(sx,16,5,6,c);R(sx+1,15,3,1,c);R(sx+1,22,3,1,c);px(sx+1,17,P.hi);R(sx+2,23,1,12,P.dk);
    }
    /* calendário (pista) */
    const cxs=CAL.x-cx;
    if(cxs>-12&&cxs<162){
      const blink=g.clue?0:((t*.7)%3<.35?1:0);
      R(cxs,CAL.y,CAL.w,CAL.h,blink?P.hi:P.md);R(cxs,CAL.y,CAL.w,2,blink?P.lt:P.dk);
      R(cxs+1,CAL.y+4,6,1,P.dk);R(cxs+1,CAL.y+6,6,1,P.dk);R(cxs+1,CAL.y+8,3,1,P.dk);
    }
    /* chão */
    R(0,FL,160,20,P.dk);
    for(let k=-1;k<11;k++){const x=k*16-(((cx)%16)+16)%16;R(x,FL,1,20,P.bg)}
    R(0,FL+7,160,1,P.bg);R(0,FL+14,160,1,P.bg);
    R(0,FL,160,1,P.md);
    /* mesa de festa */
    const tx=TX-cx;
    if(tx<165){
      for(let i=0;i<6;i++){
        const sx=seat(i)-cx;
        if(i<5)kid(i,sx,g.kids[i]);
        else{ /* cadeira vazia */
          R(sx-3,40,7,15,P.dk);R(sx-3,40,7,1,P.md);R(sx-3,40,1,15,P.md);R(sx+3,40,1,15,P.md);
        }
      }
      R(tx,54,82,3,P.lt);
      R(tx,57,82,12,P.md);
      for(let k=0;k<41;k++)if(k%2===0)R(tx+k*2,68,2,2,P.md);
      for(let k=0;k<20;k++)R(tx+2+k*4,58,2,1,P.lt);
      for(let i=0;i<6;i++){
        const sx=seat(i)-cx;
        R(sx-3,52,7,2,P.hi);
      }
      /* fatias que já pousaram */
      for(let i=0;i<5;i++)if(g.n>i&&!g.slices.some(s=>s.i===i))slice(seat(i)-cx,51);
      if(g.st==='flicker'||g.st==='after')slice(seat(5)-cx,51);
      /* crachá sem nome */
      const s5=seat(5)-cx;
      R(s5-3,59,7,4,P.hi);R(s5-2,60,5,2,P.bg);
      if(g.st==='flicker'||g.st==='after')txt('?',s5-1,32,P.lt,1);
    }
    /* fatias voando */
    for(const s of g.slices){
      const sx0=SX+14,sy0=FL-14,tx2=seat(s.i)-cx,ty2=51;
      const x=lerp(sx0,tx2,s.t),y=lerp(sy0,ty2,s.t)-Math.sin(s.t*Math.PI)*16;
      slice(x,y);
    }
    /* obstáculos */
    for(const o of OB){
      const sx=o.x-cx;if(sx<-12||sx>165)continue;
      if(o.h<6){R(sx,FL-1,o.w,2,P.lt);R(sx+1,FL-2,o.w-2,1,P.md);px(sx+2,FL-1,P.hi)}
      else{R(sx,FL-o.h,o.w,o.h,P.md);R(sx+1,FL-o.h,o.w-2,2,P.lt);R(sx+1,FL-o.h+3,o.w-2,1,P.dk);R(sx+3,FL-o.h-1,3,1,P.hi)}
    }
    /* Queijinho */
    const run=g.st==='run'&&g.stumble<=0;
    const f=run&&g.y===0?((t*9)|0)%2:0;
    const bob=run&&g.y===0?(((t*9)|0)%2?-1:0):0;
    mouse(SX,FL-15-g.y+bob+(g.stumble>0?1:0),f);
    /* luz piscando */
    if(g.st==='flicker'){
      const on=((g.flick*13)|0)%3!==0&&g.flick<1.45;
      ctx.globalAlpha=on?.25:.9;R(0,0,160,90,'#000');ctx.globalAlpha=1;
    }else if(g.st==='after'){
      const sx=seat(5)-cx;
      ctx.globalAlpha=.9;
      R(0,0,160,34,'#000');R(0,70,160,20,'#000');R(0,34,Math.max(0,sx-16),36,'#000');R(sx+16,34,160,36,'#000');
      ctx.globalAlpha=1;
    }
    ctx.restore();
  };
  return g;
}

/* =====================================================================
   MINIGAME 2 · COZINHA DO JORJÃO (âmbar)
   ===================================================================== */
function mkMG2(){
  const P={bg:'#100702',dk:'#3a1d05',md:'#8c4c0e',lt:'#ff9d1e',hi:'#ffe2a6'};
  const g={pal:P,hud:'',note:'',done:false,clue:false,ready:false,
    title:'Cozinha do Jorjão',hint:'Arraste (ou setas/WASD) para levar as pizzas. Fuja das chamas.',
    x:30,y:46,dir:1,walk:0,carry:false,delivered:0,tx:null,ty:null,keys:{},t:0,st:'play',
    flamesOn:true,kt:0,doorK:0,hold:false,shake:0,flick:0,msg:'',msgT:0,noteT:0,seen:0};
  const FLAMES=[{x:52,ph:0,sp:1.3,amp:27},{x:74,ph:2.2,sp:1.7,amp:24},{x:98,ph:4,sp:1.1,amp:28},{x:119,ph:1,sp:1.5,amp:25}];
  const KEYS={x:80,y:79};
  const flameY=f=>45+Math.sin(g.t*f.sp+f.ph)*f.amp;
  g.flames=()=>FLAMES.map(f=>({x:f.x,y:flameY(f),yNext:45+Math.sin((g.t+.1)*f.sp+f.ph)*f.amp}));
  g.pointer=(type,x,y)=>{
    if(g.st!=='play')return;
    if(type==='down'||type==='move'){g.tx=clamp(x,6,153);g.ty=clamp(y,10,80);g.keys={}}
    if(type==='down'&&!g.clue&&Math.abs(x-KEYS.x)<9&&Math.abs(y-KEYS.y)<7)collect();
  };
  g.key=(k,down)=>{
    const m={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d'}[k];
    if(m){g.keys[m]=down;if(down){g.tx=null;g.ty=null}return true}
    return k==='Space'||k==='Enter';
  };
  function collect(){
    if(g.clue)return;
    g.clue=true;g.msg='PISTA ENCONTRADA';g.msgT=2.6;bleep(1180,.12,.06);bleep(1570,.16,.06,{delay:.1});
  }
  function hit(){
    g.carry=false;g.x=26;g.y=44;g.tx=null;g.ty=null;g.msg='QUEIMOU! VOLTE AO FORNO';g.msgT=1.6;
    bleep(180,.25,.08,{type:'sawtooth',slide:.5});thud();
  }
  g.update=dt=>{
    g.t+=dt;g.msgT-=dt;
    const sp=g.st==='play'?52:56;
    let vx=0,vy=0;
    if(g.st==='play'){
      if(g.keys.l)vx-=1;if(g.keys.r)vx+=1;if(g.keys.u)vy-=1;if(g.keys.d)vy+=1;
      if(!vx&&!vy&&g.tx!==null){
        const dx=g.tx-g.x,dy=g.ty-g.y,d=Math.hypot(dx,dy);
        if(d>1.6){vx=dx/d;vy=dy/d}else{g.tx=null;g.ty=null}
      }
    }else if(g.st==='door'&&!g.hold){
      const dx=81-g.x,dy=22-g.y,d=Math.hypot(dx,dy);
      if(d>1.6){vx=dx/d;vy=dy/d}else{g.hold=true;g.dir=1}
    }
    const m=Math.hypot(vx,vy);
    if(m>0){
      vx/=m;vy/=m;
      g.x=clamp(g.x+vx*sp*dt,6,153);g.y=clamp(g.y+vy*sp*dt,12,81);
      g.walk+=dt*10;if(vx)g.dir=vx>0?1:-1;
    }
    if(g.st==='play'){
      if(!g.carry&&g.x<30){g.carry=true;bleep(520,.08,.05)}
      if(g.carry&&g.x>131){
        g.carry=false;g.delivered++;g.msg=g.delivered<3?'ENTREGUE!':'';g.msgT=1.2;bleep(880,.08,.05);bleep(1320,.12,.05,{delay:.07});
        if(g.delivered>=3){g.st='door';g.flamesOn=false;g.tx=null;g.ty=null;g.keys={}}
      }
      if(g.flamesOn)for(const f of FLAMES){if(Math.abs(f.x-g.x)<6&&Math.abs(flameY(f)-g.y)<8){hit();break}}
      if(!g.clue){if(Math.abs(g.x-KEYS.x)<7&&Math.abs(g.y-KEYS.y)<6){g.kt+=dt;if(g.kt>.5)collect()}else g.kt=Math.max(0,g.kt-dt)}
    }else if(g.st==='door'){
      if(g.hold){
        g.doorK=Math.min(1,g.doorK+dt*1.7);
        if(g.doorK>=1){g.st='slam';g.flick=0;g.shake=RM?0:3;SFX.slam()}
      }
    }else if(g.st==='slam'){
      g.flick+=dt;g.shake=RM?0:Math.max(0,g.shake-dt*8);
      if(g.flick>1.5){g.st='note';g.noteT=0;g.note='NÃO ABRA.\nELE ESTÁ SEGURANDO.'}
    }else if(g.st==='note'){
      g.noteT+=dt;if(g.noteT>3.4)g.done=true;
    }
    g.hud='PIZZAS '+Math.min(g.delivered,3)+'/3'+(g.msgT>0&&g.msg?'\n'+g.msg:'');
  };
  function flame(x,y,t){
    const a=((t*9+x)|0)%2,b=((t*7+y)|0)%3;
    R(x-3,y-1,7,6,P.lt);R(x-2,y-4,5,4,P.lt);R(x-1+a,y-7+b%2,3,4,P.lt);R(x,y-8+(b===0?1:0),1,2,P.hi);
    R(x-1,y,3,4,P.hi);px(x,y-3,P.hi);
  }
  function px(x,y,c){R(x,y,1,1,c)}
  function jorjao(cx,cy,dir,walk,carry,hold){
    const s=Math.sin(walk)>0?1:0;
    /* rabo */
    R(cx-dir*7-(dir>0?3:0),cy+4,4,2,P.lt);px(cx-dir*10-(dir>0?1:0),cy+5,P.lt);
    /* pernas */
    R(cx-3,cy+6,3,3+s,P.md);R(cx+1,cy+6,3,4-s,P.md);R(cx-4,cy+9+s,4,1,P.lt);R(cx+1,cy+9+(1-s),4,1,P.lt);
    /* corpo e avental */
    R(cx-5,cy-2,11,8,P.md);R(cx-3,cy-1,7,7,P.hi);R(cx-1,cy+1,3,1,P.lt);
    /* braços */
    if(hold){R(cx-7,cy-8,2,8,P.lt);R(cx+6,cy-8,2,8,P.lt)}
    else{R(cx-7,cy-1,2,6,P.lt);R(cx+6,cy-1,2,6,P.lt)}
    /* cabeça de jacaré */
    R(cx-4,cy-7,9,6,P.lt);
    R(cx+(dir>0?2:-7),cy-4,6,3,P.lt);
    R(cx+(dir>0?3:-6),cy-3,4,1,P.hi);
    px(cx+(dir>0?1:-3),cy-6,P.bg);px(cx+(dir>0?3:-5),cy-6,P.bg);
    px(cx+(dir>0?1:-3),cy-7,P.hi);px(cx+(dir>0?3:-5),cy-7,P.hi);
    /* chapéu de chef */
    R(cx-4,cy-10,9,3,P.hi);R(cx-3,cy-12,7,2,P.hi);R(cx-2,cy-13,5,1,P.hi);R(cx-4,cy-8,9,1,P.md);
    if(carry){R(cx+dir*8-3,cy-1,7,6,P.lt);R(cx+dir*8-2,cy,5,4,P.hi);px(cx+dir*8-1,cy+1,P.md);px(cx+dir*8+1,cy+2,P.md)}
  }
  g.draw=()=>{
    const t=g.t;
    ctx.save();
    if(g.shake>0)ctx.translate((Math.random()*2-1)*g.shake,(Math.random()*2-1)*g.shake);
    R(-4,-4,168,98,P.bg);
    /* piso */
    for(let r=0;r<9;r++)for(let c=0;c<16;c++)if((r+c)%2===0)R(c*10,6+r*10,10,10,P.dk);
    R(0,0,160,6,P.md);R(0,84,160,6,P.md);R(0,0,3,90,P.md);R(157,0,3,90,P.md);
    R(0,5,160,1,P.dk);
    /* prateleira no alto */
    for(let k=0;k<5;k++){const x=14+k*10;if(x<64||x>96){R(x,1,6,4,P.dk);px(x+1,2,P.lt)}}
    /* porta */
    const dk=g.doorK;
    R(70,0,22,6,P.bg);
    R(70,0,1,6,P.lt);R(91,0,1,6,P.lt);
    R(71,0,Math.round(10*dk),6,P.dk);R(81+Math.round(10*(1-dk)),0,Math.round(10*dk),6,P.dk);
    R(71,5,20,1,P.md);
    if(dk>=1){R(78,2,5,5,P.hi);R(79,0,3,3,P.md);px(80,4,P.bg)}
    /* forno */
    R(4,22,19,44,P.dk);R(4,22,19,2,P.md);R(4,64,19,2,P.md);R(4,22,2,44,P.md);R(21,22,2,44,P.md);
    R(7,28,13,12,P.bg);R(8,29,11,10,((t*6)|0)%2?P.lt:P.md);R(10,31,7,6,P.hi);
    px(8,46,P.hi);px(12,46,P.hi);px(16,46,P.hi);
    if(!g.carry&&g.st==='play'){R(7,50,13,7,P.md);R(8,51,11,5,P.lt);px(11,53,P.md);px(15,54,P.md);px(13,52,P.md)}
    /* balcão */
    R(137,22,19,44,P.dk);R(137,22,19,3,P.lt);R(137,64,19,2,P.md);R(137,22,2,44,P.md);R(154,22,2,44,P.md);
    for(let i=0;i<g.delivered;i++){R(142,29+i*11,10,7,P.lt);R(143,30+i*11,8,5,P.hi);px(145,32+i*11,P.md);px(148,33+i*11,P.md)}
    /* mesa de preparo (a chave fica embaixo) */
    R(58,62,44,3,P.lt);R(58,65,44,9,P.md);R(60,74,3,8,P.dk);R(97,74,3,8,P.dk);
    R(56,82,48,1,P.dk);
    if(!g.clue){
      const on=((t*1.3)%3)<.3;const c=on?P.hi:P.md;
      R(KEYS.x-4,KEYS.y-1,3,3,c);px(KEYS.x-3,KEYS.y,P.bg);R(KEYS.x-1,KEYS.y,6,1,c);px(KEYS.x+3,KEYS.y+1,c);px(KEYS.x+5,KEYS.y+1,c);
    }
    /* chamas */
    if(g.flamesOn)for(const f of FLAMES)flame(f.x,Math.round(flameY(f)),t);
    /* Jorjão */
    jorjao(Math.round(g.x),Math.round(g.y),g.dir,g.walk,g.carry,g.hold);
    /* luzes piscando e escuro */
    if(g.st==='slam'||g.st==='note'){
      const on=g.st==='note'?false:(((g.flick*12)|0)%3!==0&&g.flick<1.2);
      ctx.globalAlpha=on?.2:.78;R(-4,-4,168,98,'#000');ctx.globalAlpha=1;
    }
    ctx.restore();
  };
  return g;
}

/* =====================================================================
   MINIGAME 3 · O OLHO DA TEIA (ciano, monitor de segurança)
   ===================================================================== */
function mkMG3(){
  const P={bg:'#02101a',dk:'#06303f',md:'#0f7a96',lt:'#3ad7ff',hi:'#eafcff',mid:'#0a4558'};
  const X0=8,Y0=5,TW=48,TH=27;
  const g={pal:P,hud:'',hudPos:'br',note:'',done:false,clue:false,ready:false,
    title:'O olho da Teia',hint:'Toque numa peça ao lado do vazio (ou use as setas) para remontar a imagem.',
    t:0,moves:0,solved:false,perm:[0,1,2,3,4,5,6,7,8],anim:null,msg:'',msgT:0,solvedT:0};
  /* imagem de câmera, pintada uma vez */
  const pic=document.createElement('canvas');pic.width=144;pic.height=81;
  (function paint(){
    const prev=ctx;ctx=pic.getContext('2d');
    R(0,0,144,81,P.bg);
    /* parede e chão */
    R(0,0,144,26,P.dk);
    for(let x=0;x<144;x+=12)R(x,0,1,26,P.bg);
    R(0,26,144,55,'#031720');
    for(let y=30;y<81;y+=10)R(0,y,144,1,P.dk);
    for(let x=4;x<144;x+=16)R(x,26,1,55,P.dk);
    /* corredor à direita */
    R(98,6,44,64,P.mid);R(98,6,44,2,P.md);R(98,6,2,64,P.md);R(140,6,2,64,P.md);
    R(100,8,40,18,P.dk);R(100,56,40,12,'#052733');
    /* silhuetas */
    function sil(x,y,w,h){R(x,y,w,h,'#01070b');}
    /* jacaré de chef */
    sil(104,24,10,34);sil(103,18,12,6);sil(105,14,8,4);sil(114,40,4,3);
    R(106,30,1,1,P.hi);R(110,30,1,1,P.hi);
    /* aranha */
    sil(119,42,12,10);R(116,40,2,2,'#01070b');R(132,40,2,2,'#01070b');sil(115,44,4,1);sil(131,44,4,1);sil(116,50,3,1);sil(131,50,3,1);sil(114,52,3,6);sil(133,52,3,6);
    R(122,45,1,1,P.hi);R(126,45,1,1,P.hi);R(124,41,2,2,P.lt);
    /* rato de queijo */
    sil(136,40,5,18);sil(135,34,7,6);R(134,31,2,3,'#01070b');R(141,31,2,3,'#01070b');R(137,29,3,2,'#01070b');
    R(137,36,1,1,P.hi);R(140,36,1,1,P.hi);
    /* relógio */
    R(54,4,28,11,P.md);R(55,5,26,9,P.bg);txt('06:00',58,7,P.hi,1);
    /* mesa */
    R(4,50,78,24,P.mid);R(4,50,78,3,P.md);R(4,72,78,2,P.dk);R(8,74,4,7,P.dk);R(74,74,4,7,P.dk);
    R(6,62,26,9,P.hi);R(7,63,24,7,P.bg);txt('VIGIA',9,65,P.hi,1);
    /* vigia */
    R(34,32,24,26,P.dk);
    R(37,43,18,12,P.lt);R(39,44,14,10,P.md);
    R(41,33,10,10,P.hi);R(40,31,12,4,P.md);R(40,34,13,1,P.md);
    R(43,37,2,2,P.bg);R(47,37,2,2,P.bg);R(44,40,4,1,P.md);
    /* crachá com o 7 sobre outro número */
    R(43,45,7,8,P.hi);
    txt('1',44,46,P.md,1);txt('7',45,47,P.bg,1);
    /* lanterna e feixe */
    R(55,47,10,3,P.lt);R(64,45,6,6,P.md);R(70,44,3,8,P.hi);
    ctx.globalAlpha=.3;for(let i=0;i<24;i++){const h=2+Math.floor(i*.7);R(74+i,48-h,1,h*2,P.lt)}ctx.globalAlpha=1;
    /* câmera: REC, nome, data */
    R(4,3,3,3,P.lt);txt('CAM 1',9,2,P.hi,1);txt('1993',118,2,P.hi,1);
    /* ruído */
    for(let i=0;i<70;i++){R((i*37)%144,(i*53)%81,1,1,P.md)}
    ctx=prev;
  })();
  const BADGE={x:X0+46,y:Y0+49}; /* centro do crachá na tela */
  function nb(e){const r=(e/3)|0,c=e%3,o=[];if(r>0)o.push(e-3);if(r<2)o.push(e+3);if(c>0)o.push(e-1);if(c<2)o.push(e+1);return o}
  function empty(){return g.perm.indexOf(8)}
  /* embaralhar com movimentos válidos a partir do resolvido */
  (function shuffle(){
    for(let tries=0;tries<20;tries++){
      g.perm=[0,1,2,3,4,5,6,7,8];let e=8,prev=-1;
      for(let i=0;i<18;i++){
        const opts=nb(e).filter(s=>s!==prev);
        const s=opts[Math.floor(Math.random()*opts.length)];
        g.perm[e]=g.perm[s];g.perm[s]=8;prev=e;e=s;
      }
      if(!g.perm.every((v,i)=>v===i))break;
    }
  })();
  function slide(slot){
    if(g.anim||g.solved)return false;
    const e=empty();
    if(!nb(e).includes(slot))return false;
    g.anim={from:slot,to:e,t:0,tile:g.perm[slot]};
    g.perm[e]=g.perm[slot];g.perm[slot]=8;g.moves++;
    bleep(300+g.moves%4*40,.05,.05);
    return true;
  }
  g.pointer=(type,x,y)=>{
    if(type!=='down')return;
    if(g.solved){
      if(!g.clue&&Math.abs(x-BADGE.x)<9&&Math.abs(y-BADGE.y)<9){
        g.clue=true;g.msg='PISTA ENCONTRADA';g.msgT=3;bleep(1180,.12,.06);bleep(1570,.16,.06,{delay:.1});
      }
      return;
    }
    const c=Math.floor((x-X0)/TW),r=Math.floor((y-Y0)/TH);
    if(c<0||c>2||r<0||r>2)return;
    slide(r*3+c);
  };
  g.key=(k,down)=>{
    const d={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d'}[k];
    if(!d)return k==='Space'||k==='Enter';
    if(down&&!g.solved){
      const e=empty(),c=e%3,r=(e/3)|0;
      if(d==='l'&&c<2)slide(e+1);
      if(d==='r'&&c>0)slide(e-1);
      if(d==='u'&&r<2)slide(e+3);
      if(d==='d'&&r>0)slide(e-3);
    }
    return true;
  };
  g.update=dt=>{
    g.t+=dt;g.msgT-=dt;
    if(g.anim){g.anim.t+=dt/.12;if(g.anim.t>=1){g.anim=null;if(g.perm.every((v,i)=>v===i)){g.solved=true;g.solvedT=0;bleep(660,.1,.06);bleep(880,.1,.06,{delay:.1});bleep(1320,.2,.06,{delay:.2})}}}
    if(g.solved){g.solvedT+=dt;if(g.solvedT>1.2)g.ready=true}
    g.hint=g.solved?'Sinal recuperado. Toque em Continuar quando quiser.':'Toque numa peça ao lado do vazio (ou use as setas) para remontar a imagem.';
    g.hud=g.solved?('SINAL RECUPERADO'+(g.msgT>0?'\n'+g.msg:'')):('MOVIMENTOS '+g.moves);
  };
  g.draw=()=>{
    const t=g.t;
    ctx.save();
    R(0,0,160,90,P.bg);
    R(X0-1,Y0-1,146,83,P.md);
    if(g.solved){
      ctx.drawImage(pic,X0,Y0);
      /* crachá pulsando como dica sutil */
      if(!g.clue&&((t*1.2)%2)<.25){R(X0+43,Y0+45,7,8,P.lt);txt('?',X0+45,Y0+47,P.bg,1)}
    }else{
      for(let s=0;s<9;s++){
        const tile=g.perm[s];
        let dx=X0+(s%3)*TW,dy=Y0+((s/3)|0)*TH;
        if(g.anim&&g.anim.to===s){
          const fx=X0+(g.anim.from%3)*TW,fy=Y0+((g.anim.from/3)|0)*TH,k=g.anim.t;
          dx=lerp(fx,dx,k);dy=lerp(fy,dy,k);
        }
        if(tile===8){
          if(g.anim&&g.anim.to===s)continue;
          R(X0+(s%3)*TW,Y0+((s/3)|0)*TH,TW,TH,'#000');
          for(let i=0;i<46;i++){
            const rx=X0+(s%3)*TW+((Math.sin(t*7+i*12.9)*.5+.5)*TW|0)%TW,ry=Y0+((s/3)|0)*TH+((Math.sin(t*5+i*7.7)*.5+.5)*TH|0)%TH;
            R(rx,ry,1,1,i%3?P.md:P.lt);
          }
          continue;
        }
        ctx.drawImage(pic,(tile%3)*TW,((tile/3)|0)*TH,TW,TH,Math.round(dx),Math.round(dy),TW,TH);
      }
      ctx.globalAlpha=.7;
      for(let i=1;i<3;i++){R(X0+i*TW-1,Y0,1,3*TH,P.lt);R(X0,Y0+i*TH-1,3*TW,1,P.lt)}
      ctx.globalAlpha=1;
      /* tremida de sinal */
      if(((t*3)|0)%7===0){R(X0,Y0+((t*60)%81|0),144,1,P.hi)}
    }
    ctx.restore();
  };
  return g;
}
const GAMES=[mkMG1,mkMG2,mkMG3];

const api={total:FR.length,instant:false,found,play,openArchive,closeAll,
  _dbg:{mode:()=>mode,game:()=>cur,save:()=>save,reload:()=>{save=readSave()},fr:FR}};
return api;
})();
