/* ===== Noite 6: cenário 'final' (O Dono) =====
   Sala com duas portas (esquerda/direita), ventilação, monitor de câmeras, quadro de fusíveis e lanterna.
   Horas 1-2: ventilação, porta e câmera quebrada. Horas 3-4: raposa na porta, coruja no quadro, olhos vermelho/branco.
   Hora 5: tudo junto. Ponto de salvamento às 5 AM. Uma ameaça por vez (árbitro ATK). */
(function(){
const sc=new THREE.Scene();
sc.background=new THREE.Color(0x020203);sc.fog=new THREE.FogExp2(0x030304,.06);
sc.add(new THREE.AmbientLight(0x2a2e36,.7));
const bulb=new THREE.PointLight(0xffd9a0,1.0,12,1.5);bulb.position.set(0,2.7,.4);sc.add(bulb);
const hallLL=new THREE.PointLight(0xa02818,.55,9,1.5);hallLL.position.set(-8.6,2.4,-.7);sc.add(hallLL);
const hallLR=new THREE.PointLight(0xa02818,.55,9,1.5);hallLR.position.set(8.6,2.4,-.7);sc.add(hallLR);
const eyeR=new THREE.PointLight(0xff2418,0,6,1.6),eyeW=new THREE.PointLight(0xeaf2ff,0,6,1.6);sc.add(eyeR);sc.add(eyeW);
const lamp=new THREE.SpotLight(0xfff0d0,0,18,.4,.45,1.2);sc.add(lamp);sc.add(lamp.target);

const mFloor=mat(0x1b1b1e,{roughness:.95}),mWall=mat(0x2a2c30,{roughness:.9}),mMetal=mat(0x50555c,{roughness:.5,metalness:.6}),
  mDark=mat(0x0b0c0e,{roughness:.8}),mWood=mat(0x3f2d1e,{roughness:.9}),mRed=mat(0x7a1511,{roughness:.8}),mPaper=mat(0xb9ae8f,{roughness:.9});
function add(o,x,y,z){o.position.set(x,y,z);sc.add(o);return o}
const CAM_Z=2.6,CAM_Y=1.3;
/* sala 8x6 (x -4..4, z -3..3) com portas em x=±4, z∈[-1.5,.1] */
add(box(8.4,.1,6.4,mFloor),0,-.05,0);add(box(8.4,.1,6.4,mWall),0,3.05,0);
add(box(8.4,3,.2,mWall),0,1.5,-3.1);add(box(8.4,3,.2,mWall),0,1.5,3.1);
[-1,1].forEach(s=>{
  add(box(.2,3,1.55,mWall),s*4.1,1.5,-2.325);add(box(.2,3,2.95,mWall),s*4.1,1.5,1.625);add(box(.2,.7,1.7,mWall),s*4.1,2.65,-.7);
  /* corredor */
  add(box(7,.1,1.8,mFloor),s*7.6,-.05,-.7);add(box(7,.1,1.8,mWall),s*7.6,3.05,-.7);
  add(box(7,3,.1,mWall),s*7.6,1.5,-1.6);add(box(7,3,.1,mWall),s*7.6,1.5,.2);add(box(.1,3,1.8,mDark),s*11.1,1.5,-.7);
  add(box(.04,.55,.4,mPaper),s*11.04,1.7,-.7);
});
/* portas de ferro deslizantes */
const doors={};
[-1,1].forEach(s=>{
  const g=new THREE.Group();g.position.set(s*3.92,3.6,-.7);sc.add(g);
  g.add(at(box(.1,2.5,1.7,mMetal),0,0,0));for(let i=-3;i<=3;i++)g.add(at(box(.14,2.3,.05,mDark),0,0,i*.24));
  g.add(at(box(.14,.1,1.7,mDark),0,.5,0));
  doors[s<0?'L':'R']={g,s,closed:false,k:0,t:0};
});
/* parede da frente: ventilação e quadro de fusíveis */
add(box(1.5,.9,.12,mDark),0,2.1,-2.97);
const ventBars=[];for(let i=-3;i<=3;i++)ventBars.push(add(box(.05,.8,.06,mMetal),i*.19,2.1,-2.88));
const ventFace=new THREE.Group();ventFace.position.set(0,2.1,-2.9);sc.add(ventFace);
const vfM=emi(0xff2418,4);[-1,1].forEach(s=>ventFace.add(at(sph(.07,vfM,8,8),s*.2,.05,0)));
for(let i=-4;i<=4;i++)ventFace.add(at(box(.03,.08,.02,mat(0xd4cdb0)),i*.065,-.17,0));
ventFace.visible=false;
add(box(1.2,1.1,.14,mDark),-2.3,1.55,-2.95);
const fuseM=[0,1,2].map(i=>{const m=emi(0xffb02e,2.4);add(box(.22,.5,.1,m),-2.65+i*.35,1.6,-2.86);return m});
const lever=add(box(.06,.4,.06,mat(0xc22b20)),-2.3,1.2,-2.86);
add(box(.9,.3,.05,mRed),2.3,1.6,-2.95);
/* mesa e monitor decorativo */
add(box(2.4,.08,.9,mWood),0,.78,1.3);[[-1.1,-.35],[1.1,-.35],[-1.1,.35],[1.1,.35]].forEach(p=>add(box(.07,.78,.07,mMetal),p[0],.39,1.3+p[1]));
add(box(.8,.55,.5,mDark),.6,1.1,1.2);add(box(.2,.2,.2,mMetal),-.8,.92,1.2);
/* cartazes velhos */
[[-3.2,-3.02],[3.0,-3.02]].forEach(p=>add(box(.8,1.1,.03,mPaper),p[0],1.8,p[1]));

/* ---------- O Dono (personagem original: fantasia de bola morta) ---------- */
const DONO=(function(){
  const g=new THREE.Group(),dirty=mat(0x7e6e4c,{roughness:.95}),cloth=mat(0x34261f,{roughness:.9}),dark=mat(0x070606,{roughness:.9}),bone=mat(0xcfc6aa,{roughness:.7}),red=mat(0x7a1511,{roughness:.8}),stuff=mat(0xd9d3c0,{roughness:1});
  const body=new THREE.Group();body.position.set(0,.85,0);g.add(body);
  const belly=sph(.46,dirty,16,12);belly.scale.set(1,1.15,.86);belly.position.set(0,.55,0);body.add(belly);
  const tie=box(.1,.5,.04,red);tie.position.set(0,.55,.4);body.add(tie);
  const tear=box(.3,.4,.05,dark);tear.position.set(.12,.4,.38);tear.rotation.z=.3;body.add(tear);
  for(let i=0;i<5;i++)body.add(at(sph(.05+i%2*.02,stuff,6,6),.02+i*.05,.25+(i%3)*.08,.4));
  const tag=plane(.2,.1,new THREE.MeshBasicMaterial({map:canvasTex(64,32,(c,w,h)=>{c.fillStyle='#d8d0b0';c.fillRect(0,0,w,h);c.fillStyle='#222';c.font='bold 16px monospace';c.fillText('DONO',8,22)})}));tag.position.set(-.2,.75,.405);body.add(tag);
  const head=new THREE.Group();head.position.set(0,1.95,0);g.add(head);
  const hs=sph(.5,dirty,18,14);hs.scale.set(1,.95,.95);head.add(hs);
  head.add(at(sph(.22,bone,10,8),-.22,-.05,.36));
  [[.1,.45,.35,.25],[-.12,.4,.3,-.2]].forEach(a=>head.add(at(box(.03,a[1],.02,dark),a[0],a[3],.47,)));
  [-1,1].forEach(s=>{head.add(at(sph(.16,dirty,10,8),s*.46,.38,0));head.add(at(sph(.1,dark,8,8),s*.17,.1,.43))});
  const erM=emi(0xff2418,4.5),ewM=emi(0xf2f6ff,4.5),eR=[],eW=[];
  [-1,1].forEach(s=>{const a=sph(.05,erM,8,8);a.position.set(s*.17,.1,.5);head.add(a);eR.push(a);const b=sph(.05,ewM,8,8);b.position.set(s*.17,.1,.5);head.add(b);eW.push(b)});
  const hat=cone(.2,.5,red,10);hat.position.set(.15,.62,0);hat.rotation.z=-.4;head.add(hat);
  const jaw=new THREE.Group();jaw.position.set(0,-.2,.2);head.add(jaw);jaw.add(at(box(.46,.1,.36,dirty),0,-.05,.08));
  for(let i=-3;i<=3;i++){jaw.add(at(box(.035,.08,.02,bone),i*.065,.03,.27));head.add(at(box(.035,.08,.02,bone),i*.065,-.17,.4))}
  const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.55,1.5,0);g.add(a);a.add(at(cyl(.08,.06,1.2,cloth,8),0,-.6,0));
    for(let i=0;i<3;i++)a.add(at(cyl(.012,.008,.34,bone,4),-.04+i*.04,-1.35,0));return a});
  const legs=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(s*.2,.9,0);g.add(l);l.add(at(cyl(.12,.1,.9,cloth,8),0,-.45,0));l.add(at(box(.22,.1,.34),0,-.9,.07));return l});
  g.visible=false;
  const m={group:g,head,eyesMode:'off',eyes(mode){m.eyesMode=mode;eR.forEach(e=>e.visible=mode==='red');eW.forEach(e=>e.visible=mode==='white')},
    update(t,dt,p){
      p=p||{};const w=p.walk||0,sc_=p.scare||0;
      legs.forEach((l,i)=>l.rotation.x=Math.sin(t*5+i*Math.PI)*.55*w);
      arms.forEach((a,i)=>{a.rotation.x=Math.sin(t*5+(1-i)*Math.PI)*.4*w+(p.reach||0)*-1.2+(sc_?-1.3:0);a.rotation.z=(i?-1:1)*(-.06+(sc_?.5:0))});
      body.rotation.x=(p.lean||0)+Math.sin(t*10)*.03*w;body.position.y=.85+Math.abs(Math.sin(t*5))*.05*w+Math.sin(t*1.4)*.01;
      head.rotation.y=(p.look||0)+Math.sin(t*.8)*.1;head.rotation.z=Math.sin(t*.5)*.1+(p.tilt||0);head.rotation.x=(p.headX||0)+sc_*.2;
      jaw.rotation.x=sc_?(.55+Math.sin(t*38)*.12):(p.jaw||0)*.5;
      g.position.y=p.baseY||0;
    }};
  m.eyes('off');return m;
})();
ALL_MODELS.push(DONO);scene.add(DONO.group);
JUMP_DEF.dono={m:()=>DONO,sfx:'scareB',dur:1.9,rise:.3,d0:3.4,d1:.8,hy:-.3,fy:-2.35,col:0xff3a2a,zoom:8,pose:()=>({scare:1})};
DEATH_TXT.dono='O Dono pegou você.';

