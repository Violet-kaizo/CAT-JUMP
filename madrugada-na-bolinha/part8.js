/* ---------- lore: arquivo da história "A Sexta Cadeira" (os textos vêm dos capítulos em MINI.GAMES) ---------- */
const LORE=(()=>{
const KEY='madrugada-na-bolinha-lore2';
/* 5 capítulos (n1..n5) e 5 segredos (c1..c5) */
const FR=[];for(let i=0;i<5;i++)FR.push({id:'n'+(i+1),kind:'main',night:i});for(let i=0;i<5;i++)FR.push({id:'c'+(i+1),kind:'clue',night:i});

function readSave(){
  try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');return{f:(d&&d.f)||{},s:(d&&d.s)||{}}}
  catch(e){return{f:{},s:{}}}
}
let save=readSave();
function writeSave_(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}
const has=id=>!!save.f[id];
function unlock(id){const nw=!save.f[id];save.f[id]=1;writeSave_();return nw}
function found(){return FR.filter(f=>save.f[f.id]).length}
const canReplay=n=>has('n'+(n+1))||progress.unlocked>n+1;

let root=null,list=null,sum=null,mode='none';
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function ensureRoot(){
  if(root)return;
  const s=el('style');s.textContent='#ovLore{position:absolute;inset:0;z-index:60;background:#0a0714;color:#f4f0e0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:max(10px,env(safe-area-inset-top,0px)) max(12px,var(--sr,0px)) max(10px,env(safe-area-inset-bottom,0px)) max(12px,var(--sl,0px));box-sizing:border-box;font-family:VT323,var(--mono);font-size:1.15rem}#ovLore[hidden]{display:none}#ovLore *{box-sizing:border-box}'
  +'#ovLore .lh{width:100%;max-width:34em;display:flex;justify-content:space-between;align-items:center;gap:10px}#ovLore .lh b{font-weight:400;font-size:1.8rem;color:#ffd23f;display:block;line-height:1}#ovLore .lh span{color:#5ad8d0}'
  +'#ovLore .ll{flex:1;min-height:0;overflow:auto;width:100%;max-width:34em;display:grid;gap:14px;align-content:start;padding:8px}'
  +'#ovLore .li{background:#171028;border:3px solid #f4f0e0;box-shadow:0 0 0 3px #141018,0 0 0 6px #8a58c8;padding:8px 12px;display:grid;gap:5px;margin:3px}#ovLore .li.lock{opacity:.6;border-style:dashed}'
  +'#ovLore .li h3{margin:0;font-weight:400;font-size:1.4rem;color:#ffd23f}#ovLore .li small{color:#5ad8d0;font-size:1rem}#ovLore .li p{margin:0;line-height:1.1}#ovLore .li p.sec{color:#f090a8}'
  +'#ovLore .btn{font-family:VT323,var(--mono);font-size:1.25rem;border-radius:0;border:3px solid #f4f0e0;min-height:44px;justify-self:start}';
  document.head.appendChild(s);
  root=el('div');root.id='ovLore';root.hidden=true;
  const head=el('div','lh'),t=el('div'),close=el('button','btn alt','Fechar');close.type='button';close.id='loreClose';
  sum=el('span');t.append(el('b','','A Sexta Cadeira'),sum);head.append(t,close);list=el('div','ll');root.append(head,list);stage.appendChild(root);
  ['pointerdown','pointermove','pointerup','pointercancel'].forEach(n=>root.addEventListener(n,e=>e.stopPropagation()));
  close.addEventListener('click',closeAll);
  addEventListener('keydown',e=>{if(!root.hidden&&e.code==='Escape'){e.preventDefault();closeAll()}});
}
function openArchive(){
  ensureRoot();mode='arch';list.textContent='';sum.textContent=found()+' de '+FR.length+' pedaços da história';
  (MINI.GAMES||[]).forEach((G,n)=>{
    const open=has('n'+(n+1)),sec=has('c'+(n+1)),card=el('div','li'+(open||sec?'':' lock'));
    card.append(el('small','','CAPÍTULO '+(n+1)+' · '+G.date),el('h3','',open?G.title:'???'));
    card.append(el('p','',open?G.intro+' '+G.story:'Vença a noite '+(n+1)+' para abrir este capítulo.'));
    if(open||sec)card.append(el('p','sec',sec?'Segredo: '+G.secret:'Segredo escondido. Pista: '+G.hint));
    if(canReplay(n)){const b=el('button','btn alt','Jogar capítulo');b.type='button';b.dataset.n=n;b.addEventListener('click',()=>{closeAll();play(n,openArchive)});card.append(b)}
    list.append(card);
  });
  root.hidden=false;
}
function closeAll(){mode='none';if(root)root.hidden=true}
function play(n,done){closeAll();MINI.play(n,()=>{refreshLore();if(done)done()})}
return{found,total:FR.length,unlock,openArchive,play,closeAll,instant:false,_dbg:{fr:FR,save:()=>save,mode:()=>mode}};
})();
