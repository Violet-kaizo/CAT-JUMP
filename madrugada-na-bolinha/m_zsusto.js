/* ===== SUSTOS: cada animatrônico ataca do seu jeito; e vida nova no Jorjão, Queijinho e Teia ===== */
(function(){
const sm=u=>u*u*(3-2*u);
/* curva por marcos [tempo,valor,suave?]; com 'back' o valor passa do ponto e volta (impacto) */
function kf(t,a){
  if(t<=a[0][0])return a[0][1];
  for(let i=1;i<a.length;i++)if(t<a[i][0]){const p=a[i-1],q=a[i];let u=(t-p[0])/(q[0]-p[0]);
    u=q[2]==='back'?1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2):q[2]==='in'?u*u*u:sm(u);return lerp(p[1],q[1],u)}
  return a[a.length-1][1];
}
const sh=(t,from,to,f,a)=>t>from&&t<to?Math.sin(t*f)*a*Math.min(1,(t-from)*12,(to-t)*8):0;
const hit=(n)=>()=>{S.shake=1;zoomPunch(-n,.18)};
const dark=ms=>()=>flashScreen('#000',ms);
const J=(id,o)=>{const d=JUMP_DEF[id];if(!d)return;const base=d.pose;Object.assign(d,o);if(o.pose)d.pose=(t,k)=>Object.assign(base(t,k),o.pose(t,k))};

/* Jorjão: espia de lado, encara, abre a bocarra e dá duas mordidas */
J('jorjao',{dur:2.2,
  move:t=>({x:kf(t,[[0,-.95],[.22,-.34],[.55,-.3],[.78,0,'back']]),rz:kf(t,[[0,.5],[.22,.3],[.55,.34],[.78,0,'back']]),
    z:kf(t,[[0,-.5],[.55,-.45],[.78,-.16,'back'],[1.05,-.3],[1.3,-.08,'in'],[1.55,-.3],[1.8,-.04,'in']]),
    y:kf(t,[[.55,0],[.8,.24,'back'],[1.18,.24],[1.3,.1],[1.6,.26],[1.8,.14]]),rx:kf(t,[[.55,0],[.75,-.12],[.95,.08],[1.3,.2,'in'],[1.55,0],[1.8,.24,'in']]),ry:sh(t,.9,1.25,34,.16)+sh(t,1.82,2.2,40,.2)}),
  cues:[[.6,hit(6)],[1.3,hit(8)],[1.8,hit(10)]],
  pose:t=>({gape:kf(t,[[0,.12],[.55,.2],[.8,1.15,'back'],[1.18,1.1],[1.3,.05,'in'],[1.6,1.15,'back'],[1.72,1.1],[1.8,0,'in'],[2,.9]]),jaw:0,reach:kf(t,[[0,0],[.6,0],[.85,1,'back']])})});
/* Queijinho: pula de baixo, se agarra e sacode a cabeça como rato nervoso */
J('queijo',{dur:2,
  move:t=>({y:kf(t,[[0,-1.3],[.2,.14,'back'],[.34,0],[1.45,0],[1.6,-.1],[1.75,.06]]),z:kf(t,[[0,-.5],[.22,-.1,'back'],[1.5,-.1],[1.68,.07,'in']]),
    rz:kf(t,[[.34,0],[.46,.32],[.6,-.3],[.74,.28],[.88,-.24],[1.02,0],[1.45,0],[1.6,-.14],[1.75,0]])+sh(t,1.7,2,55,.07),x:sh(t,.36,1,22,.09),rx:kf(t,[[0,-.5],[.24,.1,'back'],[1.1,.02],[1.45,-.16],[1.68,.08,'in']])}),
  cues:[[.18,hit(6)],[1.68,hit(9)]],
  pose:t=>({leap:kf(t,[[0,1],[.4,.55],[1.5,.5],[1.68,1]]),hiss:t<.45||t>1.4?1:.25,tilt:kf(t,[[0,.4],[.3,.1],[1.45,-.1],[1.7,.2]]),flinch:t>.4&&t<1.05?.55:0})});
/* Agulha: desce do teto, inclina a cabeça, estala a tesoura e investe */
J('agulha',{dur:2.2,
  move:t=>({y:kf(t,[[0,1.35],[.45,-.06],[.62,.05],[.76,0]]),x:kf(t,[[0,0],[.5,0],[.85,.1],[1.45,.1],[1.62,0,'in']]),rz:kf(t,[[0,-.25],[.45,.12],[.8,.34],[1.45,.36],[1.62,0,'in']])+sh(t,1.65,2.2,31,.1),
    z:kf(t,[[0,-.2],[.5,-.16],[1.45,-.12],[1.62,.06,'in'],[2.2,.11]]),ry:kf(t,[[0,3.1],[.5,0,'back']])}),
  cues:[[.5,dark(70)],[.95,hit(4)],[1.2,hit(4)],[1.6,hit(10)]],
  pose:t=>({reach:kf(t,[[0,0],[1.45,.15],[1.62,1,'back']]),scare:t>1.45?1:0,jaw:kf(t,[[1.45,0],[1.62,1]])})});
/* Xereta: brota do chão, fareja três vezes bem perto e só então grita */
J('xereta',{dur:2.2,
  move:t=>({y:kf(t,[[0,-1.4],[.4,-.34],[.55,-.34],[.75,0,'back']]),z:kf(t,[[0,-.5],[.75,-.34],[.86,-.22],[.96,-.32],[1.08,-.18],[1.18,-.28],[1.3,-.14],[1.42,-.28],[1.55,-.48],[1.7,-.1,'in']]),
    rz:sh(t,.1,.7,26,.1)+kf(t,[[.75,0],[.86,.2],[1.08,-.2],[1.3,.16],[1.55,0]])+sh(t,1.7,2.2,44,.14),rx:kf(t,[[1.42,0],[1.55,-.3],[1.7,.2,'in']])}),
  cues:[[.7,hit(4)],[1.7,hit(11)]],
  pose:t=>({scare:t>1.55?1:0,listen:1})});
/* Mola: salta da caixa, passa do ponto e fica balançando na mola */
J('mola',{dur:2.1,
  move:t=>{const u=Math.max(0,t-.16),w=Math.exp(-u*2.1);return{y:t<.16?-1.1*(1-t/.16):Math.sin(u*17)*.2*w,z:t<.16?-.4:Math.sin(u*13)*.2*w+kf(t,[[1.45,0],[1.62,.24,'in']]),
    x:Math.sin(u*9)*.22*w,rz:Math.sin(u*9)*.42*w+kf(t,[[1.2,0],[1.42,-.3],[1.62,0,'back']]),s:t<.16?.7:1+Math.sin(u*17)*.09*w,rx:-Math.sin(u*13)*.2*w}},
  cues:[[.16,hit(10)],[1.62,hit(8)]]});
/* Maestro: curva-se devagar, ergue a batuta... um instante de silêncio, e avança */
J('maestro',{dur:2.4,
  move:t=>({z:kf(t,[[0,-.8],[.3,-.7],[.75,-1.35],[1.05,-1.35],[1.35,-.6],[1.52,.06,'back']]),rx:kf(t,[[0,0],[.3,0],[.75,.36],[1.05,.36],[1.35,-.12],[1.52,.1,'back']]),
    y:kf(t,[[.3,0],[.75,-.22],[1.05,-.22],[1.35,.06],[1.52,0]]),rz:kf(t,[[1.05,0],[1.35,-.2],[1.52,0,'back']])+sh(t,1.6,2.4,29,.11),x:sh(t,1.55,2.4,23,.05)}),
  cues:[[1.3,dark(110)],[1.5,hit(12)]],
  pose:t=>({scare:t>1.3?1:0})});
/* Convidados: a cada piscada da luz estão mais perto, parados, com a cabeça mais torta */
J('convidado',{dur:2.1,
  move:t=>{const n=t<.42?0:t<.84?1:t<1.22?2:3;return{z:[-1.25,-.8,-.38,.04][n]+(n===3?kf(t,[[1.55,0],[1.7,.14,'in']]):0),rz:[0,.34,-.42,.1][n]+sh(t,1.4,2.1,47,.09),x:[-.25,.22,-.12,0][n]}},
  cues:[[.42,dark(130)],[.84,dark(130)],[1.22,dark(150)],[1.3,hit(12)]],
  pose:t=>({scare:t>1.22?1:0})});
/* Bolinhão: pisa duas vezes, ruge de cabeça para trás e engole */
J('bolinhao',{dur:2.8,
  move:t=>({z:kf(t,[[0,-.6],[.34,-.34,'in'],[.55,-.32],[.86,-.08,'in'],[1.5,-.05],[2.1,.12],[2.4,.34,'in']]),y:kf(t,[[0,.14],[.18,.28],[.34,.08,'in'],[.5,.14],[.7,.26],[.86,.07,'in'],[1,.12],[2.1,.1],[2.4,.14,'in']]),
    rz:kf(t,[[0,.14],[.34,.1],[.86,-.1],[1.1,0]])+sh(t,1.35,2.05,37,.05),rx:kf(t,[[1,0],[1.3,-.16],[2.1,-.1],[2.4,.34,'in']])}),
  cues:[[.34,hit(5)],[.86,hit(7)],[1.35,()=>{S.shake=1;cineBurst(50,46)}],[2.35,hit(14)],[2.6,dark(220)]],
  pose:t=>({headX:kf(t,[[0,.6],[1,.7],[1.35,.45],[2,.6],[2.4,1.25]])})});
/* O Dono: inclina-se educado, como quem cumprimenta... e a máscara cai */
J('dono',{dur:2.6,
  move:t=>({x:kf(t,[[0,.5],[.5,.12],[1.3,.1],[1.55,0,'back']]),z:kf(t,[[0,-.75],[.6,-.45],[1.4,-.45],[1.58,.22,'back'],[2,.16],[2.25,.34,'in']]),
    rx:kf(t,[[.4,0],[.8,.34],[1.15,.34],[1.4,-.08],[1.58,.14,'back']]),rz:kf(t,[[0,0],[.8,-.22],[1.15,-.22],[1.4,.3],[1.45,.3],[1.58,0,'back']])+sh(t,1.65,2.6,27,.13),ry:sh(t,1.7,2.3,19,.14)}),
  cues:[[1.38,dark(90)],[1.56,hit(12)],[2.22,hit(9)]],
  pose:t=>({scare:t>1.4?1:0})});

/* ---------- manias dos três principais (somadas às poses do jogo) ---------- */
function wrap(m,fn){if(!m)return;const o=m.update;m.update=function(t,dt,p){p=p||{};o.call(m,t,dt,p);fn(t,p,m)}}
const ev=(t,per,dur,off)=>{const u=(((t+(off||0))%per)+per)%per/dur;return u<1?u:-1};
const env=u=>u<0?0:sm(clamp(Math.min(u,1-u)*4,0,1));
/* Jorjão: estala a mandíbula, coça o queixo com a garra, deita a cabeça e chicoteia o rabo */
wrap(JORJAO,(t,p,m)=>{
  if(p.scare)return;const u=m.group.userData,calm=clamp(1-(p.grip||0)-(p.flinch||0),0,1);
  const chomp=ev(t,6.7,.9),tilt=env(ev(t,9.3,2.4,3))*calm,scr=env(ev(t,11.9,2.2,6))*calm*(p.walk>.1?0:1);
  if(chomp>=0)u.jaw.rotation.x+=Math.pow(Math.abs(Math.sin(chomp*Math.PI*3)),.5)*.42*calm;
  u.head.rotation.z+=tilt*.34;u.head.rotation.x+=tilt*.08+scr*.14;
  const a=u.arms[1];
  if(a){a.sh.rotation.x+=-scr*1.25;a.sh.rotation.z+=-scr*.45;a.el.rotation.x+=-scr*(1.45+Math.sin(t*15)*.16)}
  const whip=env(ev(t,7.9,1.3,1));u.tail.forEach((s,i)=>{s.rotation.y+=Math.sin(t*11-i*.9)*.22*whip});
  u.torso.scale.y*=1+Math.sin(t*1.6)*.012;
});
/* Queijinho: lava a cara com as patas, treme as orelhas e vira a cabeça em trancos */
wrap(QUEIJO,(t,p,m)=>{
  if(p.scare)return;const q=m.parts,calm=p.flinch?0:1;
  const wash=env(ev(t,5.6,1.9,1))*calm,ear=env(ev(t,3.4,.55)),snap=ev(t,4.3,1.1,2);
  q.armS.forEach(a=>{const s=Math.sin(t*13+(a.sx>0?Math.PI:0));
    a.ap.rotation.x+=wash*(-1.35+s*.3);a.ap.rotation.z+=-a.sx*wash*.42;a.hand.rotation.x+=wash*s*.4});
  m.head.rotation.x+=wash*(.3+Math.sin(t*13)*.07);
  if(snap>=0)m.head.rotation.z+=(snap<.5?1:-1)*env(snap<.5?snap*2:snap*2-1)*.3*calm;
  q.ears.forEach(e=>{e.ep.rotation.z+=Math.sin(t*38+e.sx)*.3*ear});
});
/* Teia: tamborila as patas em sequência, estala as presas e inclina o corpo para observar */
wrap(TEIA,(t,p,m)=>{
  const q=m.parts,calm=p.shock?0:1,drum=env(ev(t,4.8,1.8))*calm,click=ev(t,3.6,.7,1.3),peek=env(ev(t,7.4,2.6,2))*calm;
  q.legs.forEach((l,i)=>{l.lp.rotation.z=l.lp.rotation.z+Math.max(0,Math.sin(t*14-i*.8))*.34*drum});
  if(click>=0)q.fangs.forEach(f=>{f.fp.rotation.z+=f.sx*Math.abs(Math.sin(click*Math.PI*3))*.42*calm});
  m.group.rotation.z=Math.sin(t*.9)*.05+peek*.3;
  q.hatP.rotation.z+=peek*.18;
});
})();