/* ---------- estado ---------- */
const CAMDEF=[{name:'VENTILAÇÃO',pos:[2.6,2.7,2.4],look:[0,1.9,-3]},{name:'CORREDOR ESQ.',pos:[-10.7,2.4,-.7],look:[-4.2,1.2,-.7]},{name:'CORREDOR DIR.',pos:[10.7,2.4,-.7],look:[4.2,1.2,-.7]}];
const V={},HINT={vent:'Ele espiou pela ventilação. Aponte a lanterna para a grade até ele recuar.',door:'Feche a porta do lado certo quando ele chegar, de preferência na cara dele.',
  cam:'Ele quebrou a câmera e veio pela porta. Dê choques nele pelo monitor.',eyes:'Olhos vermelhos pedem a lanterna. Olhos brancos pedem a porta fechada.',wave:'Quando as luzes falham, as portas também.'};
let hud=null,P=null,kdown=false;
const pace=()=>1+Math.min(5,Math.floor(S.t/S.cfg.dur*6))*.1;
const hour=()=>Math.min(5,Math.floor(S.t/S.cfg.dur*6));
const gapD=()=>[rand(10,14),rand(9,13),rand(8,12),rand(7,11),rand(6,10),rand(5,8)][hour()]/ramp();
function reset(){
  Object.assign(V,{yaw:0,mon:false,cam:0,fuses:3,bat:1,lampOn:false,lit:0,timer:7,last:'',flash:0,msg:'',msgT:0,alert:[0,0,0],shocks:0,shockCd:0,cp:false,doorWarn:0});
  P=null;V.P=null;
  ['L','R'].forEach(k=>{const d=doors[k];d.closed=false;d.k=0;d.t=0;d.g.position.y=3.6;d.g.position.z=-.7});
  ventFace.visible=false;DONO.group.visible=false;DONO.eyes('off');RETALHO.group.visible=false;LUME.group.visible=false;
}
function say(m,ms){V.msg=m;V.msgT=(ms||2400)/1000}
const sideX=s=>s==='L'?-1:1;
function placeOwner(x,z,ry,pose,vis){const g=DONO.group;g.visible=vis!==false;g.position.set(x,0,z);g.rotation.y=ry;DONO.update(time,0,pose||{})}
function ownRot(s,facingRoom){return (s==='L'?1:-1)*Math.PI/2*(facingRoom?1:-1)}
/* a lanterna está apontada para o ponto? */
function aimAt(x,y,z,half){
  const cx=0,cy=CAM_Y,cz=CAM_Z,dx=x-cx,dy=y-cy,dz=z-cz,L=Math.hypot(dx,dy,dz)||1,p=camera.rotation.x,yw=V.yaw;
  const fx=-Math.sin(yw)*Math.cos(p),fy=Math.sin(p),fz=-Math.cos(yw)*Math.cos(p);
  return (fx*dx+fy*dy+fz*dz)/L>Math.cos(half||.22);
}
const lampOn=(x,y,z,h)=>V.lampOn&&!V.mon&&aimAt(x,y,z,h);

