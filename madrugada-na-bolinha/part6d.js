/* ===== núcleo da versão 7 (dono: agente principal; os outros agentes NÃO editam este arquivo) =====
   - SETS: registro de cenários. Cada cenário tem a própria THREE.Scene, câmera compartilhada (`camera`) e HUD próprio.
   - ATK: árbitro de ataques (dois personagens nunca atacam ao mesmo tempo).
   - MINI: ganchos do minigame de fim de noite e dos finais (substituídos pelo agente E).
   - bolos: progress.cakes[0..4], cakeCount(), giveCake(n).
*/

/* ---------- registro de cenários ---------- */
const SETS={};
/* modelos que o susto precisa esconder/mostrar (cada agente que criar um personagem faz ALL_MODELS.push(MODELO)) */
const ALL_MODELS=[JORJAO,QUEIJO,ELASTICO,RETALHO,LUME,BOLINHAO];
const OFFICE_MODELS=ALL_MODELS.slice();/* os das outras noites nunca ficam na sala */
const ADOPTED=new Set();
function regSet(name,def){SETS[name]=Object.assign({name,scene:null},def);return SETS[name]}
function curSet(){return SETS[S.set]||null}
/* gráficos: o módulo m_zzfx.js troca o desenho simples pelo completo */
const FX={draw:(s,c)=>renderer.render(s,c),burst:()=>{},env:null,levels:{},names:{}};
/* cena que o laço desenha: o susto sempre acontece na cena principal (o monstro fica diante da câmera) */
function renderScene(){
  if(S.mode==='jump'||(S.mode==='lost'&&S.jump))return scene;
  const st=SETS[S.set];
  return(st&&st.scene)||scene;
}
/* move um modelo da cena principal para a cena do cenário; reclaimAll() devolve tudo ao sair ou no susto */
function adopt(sc,obj){
  const o=obj&&obj.group?obj.group:obj;if(!o)return o;
  if(!ADOPTED.has(o)){o.userData=o.userData||{};o.userData._home=o.parent||scene;ADOPTED.add(o)}
  sc.add(o);return o;
}
function reclaimAll(){
  ADOPTED.forEach(o=>{const h=(o.userData&&o.userData._home)||scene;h.add(o)});
  ADOPTED.clear();
}
function enterSet(name){
  if(!SETS[name]){console.warn('cenário ausente:',name);name='office'}
  S.set=name;S.sv={};stage.dataset.set=name;
  ATK.clear();
  const st=SETS[name];
  if(st.enter)st.enter(S.night,S.cfg);
  if(st.scene){try{renderer.compile(st.scene,camera)}catch(e){}}
}
function leaveSet(){
  const st=SETS[S.set];
  if(st&&st.exit){try{st.exit()}catch(e){console.error(e)}}
  reclaimAll();ATK.clear();
  ALL_MODELS.forEach(m=>{if(!OFFICE_MODELS.includes(m))m.group.visible=false});
  S.set='office';S.sv={};stage.dataset.set='office';
}

/* ---------- árbitro de ataques ----------
   Cada ameaça se registra com { busy():bool, due(dt):bool, push(seg) }:
   busy = está atacando agora; due = disparará neste quadro; push = adia o disparo em `seg` segundos.
   Regra: enquanto alguém ataca (e por `gap` segundos depois), ninguém mais dispara; se duas ameaças disparariam
   no mesmo quadro, só a primeira passa. */
const ATK={units:{},defaults:{},cool:0,gap:3.2,last:null,
  reg(key,u){this.units[key]=u},
  unreg(key){delete this.units[key]},
  clear(){this.units={};this.cool=0;this.last=null},
  regAll(o){for(const k in o)this.units[k]=o[k]},
  busyKeys(){const U=this.units;return Object.keys(U).filter(k=>{try{return !!U[k].busy()}catch(e){return false}})},
  step(dt){
    const U=this.units,keys=Object.keys(U);
    if(!keys.length)return;
    const busy=this.busyKeys();
    if(busy.length)this.cool=this.gap;else this.cool=Math.max(0,this.cool-dt);
    const blocked=busy.length>0||this.cool>0;
    let granted=null;
    for(const k of keys){
      if(busy.includes(k))continue;
      const u=U[k];let due=false;
      try{due=!!u.due(dt)}catch(e){}
      if(!due)continue;
      if(blocked||granted){try{u.push(1.4+Math.random()*1.4)}catch(e){}}
      else granted=k;
    }
    if(granted)this.last=granted;
  }
};
/* ameaças padrão da sala de segurança (noites 1, 2 e 5). Os agentes A1/A2 podem trocar as entradas em ATK.defaults.office */
ATK.defaults.office={
  J:{busy:()=>S.door.state==='holding'||S.J.node>=5&&S.door.state!=='locked'&&S.door.state!=='idle',
     due:dt=>!!S.cfg.en.j&&S.door.state==='idle'&&S.J.node===4&&S.J.timer-dt*ramp()<=0,
     push:s=>{S.J.timer=s+1/60*ramp()}},
  Q:{busy:()=>S.Q.state!=='away',
     due:dt=>!!S.cfg.en.q&&S.Q.state==='away'&&S.Q.timer-dt*ramp()<=0,
     push:s=>{S.Q.timer=s+1/60*ramp()}},
  T:{busy:()=>S.T.state==='tamper',
     due:dt=>!!S.cfg.en.t&&S.T.state==='away'&&S.T.timer-dt*ramp()<=0,
     push:s=>{S.T.timer=s+1/60*ramp()}}
};
regSet('office',{enter(){ATK.regAll(ATK.defaults.office)}});

/* ---------- bolos e progresso ---------- */
if(!Array.isArray(progress.cakes))progress.cakes=[0,0,0,0,0];
if(!progress.v7){
  /* save antigo (4 noites): a antiga noite 4 era o chefão; agora o chefão é a noite 5 */
  progress.v7=1;progress.unlocked=Math.max(1,Math.min(progress.unlocked||1,NIGHT_BOSS+1));
  if(progress.boss)progress.beat5=1;
  writeSave(progress);
}
function cakeCount(){return progress.cakes.reduce((a,b)=>a+(b?1:0),0)}
function giveCake(n){if(n>=0&&n<5&&!progress.cakes[n]){progress.cakes[n]=1;writeSave(progress);return true}return false}
function canPlayNight(i){
  if(i===NIGHT_FINAL)return !!progress.beat5&&cakeCount()>=5;
  return i<progress.unlocked;
}

/* ---------- ganchos do minigame de fim de noite e dos finais (o agente E substitui com Object.assign(MINI,{...})) ---------- */
const MINI={
  /* n = 0..4: roda o minigame depois de vencer a noite n; chama cb() quando terminar */
  play(n,cb){if(cb)cb()},
  /* kind = 'normal' (fim sem os 5 bolos) ou 'true' (final verdadeiro); chama cb() ao terminar */
  ending(kind,cb){if(cb)cb()}
};