/* ---------- ações ---------- */
function toggleLamp(){
  if(V.bat<=0&&!V.lampOn){SFX.miss();return}
  V.lampOn=!V.lampOn;SFX.click();
}
function toggleMon(){
  if(BALLGAME.active){return}
  V.mon=!V.mon;SFX.click();V.flash=.15;
  if(V.mon){V.lampOn=false;V.alert=[0,0,0]}
}
function selCam(i){if(!V.mon)return;V.cam=i;V.alert[i]=0;SFX.click();V.flash=.12}
function toggleDoor(k){
  const d=doors[k];
  if(P&&P.type==='door'&&P.side===k&&P.state==='bang'){say('Ele está segurando a porta! Segure a bola.');SFX.miss();return}
  if(!d.closed){
    if(V.fuses<=0){SFX.miss();toast('Sem fusíveis: as portas não fecham!',true,2600);return}
    d.closed=true;d.t=0;SFX.slam();S.shake=Math.max(S.shake,.28);onClosed(k);
  }else{d.closed=false;SFX.clank&&SFX.clank(0)}
}
function doShock(){
  if(!V.mon||V.shockCd>0)return;
  V.shockCd=.7;V.flash=.2;SFX.shock&&SFX.shock(0);flashScreen('rgba(120,200,255,.35)',80);
  if(P&&P.type==='cam'&&P.state==='tamper'&&V.cam===P.cam){
    P.hits++;SFX.hit&&SFX.hit();if(P.hits>=3){flee(true);toast('Ele fugiu da câmera!',false,2000)}
  }
}
function onClosed(k){
  if(!P)return;
  if(P.type==='door'&&P.side===k&&P.state==='at'){P.state='slam';P.t=0;SFX.hit&&SFX.hit();flashScreen('rgba(255,255,255,.3)',80);toast('Porta na cara dele!',false,1800)}
}

/* ---------- padrões ---------- */
const POOL1=['vent','door','cam'],POOL2=['fox','owl','eyes'];
function pickType(){
  const h=hour();let pool=h<2?POOL1:h<4?POOL2:POOL1.concat(POOL2);
  const o=pool.filter(t=>t!==V.last);return o[Math.floor(Math.random()*o.length)];
}
function start(type,side){
  side=side||(Math.random()<.5?'L':'R');
  V.last=type;V.lit=0;
  P={type,side,state:'tell',t:0,lit:0,hits:0,openT:0,pushT:0,grip:0,cam:side==='L'?1:2,color:Math.random()<.5?'red':'white',W:4,swap:false,sw:false,x:0};
  const h=hour();
  if(type==='vent'){P.W=Math.max(3.2,5.2-h*.3);P.tellT=1.1;SFX.clank&&SFX.clank(0)}
  else if(type==='door'){P.state='walk';P.walkT=rand(5,6.8)/pace();P.W=Math.max(1.5,2.6-h*.2);P.x=sideX(side)*10}
  else if(type==='cam'){P.state='tamper';P.W=Math.max(5,7.6-h*.4);V.alert[P.cam]=1;SFX.scratch&&SFX.scratch(0)}
  else if(type==='fox'){P.state='walk';P.walkT=rand(4,5.2)/pace();P.x=sideX(side)*10}
  else if(type==='owl'){P.state='arrive';P.W=6.5}
  else if(type==='eyes'){P.state='tell';P.tellT=1.2;P.W=Math.max(3.2,6-h*.3);P.x=sideX(side)*8.8;P.swap=h>=4&&Math.random()<.6}
  DEATH_TXT.dono=HINT[type==='cam'?'cam':type==='eyes'?'eyes':type==='vent'?'vent':'door'];
}
function flee(good){
  if(!P)return;const t=P.type;
  if(t==='fox'||t==='owl'){P.state=t==='fox'?'leave':'scare';P.t=0;return}
  P.state='flee';P.t=0;DONO.eyes('off');ventFace.visible=false;SFX.flinch&&SFX.flinch(0);
}
function attack(){
  if(!P||P.dead)return;P.dead=true;
  if(BALLGAME.active)BALLGAME.stop();
  const t=P.type;
  if(t==='fox'){jumpscare('retalho')}else jumpscare('dono');
}
const done=()=>{P=null;V.timer=gapD()};
function updPattern(dt){
  if(!P)return;
  P.t+=dt;const t=P.type,sx=sideX(P.side),d=doors[P.side];
  if(t==='vent'){
    if(P.state==='tell'){if(P.t>=P.tellT){P.state='peer';P.t=0;ventFace.visible=true;SFX.scratch&&SFX.scratch(0)}}
    else if(P.state==='peer'){
      const u=clamp(P.t/P.W,0,1);ventFace.scale.set(.7+u*.8,.7+u*.8,.7+u*.8);ventFace.position.z=-2.9+u*.08;ventFace.position.x=Math.sin(P.t*9)*.03*u;
      if(lampOn(0,2.1,-2.9,.26)){P.lit+=dt;if(P.lit>=1)flee(true)}else P.lit=Math.max(0,P.lit-dt*.7);
      if(u>=1)P.state='attack',P.t=0;
    }else if(P.state==='flee'){ventFace.visible=false;if(P.t>1.2)done()}
    else if(P.state==='attack'){ventFace.scale.set(2.2,2.2,2.2);if(P.t>.35)attack()}
  }
  else if(t==='door'){
    if(P.state==='walk'){
      const u=clamp(P.t/P.walkT,0,1);P.x=sx*lerp(10.2,4.75,u);
      if(Math.floor(P.t*2)!==P.step){P.step=Math.floor(P.t*2);SFX.step&&SFX.step(0)}
      if(u>=1){
        if(d.closed){P.state='bang';P.t=0;P.grip=0;startBang()}
        else{P.state='at';P.t=0;SFX.beat&&SFX.beat();toast('Ele está na porta '+(P.side==='L'?'ESQUERDA':'DIREITA')+'!',true,1600)}
      }
    }else if(P.state==='at'){
      if(P.t>=P.W)P.state='attack',P.t=0;
    }else if(P.state==='slam'){
      if(P.t>.35){P.state='flee';P.t=0}
    }else if(P.state==='bang'){
      P.grip=Math.min(1,P.grip+dt*pace()/5.6);BALLGAME.update(dt);BALLGAME.gripBar(P.grip);
      if(Math.floor(P.t*3)!==P.step){P.step=Math.floor(P.t*3);SFX.knock&&SFX.knock(0)}
      if(P.grip>=1){BALLGAME.stop();d.closed=false;d.k=0;P.state='attack';P.t=0;S.shake=.5;SFX.slam&&SFX.slam()}
    }else if(P.state==='flee'){P.x+=sx*dt*3;if(P.t>1.2)done()}
    else if(P.state==='attack'){P.x-=sx*dt*3;if(P.t>.4)attack()}
  }
  else if(t==='cam'){
    if(P.state==='tamper'){
      if(V.mon&&V.cam===P.cam&&Math.random()<dt*3)V.flash=.1;
      if(P.t>=P.W){P.state='break';P.t=0;SFX.glitch&&SFX.glitch();toast('Câmera '+(P.cam+1)+' quebrada! Ele está vindo!',true,2600);P.type='door';P.state='walk';P.t=0;P.walkT=2.8;P.W=Math.max(1.4,2.2-hour()*.12);P.x=sx*10;if(V.mon)toggleMon()}
    }else if(P.state==='flee'){if(P.t>1)done()}
  }
  else if(t==='fox'){
    const F=RETALHO.group;
    if(P.state==='walk'){const u=clamp(P.t/P.walkT,0,1);P.x=sx*lerp(10,4.9,u);if(Math.floor(P.t*2)!==P.step){P.step=Math.floor(P.t*2);SFX.step&&SFX.step(0)}if(u>=1){P.state='door';P.t=0;P.openT=0;P.pushT=0}}
    else if(P.state==='door'){
      if(!d.closed){P.openT+=dt;P.pushT=Math.max(0,P.pushT-dt);
        if(P.openT>=5){P.openT=0;burn()}
        if(V.fuses<=0&&P.openT>2){P.state='enter';P.t=0}}
      else{P.pushT+=dt;P.openT=0;if(P.pushT>=3){P.state='leave';P.t=0}}
    }else if(P.state==='leave'){P.x+=sx*dt*3.4;if(P.t>1.6)done()}
    else if(P.state==='enter'){P.x-=sx*dt*2.5;if(P.t>.5)attack()}
  }
  else if(t==='owl'){
    if(P.state==='arrive'){if(P.t>=1.6){P.state='tamper';P.t=0;P.lit=0}}
    else if(P.state==='tamper'){
      if(lampOn(-2.3,2.3,-2.6,.3)){P.lit+=dt;if(P.lit>=.8){flee(true);SFX.owlScreech&&SFX.owlScreech(0);toast('A coruja fugiu!',false,1800)}}
      else P.lit=Math.max(0,P.lit-dt*.5);
      if(P.t>=P.W&&P.state==='tamper'){P.state='steal';P.t=0;burn(true)}
    }else if(P.state==='steal'||P.state==='scare'){if(P.t>1.7)done()}
  }
  else if(t==='eyes'){
    if(P.state==='tell'){
      if(P.t<P.tellT&&Math.random()<dt*6)V.flash=.06;
      if(P.t>=P.tellT){P.state='eyes';P.t=0;P.lit=0;DONO.eyes(P.color);SFX.beat&&SFX.beat();toast(P.color==='red'?'Olhos vermelhos: use a lanterna!':'Olhos brancos: feche a porta!',false,2200)}
    }else if(P.state==='eyes'){
      const u=clamp(P.t/P.W,0,1);P.x=sx*lerp(8.8,5.4,u);
      if(P.color==='red'){if(lampOn(P.x,1.9,-.7,.2)){P.lit+=dt;if(P.lit>=1.1)flee(true)}else P.lit=Math.max(0,P.lit-dt*.8)}
      else{if(d.closed&&d.k>.85){P.lit+=dt;if(P.lit>=.5){flee(true);SFX.knock&&SFX.knock()}}else P.lit=0}
      if(P.swap&&!P.sw&&u>.5){P.sw=true;P.color=P.color==='red'?'white':'red';DONO.eyes('off');P.t=Math.max(0,P.t-P.W*.2);P.lit=0;SFX.glitch&&SFX.glitch();setTimeout(()=>{if(P&&P.state==='eyes')DONO.eyes(P.color)},220);toast('Os olhos mudaram de cor!',true,1800)}
      if(u>=1&&P.state==='eyes'){P.state='attack';P.t=0}
    }else if(P.state==='flee'){P.x+=sx*dt*3;if(P.t>1.1)done()}
    else if(P.state==='attack'){P.x-=sx*dt*4;if(P.t>.45)attack()}
  }
}
function startBang(){
  closeMonSilent();
  const d=doors[P.side];
  BALLGAME.start({need:2,hold:1.1,moveEvery:7,radius:S.touch?54:46,label:'Segure a bola: ele empurra a porta',
    onProgress(){P.grip=Math.max(0,P.grip-.35);SFX.thud&&SFX.thud(-.5);S.shake=Math.max(S.shake,.25)},
    onDone(){P.state='flee';P.t=0;DONO.eyes('off');SFX.hit&&SFX.hit();toast('Ele desistiu da porta.',false,2000)}});
}
function closeMonSilent(){if(V.mon){V.mon=false}}
function burn(owl){
  if(V.fuses<=0)return;
  V.fuses--;SFX.breaker&&SFX.breaker(0);S.shake=Math.max(S.shake,.3);V.flash=.25;
  toast(owl?'A coruja roubou um fusível!':'Um fusível queimou!',true,2400);
  if(V.fuses<=0)toast('Sem fusíveis: as portas não fecham!',true,3000);
}

/* ---------- posições dos modelos ---------- */
function poseAll(t,dt){
  /* dono */
  const o=DONO.group;let ownerVis=false;
  if(P){
    const sx=sideX(P.side),face=ownRot(P.side,true);
    if(P.type==='door'||(P.type==='eyes'&&P.state!=='tell')){
      if(P.type==='door'&&(P.state==='walk')){placeOwner(P.x,-.7,ownRot(P.side,true),{walk:1,lean:.1,jaw:.3,look:.4},true);ownerVis=true}
      else if(P.type==='door'&&P.state==='at'){placeOwner(sx*4.6,-.7,face,{reach:.3,jaw:.6,lean:.15,look:Math.sin(t*3)*.3},true);ownerVis=true}
      else if(P.type==='door'&&P.state==='bang'){placeOwner(sx*4.55+Math.sin(t*30)*.03,-.7,face,{reach:1,jaw:.8,lean:.2},true);ownerVis=true}
      else if(P.type==='door'&&P.state==='slam'){placeOwner(sx*(4.6+P.t),-.7,face,{reach:0,jaw:0,headX:-.6,lean:-.3},true);ownerVis=true}
      else if(P.type==='door'&&(P.state==='flee')){placeOwner(P.x,-.7,face+Math.PI,{walk:1,lean:.1},true);ownerVis=true}
      else if(P.type==='door'&&P.state==='attack'){placeOwner(sx*lerp(4.6,3.2,clamp(P.t/.4,0,1)),-.7,face,{reach:1,jaw:1,scare:0,lean:.2},true);ownerVis=true}
      else if(P.type==='eyes'){const f=P.state==='flee'?face+Math.PI:face;placeOwner(P.x,-.7,f,{walk:P.state==='attack'||P.state==='flee'?1:.3,jaw:.5,reach:P.state==='attack'?1:.2,lean:.1},true);ownerVis=true}
    }else if(P.type==='cam'&&(P.state==='tamper'||P.state==='flee')){placeOwner(sx*10.2,-.7,-face,{reach:1,jaw:1,lean:.35,look:Math.sin(t*20)*.3},true);ownerVis=true}
  }
  if(!ownerVis)o.visible=false;
  eyeR.intensity=ownerVis&&DONO.eyesMode==='red'&&P&&(P.state==='eyes'||P.state==='attack')?.9:0;
  eyeW.intensity=ownerVis&&DONO.eyesMode==='white'&&P&&(P.state==='eyes'||P.state==='attack')?.9:0;
  eyeR.position.set(P?P.x:0,1.9,-.2);eyeW.position.set(P?P.x:0,1.9,-.2);
  /* raposa */
  const F=RETALHO.group,fox=P&&P.type==='fox'&&P.state!=='tell';
  F.visible=!!fox;
  if(fox){
    const sx=sideX(P.side);F.position.set(P.x,0,-.7);F.rotation.set(0,P.state==='leave'?(P.side==='L'?-1:1)*Math.PI/2:(P.side==='L'?1:-1)*Math.PI/2,0);
    const dc=doors[P.side].closed;
    let pose;
    if(P.state==='walk'||P.state==='leave')pose={walk:1,lean:.1,lock:0,faceDetach:0};
    else if(P.state==='enter')pose={walk:1,scare:1,reach:1,jaw:1};
    else pose={lock:1,lean:.25+Math.sin(t*9)*.05*(dc?1:0),reach:dc?1:.2,jaw:.3,headX:.1,faceDetach:dc?0:clamp(P.openT/5,0,1)*.9,flinch:dc?.2:0};
    RETALHO.update(t,dt,pose);
  }
  /* coruja */
  const L=LUME.group,owl=P&&P.type==='owl';
  L.visible=!!owl;
  if(owl){
    let x=-2.3,y=2.35,z=-2.4,w=.1,sc_=0,cr=0,fl=0,hy=0;
    if(P.state==='arrive'){const u=ease(clamp(P.t/1.6,0,1));x=lerp(-.5,-2.3,u);y=lerp(3.1,2.35,u);z=lerp(0,-2.4,u);w=1-u*.8}
    else if(P.state==='tamper'){w=.3;sc_=Math.max(0,Math.sin(t*7.4))*.6;cr=.5*Math.max(0,Math.sin(t*3.7));hy=Math.sin(t*2)*.5}
    else if(P.state==='steal'){const u=ease(clamp(P.t/1.7,0,1));x=lerp(-2.3,-.6,u);y=lerp(2.35,3.2,u);z=lerp(-2.4,.8,u);w=1;sc_=.8}
    else if(P.state==='scare'){const u=ease(clamp(P.t/1.1,0,1));x=lerp(-2.3,-3,u);y=lerp(2.35,3.2,u);z=lerp(-2.4,.8,u);w=1;fl=1-u*.5}
    L.position.set(x,y,z);L.rotation.set(0,P.state==='steal'||P.state==='scare'?Math.PI*.9:0,0);
    LUME.update(t,dt,{wings:w,eye:1,glow:.7,screech:sc_,hover:1,lock:1,focus:.5,flinch:fl,headY:hy,crouch:cr});
  }
}

/* ---------- HUD ---------- */
function buildHud(){
  if(hud)return;
  const st=document.createElement('style');st.id='fncss';
  st.textContent='.fnhud{display:flex;flex-direction:column;justify-content:space-between;padding-top:46px}.fnhud[hidden]{display:none}'
  +'.fnhud .top{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;pointer-events:none}'
  +'.fnhud .pill{padding:6px 12px;border-radius:8px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.2);font-size:.85rem}'
  +'.fnhud .fz{display:flex;gap:7px}.fnhud .fz i{display:block;width:15px;height:32px;border-radius:4px;background:linear-gradient(#ffd870,#ff9d1a);box-shadow:0 0 8px #ffb02e;transition:all .25s}.fnhud .fz i.off{background:#2a1c14;box-shadow:none}'
  +'.fnhud .bat{width:80px;height:8px;border-radius:5px;background:#000;border:1px solid rgba(255,255,255,.3);overflow:hidden;display:inline-block;vertical-align:middle;margin-left:6px}.fnhud .bat i{display:block;height:100%;background:#ffe28a;width:100%}'
  +'.fnhud .warn{text-align:center;font-size:.92rem;color:#ffb0a0;text-shadow:0 1px 4px #000;min-height:1.4em;pointer-events:none;margin-top:8px}'
  +'.fnhud .warn .bar{height:8px;border-radius:5px;background:rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.25);overflow:hidden;margin:4px auto 0;width:min(60vw,260px)}.fnhud .warn .bar i{display:block;height:100%;background:linear-gradient(90deg,#ffb300,#ff2a1a);width:0}'
  +'.fnhud .bot{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:max(10px,env(safe-area-inset-bottom,0px))}.fnhud .bot .btn{min-width:92px;min-height:50px}'
  +'.fnhud .mon{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:50px 0 max(10px,env(safe-area-inset-bottom,0px));pointer-events:none}.fnhud .mon[hidden]{display:none}'
  +'.fnhud .mon .noise{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 4px);mix-blend-mode:multiply;pointer-events:none}'
  +'.fnhud .mon .cam{position:relative;align-self:flex-start;margin-left:max(14px,var(--sl,0px));padding:3px 10px;background:rgba(0,0,0,.6);color:#7dffb0;font:700 .9rem monospace;border:1px solid rgba(125,255,176,.4)}'
  +'.fnhud .mon .tabs,.fnhud .mon .act{position:relative;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;pointer-events:auto}.fnhud .mon .btn{min-height:46px}.fnhud .mon .btn.on{outline:2px solid #7dffb0}.fnhud .mon .btn.al{animation:fnb .25s infinite alternate;border-color:#ff4a3a}@keyframes fnb{to{opacity:.4}}'
  +'';
  document.head.appendChild(st);
  hud=document.createElement('div');hud.className='sethud fnhud';hud.hidden=true;
  hud.innerHTML='<div><div class="top"><div class="pill fz" id="fnF"><i></i><i></i><i></i></div><div class="pill">Lanterna<span class="bat"><i id="fnBat"></i></span></div></div><div class="warn" id="fnW"></div></div>'
  +'<div class="bot" id="fnBot"><button type="button" class="btn alt" id="fnL">Porta esq. (Q)</button><button type="button" class="btn" id="fnLamp">Lanterna (F)</button><button type="button" class="btn go" id="fnMon">Monitor (C)</button><button type="button" class="btn alt" id="fnR">Porta dir. (E)</button></div>'
  +'<div class="mon" id="fnMonUi" hidden><div><div class="cam" id="fnCamName">CAM</div></div><div class="noise"></div><div><div class="tabs" id="fnTabs"></div><div class="act"><button type="button" class="btn danger" id="fnShock">Choque (Espaço)</button><button type="button" class="btn alt" id="fnL2">Porta esq. (Q)</button><button type="button" class="btn alt" id="fnR2">Porta dir. (E)</button><button type="button" class="btn" id="fnOff">Fechar (C)</button></div></div></div>';
  stage.appendChild(hud);
  const tabs=$('fnTabs');CAMDEF.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=(i+1)+' '+c.name;b.addEventListener('click',()=>selCam(i));tabs.appendChild(b)});
  const w=(id,f)=>$(id).addEventListener('click',e=>{e.preventDefault();f()});
  w('fnL',()=>toggleDoor('L'));w('fnL2',()=>toggleDoor('L'));w('fnR',()=>toggleDoor('R'));w('fnR2',()=>toggleDoor('R'));
  w('fnLamp',toggleLamp);w('fnMon',toggleMon);w('fnOff',toggleMon);w('fnShock',doShock);
}
function syncHud(){
  const fs=$('fnF').children;for(let i=0;i<3;i++)fs[i].classList.toggle('off',i>=V.fuses);
  $('fnBat').style.width=(V.bat*100).toFixed(0)+'%';
  let wt='';
  if(P){
    const sd=P.side==='L'?'ESQUERDO':'DIREITO',pf=P.side==='L'?'esquerda':'direita';
    if(P.type==='vent')wt=P.state==='tell'?'Barulho na ventilação…':P.state==='peer'?'Ele está na ventilação! Mire a lanterna nela.<div class="bar"><i style="width:'+(P.lit*100).toFixed(0)+'%"></i></div>':'';
    else if(P.type==='door'){
      if(P.state==='walk')wt='Passos no corredor '+sd+'…';
      else if(P.state==='at')wt='Ele está na porta '+pf+'! Feche agora!<div class="bar"><i style="width:'+(P.t/P.W*100).toFixed(0)+'%"></i></div>';
      else if(P.state==='bang')wt='Ele empurra a porta! Segure a bola.';
    }
    else if(P.type==='cam'&&P.state==='tamper')wt='Interferência na câmera '+(P.cam+1)+'! Choque nele pelo monitor ('+P.hits+'/3)';
    else if(P.type==='fox'){
      if(P.state==='walk')wt='Passos no corredor '+sd+'…';
      else if(P.state==='door'){const dc=doors[P.side].closed;wt=dc?'Segurando a porta… ela sai em '+Math.max(0,3-P.pushT).toFixed(1)+' s':'A raposa está na porta '+pf+'! Feche!<div class="bar"><i style="width:'+(P.openT/5*100).toFixed(0)+'%"></i></div>'}
    }
    else if(P.type==='owl'&&(P.state==='tamper'||P.state==='arrive'))wt='A coruja mexe no quadro de fusíveis! Mire a lanterna nela.<div class="bar"><i style="width:'+(P.lit/.8*100).toFixed(0)+'%"></i></div>';
    else if(P.type==='eyes'){
      if(P.state==='tell')wt='Algo se move no corredor '+sd.toLowerCase()+'…';
      else if(P.state==='eyes')wt=(P.color==='red'?'Olhos vermelhos: lanterna nele!':'Olhos brancos: feche a porta '+(P.side==='L'?'esquerda':'direita')+'!')+'<div class="bar"><i style="width:'+(P.t/P.W*100).toFixed(0)+'%"></i></div>';
    }
  }
  if(V.msgT>0&&!wt)wt=V.msg;
  const w=$('fnW');if(w.dataset.t!==wt){w.innerHTML=wt;w.dataset.t=wt}
  const lt=doors.L.closed?'Abrir esq. (Q)':'Porta esq. (Q)',rt=doors.R.closed?'Abrir dir. (E)':'Porta dir. (E)';
  $('fnL').textContent=lt;$('fnL2').textContent=lt;$('fnR').textContent=rt;$('fnR2').textContent=rt;
  $('fnMonUi').hidden=!V.mon;$('fnBot').style.display=V.mon||BALLGAME.active?'none':'';
  if(V.mon){
    $('fnCamName').textContent='CAM '+(V.cam+1)+' · '+CAMDEF[V.cam].name;
    [...$('fnTabs').children].forEach((b,i)=>{b.classList.toggle('on',i===V.cam);b.classList.toggle('al',V.alert[i]>0&&i!==V.cam)});
    const sk=$('fnShock');sk.disabled=V.shockCd>0;
  }
}

/* ---------- ciclo do cenário ---------- */
regSet('final',{
  scene:sc,
  enter(n,cfg){
    buildHud();reset();camera.rotation.order='YXZ';
    ALL_MODELS.forEach(m=>{m.group.visible=false});
    adopt(sc,DONO);adopt(sc,RETALHO);adopt(sc,LUME);
    hud.hidden=false;$('nightLbl').textContent='Noite 6';
    ATK.reg('D',{busy:()=>!!P,due:dt=>!P&&V.timer-dt*ramp()<=0,push:s=>{V.timer=s+1/60}});
    if(progress.checkpoint&&cfg.checkpointAt){S.t=cfg.checkpointAt;V.cp=true;V.timer=5;toast('Ponto de salvamento: você volta às 5 AM.',false,4200)}
    else toast(cfg.intro,false,5200);
    setTimeout(()=>{if(S.set==='final')toast(S.touch?'Arraste para olhar para os lados. Botões embaixo.':'Mouse: olhar. Q/E: portas. F: lanterna. C: monitor.',false,5000)},5400);
  },
  exit(){if(hud)hud.hidden=true;camera.rotation.order='XYZ';if(BALLGAME.active)BALLGAME.stop();P=null;lamp.intensity=0;eyeR.intensity=eyeW.intensity=0},
  update(dt){
    if(!ADM.fzTime)S.t+=dt;
    if(S.t>=S.cfg.dur){win();return}
    if(!V.cp&&S.t>=S.cfg.checkpointAt){V.cp=true;progress.checkpoint=1;writeSave(progress);toast('Ponto de salvamento: 5 AM',false,3200)}
    V.msgT=Math.max(0,V.msgT-dt);V.shockCd=Math.max(0,V.shockCd-dt);V.flash=Math.max(0,V.flash-dt);
    /* diretor */
    if(!P){V.timer-=(ADM.fzEn?0:dt)*ramp();if(V.timer<=0&&!ADM.fzEn){start(pickType())}}
    else if(!ADM.fzEn)updPattern(dt);
    if(S.mode!=='play')return;
    /* portas */
    ['L','R'].forEach(k=>{
      const d=doors[k];d.k=lerp(d.k,d.closed?1:0,1-Math.exp(-14*dt));
      d.g.position.y=3.6-2.4*d.k;d.g.position.z=-.7+(P&&P.state==='bang'&&P.side===k?Math.sin(time*40)*.03:0);
      if(d.closed){d.t+=dt;if(d.t>8&&!(P&&P.type==='door'&&P.side===k&&P.state==='bang')){d.closed=false;SFX.clank&&SFX.clank(0);say('O motor da porta esquentou e abriu.')}}
    });
    /* lanterna */
    if(V.lampOn){V.bat=Math.max(0,V.bat-dt/44);if(V.bat<=0){V.lampOn=false;SFX.miss&&SFX.miss();say('A bateria acabou. Espere recarregar.')}}
    else V.bat=Math.min(1,V.bat+dt/60);
    /* luz da sala */
    const tam=P&&P.type==='owl'&&P.state==='tamper';
    bulb.intensity=1.0*(tam?(.3+Math.random()*.9):(Math.random()<.015?.55:1));
    fuseM.forEach((m,i)=>{m.emissiveIntensity=i<V.fuses?2.4*(tam&&Math.random()<.3?.2:1):.05});
    lever.rotation.z=lerp(lever.rotation.z,tam?-.9:.4,1-Math.exp(-10*dt));
    poseAll(time,dt);
    if(BALLGAME.active&&!(P&&P.state==='bang'))BALLGAME.stop();
    syncHud();
  },
  view(dt){
    V.yaw=lerp(V.yaw,-ptr.x*1.25,1-Math.exp(-8*dt));
    camera.position.set(Math.sin(time*.9)*.004,CAM_Y,CAM_Z);
    camera.rotation.set(-ptr.y*.2,V.yaw,0);
    lamp.position.copy(camera.position);
    const p=camera.rotation.x,fx=-Math.sin(V.yaw)*Math.cos(p),fz=-Math.cos(V.yaw)*Math.cos(p),fy=Math.sin(p);
    lamp.target.position.set(fx*8,CAM_Y+fy*8,CAM_Z+fz*8);
    lamp.intensity=V.lampOn&&!V.mon?2.4*(V.bat<.15?(Math.random()<.5?.4:1):1):0;
  },
  render(r){
    if(V.mon){
      const c=CAMDEF[V.cam];monCam.position.set(c.pos[0]+Math.sin(time*.5)*.12,c.pos[1],c.pos[2]);monCam.lookAt(c.look[0],c.look[1],c.look[2]);
      if(V.flash>0&&Math.random()<.5)return true;
      r.render(sc,monCam);return true;
    }
    return false;
  },
  key(e,k){
    if(k==='KeyQ'){toggleDoor('L');return true}
    if(k==='KeyE'){toggleDoor('R');return true}
    if(k==='KeyF'){toggleLamp();return true}
    if(k==='KeyC'||k==='Tab'){toggleMon();return true}
    if(k==='Digit1'||k==='Digit2'||k==='Digit3'){if(V.mon)selCam(+k.slice(5)-1);return true}
    if(k==='Space'||k==='Enter'){doShock();return true}
    return false;
  }
});
if(window.__mod)Object.assign(window.__mod,{FIN:V,finDoors:doors,finStart:(t,s)=>{if(P)P=null;start(t,s)},finP:()=>P,finScene:sc,DONO});
})();
