/* ---------- rodada 5: coelho, raposa, coruja, chefão, jumpscares e atmosfera ---------- */
Object.assign(S,{brkV:0,brkNeed:5,flick:0});
BOLINHAO.group.rotation.order='YXZ';
const eyeLight=new THREE.PointLight(0xffc84a,0,7,1.5);scene.add(eyeLight);
const VIG=document.querySelector('.fx.vignette');

/* ---- visão e lanterna sobre um ponto qualquer ---- */
function beamOnPoint(x,y,z,ang){
  if(!S.lightOn||S.flashBroken||S.view!=='office'||S.hideK>.3)return false;
  const p=camPos(),d=rayDir(...aimXY());
  const vx=x-p[0],vy=y-p[1],vz=z-p[2],l=Math.hypot(vx,vy,vz)||1;
  return(d[0]*vx+d[1]*vy+d[2]*vz)/l>Math.cos(ang);
}
function lookDot(x,y,z){
  const p=camPos(),d=rayDir(0,0),vx=x-p[0],vy=y-p[1],vz=z-p[2],l=Math.hypot(vx,vy,vz)||1;
  return(d[0]*vx+d[1]*vy+d[2]*vz)/l;
}
function faceCam(x,z){const p=camPos();return Math.atan2(p[0]-x,p[2]-z)}
const flashAge=o=>{o.flAge+=0;return o.flAge<.14?o.flAge/.14:Math.max(0,1-(o.flAge-.14)/.9)};

/* ================= Elástico: só avança quando ninguém está olhando ================= */
const E_PTS=[[-2.6,-1.95],[-1.8,-1.8],[-1.05,-1.4],[-.45,-1.0]];
function ePos(k){
  const f=clamp(k/4,0,1)*(E_PTS.length-1),i=Math.min(E_PTS.length-2,Math.floor(f)),u=f-i;
  return[lerp(E_PTS[i][0],E_PTS[i+1][0],u),lerp(E_PTS[i][1],E_PTS[i+1][1],u)];
}
function eHead(){const k=Math.min(S.E.k,3.6),p=ePos(k);return[p[0],1.0+clamp(k/3.6,0,1)*.95,p[1]]}
function eObserved(){
  if(S.view!=='office'||S.hideK>.35)return false;
  const h=eHead();return lookDot(h[0],h[1],h[2])>Math.cos(.5);
}
function updateE(dt){
  const E=S.E,cfg=S.cfg;
  E.flAge+=dt;E.fl=flashAge(E);E.cd=Math.max(0,E.cd-dt);E.gl=Math.max(0,E.gl-dt*2.4);
  if(E.lunge>0){E.lunge+=dt;if(E.lunge>.4)jumpscare('elastico');return}
  if(!E.active){
    E.timer-=dt*ramp();
    if(E.timer<=0){E.active=true;E.k=.4;E.gl=1;E.stg=0;E.tick=.6;E.exp=0;SFX.stretch();toast('Algo se mexeu no canto da sala. Fique de olho no coelho.',true,3600)}
    return;
  }
  const h=eHead(),obs=eObserved();E.obs=obs;
  if(obs)E.k=Math.max(0,E.k-dt*(E.k>2.4?1.6:1.1));
  else{
    const hidden=S.hideK>.9,r=cfg.eRate*ramp()*(S.view==='cam'?1.35:1)*(S.dark?.5:1);
    E.k=Math.min(hidden?3.6:4,E.k+r*dt);
  }
  const stg=Math.floor(E.k);
  if(stg!==E.stg){if(stg>E.stg&&!obs){E.gl=Math.max(E.gl,.6);SFX.servo(E.k/4)}E.stg=stg}
  E.tick-=dt;if(E.tick<=0&&!obs){SFX.servo(E.k/4);E.tick=1.3-.8*E.k/4}
  if(E.k>1.5&&E.cd<=0&&beamOnPoint(h[0],h[1],h[2],.28)){
    E.exp+=dt;
    if(E.exp>=.35){E.k=Math.max(0,E.k-1.9);E.cd=4;E.flAge=0;E.exp=0;E.gl=.5;cineElastico();SFX.retract();toast('Elástico recolheu os membros com a luz!',false,2600)}
  }else E.exp=Math.max(0,E.exp-dt*2);
  if(E.k<=.02){E.active=false;E.k=0;E.timer=rand(cfg.eGap[0],cfg.eGap[1]);E.gl=1}
  else if(E.k>=4){E.lunge=.001;SFX.stretch()}
}
function applyE(t,dt){
  const E=S.E,g=ELASTICO.group;
  if(!(E.lunge>0||E.active||E.gl>0)){g.visible=false;return}
  if(E.active)E.dk=E.k;
  const k=E.dk||0,u=clamp(k/4,0,1);
  let[x,z]=ePos(Math.min(k,3.8));
  if(E.lunge>0){const p=camPos(),d=rayDir(0,0),w=ease(Math.min(1,E.lunge/.4));x=lerp(x,p[0]+d[0]*1.0,w);z=lerp(z,p[2]+d[2]*1.0,w)}
  g.visible=true;g.position.set(x,0,z);g.rotation.set(0,faceCam(x,z),0);
  ELASTICO.update(t,dt,{crouch:lerp(.95,.6,clamp((k-.8)/2.4,0,1)),ext:clamp((k-1.8)/2,0,1)*.9,neck:clamp((k-2.4)/1.6,0,1)*.5,legExt:clamp((k-1.2)/2.8,0,1)*.2,
    lean:u*.45,lock:E.obs?1:.2,flinch:E.fl,reach:k>3?1:0,headX:-u*.2,jaw:k>3?.4:0,scare:E.lunge>0?1:0});
  glitchApply(g,E.gl,t);
}

/* ================= Retalho: reage ao uso das câmeras ================= */
const R_OFF=[-2.15,-.7];
function rPlace(cam){const R=S.R;R.cam=cam;R.state='lurk';R.watch=0;R.lurkT=0;R.faceK=0;R.gl=1;R.fo=false;SFX.glitch()}
function updateR(dt){
  const R=S.R,cfg=S.cfg,W=cfg.rWatch;
  R.flAge+=dt;R.fl=flashAge(R);R.gl=Math.max(0,R.gl-dt*2.2);
  if(R.state==='away'){
    R.timer-=dt*ramp();
    if(R.timer<=0){const ok=[0,1,2,3].filter(i=>i!==R.last);rPlace(ok[Math.floor(Math.random()*ok.length)])}
  }else if(R.state==='lurk'){
    const onCam=S.view==='cam',w=onCam&&S.camIdx===R.cam;
    R.lurkT+=dt;
    if(w)R.watch+=dt;else if(onCam)R.watch+=dt*.3;else R.watch=Math.max(0,R.watch-dt*.5);
    R.faceK=clamp((R.watch-W[1])/(W[2]-W[1]),0,1);
    if(R.watch>=W[1]&&!R.fo){R.fo=true;SFX.faceOff();if(w)flashScreen('rgba(120,240,255,.25)',90)}
    if(R.watch<W[1]*.7)R.fo=false;
    if(R.watch>=W[2]){
      R.state='office';R.dead=cfg.rWindow;R.hold=0;R.gl=1;R.faceK=1;
      SFX.thud(-.6);SFX.glitch();closeCam();flashScreen('rgba(255,255,255,.4)',120);S.shake=.8;
      toast('Retalho saiu da câmera e perdeu o rosto! Ilumine-a com a lanterna.',true,4600);
    }else if(!w&&R.watch<.3&&R.lurkT>cfg.rLurk){
      R.state='away';R.last=R.cam;R.timer=rand(cfg.rGap[0],cfg.rGap[1])*.45;R.gl=1;
    }
  }else if(R.state==='office'){
    R.dead-=dt*(S.view==='cam'?1.7:1);
    const h=rHead();
    if(beamOnPoint(h[0],h[1],h[2],.3))R.hold+=dt;else R.hold=Math.max(0,R.hold-dt*.7);
    if(R.hold>=1.6){
      R.state='away';R.last=R.cam;R.faceK=0;R.watch=0;R.timer=rand(cfg.rGap[0],cfg.rGap[1])+6;R.flAge=0;R.gl=1;
      SFX.faceSnap();cineRetalho();toast('Rosto no lugar! Retalho foi embora.',false,2800);
    }else if(R.dead<=0)jumpscare('retalho');
  }
}
function rHead(){return[R_OFF[0],1.5,R_OFF[1]]}
function applyR(t,dt){
  const R=S.R,g=RETALHO.group;
  const inOff=R.state==='office';
  if(!(R.state==='lurk'||inOff||R.gl>0)||(R.cam<0&&!inOff)){g.visible=false;return}
  let x,y=0,z,ry,pose;const W=S.cfg.rWatch;
  if(inOff){
    x=R_OFF[0];z=R_OFF[1];ry=faceCam(x,z);
    pose={faceDetach:clamp(1-R.hold/1.6,0,1),lock:1,reach:R.dead<3?1:.4,lean:.12,flinch:R.fl,jaw:.3,headX:.05};
  }else{
    const n=J_NODES[R.cam].p,c=CAMS[R.cam].pos;x=n[0];y=n[1];z=n[2];ry=Math.atan2(c[0]-x,c[2]-z);
    pose={faceDetach:R.faceK,lock:R.watch>W[0]?1:0,crouch:R.watch>W[0]?.12:0,lean:R.watch>W[1]?.2:0,headY:0};
  }
  g.visible=true;g.position.set(x,y,z);g.rotation.set(0,ry,0);
  RETALHO.update(t,dt,pose);
  glitchApply(g,R.gl,t);
}

/* ================= apagão: Lume e o disjuntor ================= */
const L_EYE=[[-2.4,2.15,-1.8],[-.9,2.3,-1.7],[.5,1.95,-1.15]];
function blackoutOn(msg){
  S.dark=1;S.brkV=0;closeCam();flashScreen('rgba(0,0,0,.6)',160);SFX.blackout();
  if(msg)toast(msg,true,4600);
}
function blackoutOff(){S.dark=0;S.brkV=0;SFX.power();flashScreen('rgba(255,255,255,.25)',100)}
function breakerTap(){
  if(!S.dark||S.mode!=='play'||S.paused)return;
  S.brkV=Math.min(S.brkNeed,S.brkV+1);SFX.breaker();S.shake=Math.max(S.shake,.15);
  if(S.brkV>=S.brkNeed){
    if(S.L.state==='dark')lumeRepelled();
    else if(S.B.state==='dark')bossDarkWon();
    else if(S.admDark){S.admDark=false;blackoutOff();toast('A luz voltou (apagão de teste).',false,2200)}
  }
}
function startLume(){
  const L=S.L;L.state='dark';L.stage=0;L.stageT=0;L.gl=1;L.cd=0;L.exp=0;S.brkNeed=S.cfg.lTaps;
  blackoutOn('Faltou luz! Aperte o disjuntor (B) e ilumine os olhos da coruja.');SFX.hoot(-.6);
}
function lumeRepelled(){
  const L=S.L;L.state='away';L.timer=rand(S.cfg.lGap[0],S.cfg.lGap[1]);L.gl=1;
  blackoutOff();SFX.owlScreech();toast('A luz voltou. Lume fugiu.',false,2800);
}
function updateL(dt){
  const L=S.L,cfg=S.cfg;
  L.flAge+=dt;L.fl=flashAge(L);L.cd=Math.max(0,L.cd-dt);L.gl=Math.max(0,L.gl-dt*2.2);
  if(L.state==='away'){
    L.timer-=dt*ramp();
    if(L.timer<=0&&!S.dark&&!S.lock.open)startLume();
  }else if(L.state==='dark'){
    L.stageT+=dt;
    const e=L_EYE[Math.min(2,L.stage)];
    if(L.cd<=0&&beamOnPoint(e[0],e[1],e[2],.3)){
      L.exp+=dt;
      if(L.exp>=.45){L.stage=Math.max(0,L.stage-1);L.stageT=0;L.cd=2.6;L.exp=0;L.flAge=0;cineLume();SFX.owlScreech();toast('Lume recuou com a luz!',false,1800)}
    }else L.exp=Math.max(0,L.exp-dt*2);
    if(L.stageT>=cfg.lStage){
      L.stage++;L.stageT=0;L.gl=.6;SFX.hoot(e[0]/3);
      if(L.stage>=3)jumpscare('lume');
    }
  }
}
function applyL(t,dt){
  const L=S.L,g=LUME.group;
  if(!(L.state==='dark'||L.gl>0)){g.visible=false;return}
  const st=Math.min(2,L.stage),e=L_EYE[st];
  g.visible=true;g.position.set(e[0],e[1]-1.27,e[2]);g.rotation.set(0,faceCam(e[0],e[2]),0);
  LUME.update(t,dt,{wings:[.15,.55,1][st],eye:1,glow:st/2,screech:st===2?.6:0,hover:1,lock:1,focus:.2+st*.3,flinch:L.fl,headY:st<2?Math.sin(t*.8)*.4:0});
  glitchApply(g,L.gl,t);
}

/* ================= Bolinhão: chefão da noite 4 ================= */
const BOSS_SC=.78,B_OFF=[-.4,-1.75],B_DARK=[[-7.2,-1.0],[-3.75,-.95],[-1.0,-1.45]];
BOLINHAO.group.scale.setScalar(BOSS_SC);
const nodeXZ=i=>{const p=J_NODES[i].p;return[p[0],p[2]]};
function bossAnchor(x,z,ry){const B=S.B;B.px=x;B.pz=z;B.pry=ry}
function bossStart(){
  const B=S.B,c=S.cfg;
  Object.assign(B,{state:'intro',t:0,hp:c.bossHp,max:c.bossHp,phase:1,timer:6,dead:0,stun:0,last:'',stage:0,stageT:0,mouth:0,cd:0,exp:0,gl:1,step:0,roared:false,lx:-9.2,fx:-9.2,dmgT:0});
  bossAnchor(-10.4,-1,Math.PI/2);
  $('bossBar').hidden=false;$('bossHp').style.width='100%';
}
function bossHead(){const B=S.B;return[B.px,2.0,B.pz]}
function bossDir(){const B=S.B,p=camPos(),dx=p[0]-B.px,dz=p[2]-B.pz,l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]}
function bossMouth(){const B=S.B,d=bossDir();return[B.px+d[0]*.45,1.9,B.pz+d[1]*.45]}
function beamOnB(){const h=bossHead();return beamOnPoint(h[0],h[1],h[2],.26)}
function dazzleB(){
  const J=S.J,door=S.door;
  J.exp=0;J.cd=6;J.stall=2.2;J.flAge=0;door.grip=Math.max(0,door.grip-.2);
  S.B.flAge=0;cineBoss('flinch');SFX.hurt();toast('Bolinhão recuou com a luz! A porta afrouxou.',false,3000);
}
function bossDamage(n){
  const B=S.B;B.hp=Math.max(0,B.hp-n);B.flAge=0;B.dmgT=1;
  $('bossHp').style.width=(B.hp/B.max*100).toFixed(1)+'%';
  if(B.hp<=0){bossDie();return}
  const ph=B.hp<30?3:B.hp<60?2:1;
  if(ph>B.phase){B.phase=ph;toast(ph===2?'Bolinhão enfureceu! Agora ele apaga as luzes.':'Bolinhão está no limite! Ataques mais rápidos.',true,4200);SFX.roar();S.shake=.8}
}
function bossDie(){
  const B=S.B;B.state='dead';B.dead=0;closeLock();if(S.dark)blackoutOff();
  S.door.by=null;if(S.door.state==='holding')S.door.state='idle';
  SFX.collapse();cineBoss('die');toast('Bolinhão está desabando!',false,4200);
}
function bossLurkAgain(){
  const B=S.B,pm=B.phase>=3?.6:B.phase===2?.8:1;
  B.state='lurk';B.t=0;B.timer=rand(S.cfg.bGap[0],S.cfg.bGap[1])*pm;B.gl=1;B.lx=nodeXZ(4)[0];
}
function bossPick(){
  const B=S.B,opts=B.phase===1?['roar','charge']:['roar','charge','dark'];
  let a=opts[Math.floor(Math.random()*opts.length)];
  if(a===B.last)a=opts[(opts.indexOf(a)+1)%opts.length];
  B.last=a;
  if(a==='charge')bossCharge();else if(a==='roar')bossRoar();else bossDark();
}
function bossCharge(){
  const B=S.B;B.state='charge';B.t=0;B.fx=B.lx;B.dur=1.25*(B.phase>=3?.8:1);B.step=0;
  SFX.roar();toast('Bolinhão está correndo para a porta!',true,2800);
}
function bossGrab(){
  const B=S.B,door=S.door;
  door.state='holding';door.by='boss';door.grip=0;door.angle=.1;S.J.exp=0;S.J.cd=0;S.J.stall=0;
  B.state='grab';B.t=0;bossAnchor(-4.45,-.95,Math.PI/2);
  SFX.knock();SFX.slam();S.shake=.8;toast('Bolinhão agarrou a porta! Feche o trinco!',true,4200);
}
function bossDoorWon(){
  const B=S.B;bossDamage(S.cfg.bHitCharge);
  if(B.state==='dead')return;
  B.state='stun';B.stun=3.4;B.t=0;bossAnchor(nodeXZ(4)[0]-1.4,-1,Math.PI/2);B.gl=.6;
  SFX.hurt();cineBoss('hit');toast('Bolinhão bateu na porta! Dano no chefão.',false,3200);
}
function bossRoar(){
  const B=S.B;closeCam();
  B.state='roar';B.t=0;B.mouth=0;B.gl=1;
  const x=B_OFF[0],z=B_OFF[1];bossAnchor(x,z,faceCam(x,z));
  SFX.glitch();toast('Bolinhão vai rugir! Lanterna na boca dele ou esconda-se (Espaço)!',true,3600);
}
function bossDark(){
  const B=S.B;B.state='dark';B.t=0;B.stage=0;B.stageT=0;B.cd=0;B.exp=0;S.brkNeed=S.cfg.bTaps;
  blackoutOn('Apagão! Bolinhão vem no escuro: disjuntor (B) e lanterna nos olhos dele!');SFX.roar();
}
function bossDarkWon(){
  const B=S.B;blackoutOff();B.stage=0;bossDamage(S.cfg.bHitDark);
  if(B.state==='dead')return;
  B.state='stagger';B.stun=2.8;B.t=0;bossAnchor(-3.75,-.95,Math.PI/2);B.gl=.6;SFX.hurt();cineBoss('hit');
  toast('A luz voltou! Bolinhão cambaleou.',false,3000);
}
function bossDarkEye(st){const p=B_DARK[Math.min(2,st)];return[p[0],1.95,p[1]]}
function updateB(dt){
  const B=S.B,cfg=S.cfg,door=S.door;
  if(B.state==='off')return;
  B.t+=dt;B.flAge+=dt;B.fl=flashAge(B);B.gl=Math.max(0,B.gl-dt*2);B.cd=Math.max(0,B.cd-dt);B.dmgT=Math.max(0,B.dmgT-dt);
  const pm=B.phase>=3?.6:B.phase===2?.8:1;
  if(B.state==='intro'){
    if(B.t>1.2&&!B.roared){B.roared=true;SFX.roar();S.shake=.5;toast('Algo enorme está no corredor…',true,3800)}
    if(B.t>=5){B.state='lurk';B.t=0;B.timer=rand(cfg.bGap[0],cfg.bGap[1])*pm;B.lx=nodeXZ(3)[0]}
  }else if(B.state==='lurk'){
    B.step+=dt;if(B.step>.62){B.step=0;SFX.bearStep(-.8)}
    B.timer-=dt*ramp();if(B.timer<=0)bossPick();
  }else if(B.state==='charge'){
    B.step+=dt;if(B.step>.26){B.step=0;SFX.bearStep(-.5);S.shake=Math.max(S.shake,.25)}
    if(B.t>=B.dur){
      if(door.state==='idle')bossGrab();
      else{SFX.thud(-.7);S.shake=.7;bossAnchor(-4.6,-1,Math.PI/2);B.state='retreat';B.t=0;toast('A porta trancada o segurou.',false,2400)}
    }
  }else if(B.state==='grab'){
    if(!(door.state==='holding'&&door.by==='boss')&&B.state==='grab'){bossLurkAgain()}
  }else if(B.state==='roar'){
    const mo=bossMouth(),T=cfg.bRoar*(B.phase>=3?.85:1);
    if(B.t>.5&&beamOnPoint(mo[0],mo[1],mo[2],.26))B.mouth+=dt;else B.mouth=Math.max(0,B.mouth-dt*.6);
    if(B.mouth>=1){
      bossDamage(cfg.bHitRoar);
      if(B.state!=='dead'){B.state='stagger';B.stun=3.4;B.t=0;B.gl=.5;SFX.hurt();cineBoss('mouth');toast('A luz queimou a boca dele! Dano no chefão.',false,3200)}
    }else if(B.t>=T){
      if(S.hideK>.85){B.state='retreat';B.t=0;SFX.roar();S.shake=1;flashScreen('rgba(255,120,40,.3)',160);toast('Você se escondeu. O rugido passou.',false,2800)}
      else jumpscare('bolinhao');
    }
  }else if(B.state==='stagger'||B.state==='stun'){
    B.stun-=dt;B.sparkT=(B.sparkT||0)-dt;
    if(B.sparkT<=0){B.sparkT=.14;sparks(B.px,1.4,B.pz,3,0xff9a40,1.6)}
    if(B.stun<=0)bossLurkAgain();
  }else if(B.state==='retreat'){
    if(B.t>.9)B.gl=Math.max(B.gl,.7);
    if(B.t>1.4)bossLurkAgain();
  }else if(B.state==='dark'){
    B.stageT+=dt;
    const e=bossDarkEye(B.stage);
    if(B.cd<=0&&beamOnPoint(e[0],e[1],e[2],.3)){
      B.exp+=dt;
      if(B.exp>=.5){B.stage=Math.max(0,B.stage-1);B.stageT=0;B.cd=3;B.exp=0;B.flAge=0;B.gl=.4;cineBoss('flinch');SFX.roar()}
    }else B.exp=Math.max(0,B.exp-dt*2);
    if(B.stageT>=cfg.bStage*(B.phase>=3?.85:1)){
      B.stage++;B.stageT=0;B.gl=.5;SFX.bearStep(-.3);S.shake=Math.max(S.shake,.5+.2*B.stage);
      if(B.stage>=3)jumpscare('bolinhao');
    }
  }else if(B.state==='dead'){
    B.dead+=dt;
    if(B.dead>=4.2)win();
  }
}
function applyB(t,dt){
  const B=S.B,g=BOLINHAO.group;
  if(B.state==='off'){g.visible=false;return}
  let x=B.px,z=B.pz,ry=B.pry,rx=0;
  const pose={walk:0,furnace:.35,eyes:1,flinch:B.fl,lock:.8,maw:0};
  if(B.state==='intro'){const u=clamp(B.t/4.5,0,1),a=nodeXZ(3);x=lerp(-11.2,a[0],ease(u));z=-1;ry=Math.PI/2;pose.walk=u<1?.9:0}
  else if(B.state==='lurk'){
    const a=nodeXZ(3),b=nodeXZ(4),ph=B.t*.35,u=.5+.5*Math.sin(ph);
    x=lerp(a[0],b[0],u);z=-1;B.lx=x;ry=Math.PI/2+Math.sin(t*.3)*.2;
    pose.walk=clamp(Math.abs(Math.cos(ph))*1.4,0,1);pose.headY=Math.sin(t*.4)*.5;pose.furnace=.35+.15*Math.sin(t*2);pose.maw=.05;
  }else if(B.state==='charge'){
    const u=ease(clamp(B.t/(B.dur||1.25),0,1));x=lerp(B.fx,-4.45,u);z=-1+.05*u;ry=Math.PI/2;pose.walk=1.7;pose.crouch=.25;pose.furnace=.9;pose.maw=.35;pose.reach=.4;
  }else if(B.state==='grab'){pose.reach=1;pose.crouch=.25;pose.maw=.3;pose.furnace=.9}
  else if(B.state==='roar'){
    const m=clamp(B.t/1.6,0,1);pose.maw=m;pose.roar=clamp((B.t-1.2)/.6,0,1);pose.furnace=.4+B.t*.4;pose.reach=.3;ry=faceCam(x,z);
  }else if(B.state==='stagger'||B.state==='stun'){pose.stagger=1;pose.crouch=.2;pose.furnace=.5;pose.eyes=.6;pose.maw=.3}
  else if(B.state==='retreat'){pose.walk=.5;pose.furnace=.5;pose.maw=.1}
  else if(B.state==='dark'){
    const st=Math.min(2,B.stage),p=B_DARK[st];x=p[0];z=p[1];ry=st>=1?faceCam(x,z):Math.PI/2;
    pose.maw=st*.3;pose.furnace=.7+st*.3;pose.reach=st>=2?.8:0;pose.walk=0;
  }else if(B.state==='dead'){
    const d=B.dead;pose.stagger=1;pose.crouch=clamp(d/1.5,0,1);pose.furnace=Math.max(0,1.2-d*.4);pose.eyes=Math.max(0,1-d/2);pose.maw=.5;
    rx=-Math.min(1.35,Math.max(0,d-1.4)*.8);
  }
  g.visible=true;g.position.set(x,0,z);g.rotation.set(rx,ry,0);
  let sc=BOSS_SC;
  if(B.gl>0){const j=Math.sin(t*90)*B.gl;g.scale.set(sc*(1+j*.12),sc*(1+Math.sin(t*71)*B.gl*.08),sc*(1+Math.sin(t*57)*B.gl*.12));g.visible=B.gl<.5||Math.random()>B.gl*.5}
  else g.scale.setScalar(sc);
  BOLINHAO.update(t,dt,pose);
}

/* ================= jumpscares exclusivos ================= */
const JUMP_DEF={
  jorjao:{m:()=>JORJAO,sfx:'scareJ',dur:1.7,rise:.2,d0:2.0,d1:.95,hd0:2.7,hd1:1.24,sc:.55,hy:-.16,fy:-2.12,col:0xff4a3a,zoom:6,pose:()=>({jaw:1,grip:0,reach:1,scare:1,baseY:0,pitch:0,gape:.85})},
  queijo:{m:()=>QUEIJO,sfx:'scareQ',dur:1.7,rise:.16,d0:2.2,d1:.8,hd0:1.9,hd1:.76,sc:.55,hy:-.1,fy:-.72,col:0xff4a3a,zoom:8,pose:()=>({scan:0,tilt:.15,claw:true,scare:1,leap:1,hiss:1})},
  elastico:{m:()=>ELASTICO,sfx:'scareE',dur:1.5,rise:.3,d0:3.2,d1:.85,hy:-.1,fy:-1.8,col:0xffe06a,zoom:7,pose:()=>({scare:1,lock:1})},
  retalho:{m:()=>RETALHO,sfx:'scareR',dur:1.6,rise:.18,d0:2.6,d1:.8,hy:-.08,fy:-1.6,col:0x4be8ff,zoom:8,pose:()=>({scare:1,faceDetach:1,reach:1,lock:1})},
  lume:{m:()=>LUME,sfx:'scareL',dur:1.6,rise:.22,d0:3.4,d1:.9,hy:.0,fy:-1.3,col:0xffd94a,zoom:9,up:1.3,pose:()=>({scare:1,lock:1,glow:1,eye:1})},
  bolinhao:{m:()=>BOLINHAO,sfx:'scareB',dur:2.3,rise:.26,d0:3.8,d1:1.5,hd0:3.6,hd1:1.85,sc:.55,hy:-.1,li:.4,fy:-2.0,col:0xff7a1a,zoom:10,pose:()=>({scare:1,lock:1,maw:1,furnace:1.4,roar:1,headX:.9})}
};
const JS_VEC=new THREE.Vector3();
/* no susto, Jorjão e Queijinho encolhem e chegam mais perto: mesma imagem na tela, sem a mesa na frente */
var JSCALED=null;
function jumpReset(){if(JSCALED){JSCALED.rotation.order='XYZ';JSCALED.scale.setScalar(JSCALED.userData.js0||1);JSCALED=null}}
function jumpscare(who,preview){
  const def=JUMP_DEF[who];
  if(S.mode==='jump'||!def)return;
  jumpReset();
  /* pre: o susto toca inteiro, mas o jogo continua depois (painel de ADM: imortal ou prévia) */
  S.mode='jump';S.jump={who,t:0,ay:0,pre:preview===false?false:(!!preview||ADM.god)};
  closeLock();closeCam();S.hiding=false;S.lightOn=false;S.door.by=null;
  /* susto sempre na cena principal: traz os modelos de volta, põe a câmera de frente na sala de segurança */
  if(S.set!=='office'||ADOPTED.size){reclaimAll();ptr.x=0;ptr.y=0;S.yaw=0;S.pitch=0;S.hideK=0;S.view='office'}
  ALL_MODELS.forEach(m=>{m.group.visible=m===def.m()});
  TEIA.group.visible=false;
  ambient(false);SFX[def.sfx]();$('btnDoor').hidden=true;$('btnBreaker').hidden=true;$('bossBar').hidden=true;
  zoomPunch(-def.zoom,.32);S.shake=1;
  if(who==='bolinhao')cineBurst(50,46);
}
function updateJump(dt){
  const j=S.jump,def=JUMP_DEF[j.who],model=def.m(),g=model.group;
  j.t+=dt;
  const k=ease(Math.min(1,j.t/def.rise)),p=camPos(),d=rayDir(0,0);
  const sh=Math.min(1,j.t/.08);
  const dist=lerp(def.d0,def.d1,k)+Math.sin(j.t*55)*.03*sh;
  const px=p[0]+d[0]*dist,pz=p[2]+d[2]*dist,jit=(Math.random()-.5)*.05*sh;
  g.visible=true;g.rotation.set(0,Math.atan2(p[0]-px,p[2]-pz),0);
  const sc=def.sc||1;if(def.sc){if(JSCALED!==g){g.userData.js0=g.scale.x;JSCALED=g}g.scale.setScalar(sc)}
  g.position.set(px+jit,p[1]+def.fy,pz);
  /* coreografia própria: {x,y,z,rx,ry,rz,s} em relação à câmera */
  const mv=def.move?def.move(j.t):null;
  if(mv){
    if(JSCALED!==g){g.userData.js0=g.scale.x;JSCALED=g}
    g.scale.setScalar((def.sc||g.userData.js0||1)*(mv.s||1));
    g.rotation.order='YXZ';g.rotation.x=mv.rx||0;g.rotation.y+=mv.ry||0;g.rotation.z=mv.rz||0;
  }
  if(def.cues){if(j.cue===undefined)j.cue=0;while(j.cue<def.cues.length&&j.t>=def.cues[j.cue][0]){def.cues[j.cue][1]();j.cue++}}
  model.update(time,dt,def.pose(j.t,k));
  /* alinha a cabeça à altura dos olhos da câmera, onde quer que o modelo termine */
  if(g.updateMatrixWorld&&model.head&&model.head.getWorldPosition){
    try{
      g.updateMatrixWorld(true);model.head.getWorldPosition(JS_VEC);
      const want=p[1]+def.hy*sc+(def.up?def.up*(1-k):0);
      j.ay=lerp(j.ay,want-JS_VEC.y,1-Math.exp(-30*dt));
      g.position.y+=j.ay;
      /* focinhos longos: mantém a cabeça (não os pés) à distância certa, sem a câmera entrar nela */
      if(def.hd1){
        const hl=Math.hypot(d[0],d[2])||1,hx=d[0]/hl,hz=d[2]/hl;
        const off=lerp(def.hd0,def.hd1,k)*sc-((JS_VEC.x-p[0])*hx+(JS_VEC.z-p[2])*hz);
        g.position.x+=hx*off;g.position.z+=hz*off;
      }
      if(mv){
        const hl=Math.hypot(d[0],d[2])||1,fx=d[0]/hl,fz=d[2]/hl,rx=-fz,rz=fx;
        g.updateMatrixWorld(true);model.head.getWorldPosition(JS_VEC);
        const lat=(JS_VEC.x-p[0])*rx+(JS_VEC.z-p[2])*rz;
        g.position.x+=rx*((mv.x||0)-lat)-fx*(mv.z||0)+jit;g.position.z+=rz*((mv.x||0)-lat)-fz*(mv.z||0);
        g.position.y+=mv.y||0;
      }
    }catch(e){}
  }
  jumpLight.color.setHex(def.col);jumpLight.position.set(p[0],p[1]+.2,p[2]);
  jumpLight.intensity=j.t<def.dur-.1?(Math.random()<.7?2.6:.6)*(def.li||1):0;
  S.shake=1;
  if(j.t>def.dur){if(j.pre)admEndPreview();else endGame(false,{who:j.who})}
}

/* ================= cutscenes dos novos ================= */
function cineElastico(){
  const h=eHead(),[sx,sy]=worldToScreen(h[0],h[1],h[2]);
  S.glareK=1;cineGlare(sx,sy);cineBurst(sx,sy);cineText('SPROING!','#ffe27a',850);
  slowmo(.3,.55);zoomPunch(5,.5);S.shake=Math.max(S.shake,.6);sparks(h[0],h[1],h[2],12,0xffe9a0,1.8);
}
function cineRetalho(){
  const h=rHead(),[sx,sy]=worldToScreen(h[0],h[1],h[2]);
  S.glareK=1;cineGlare(sx,sy);cineBurst(sx,sy);cineBars(true,1000);cineText('CLAC!','#8fe8ff',850);
  slowmo(.28,.6);zoomPunch(6,.55);sparks(h[0],h[1],h[2],16,0x8fe8ff,2);
}
function cineLume(){
  const e=L_EYE[Math.min(2,S.L.stage)],[sx,sy]=worldToScreen(e[0],e[1],e[2]);
  S.glareK=1;cineGlare(sx,sy);cineBurst(sx,sy);cineText('HUUUU!','#ffd94a',850);
  slowmo(.35,.5);zoomPunch(4,.45);S.shake=Math.max(S.shake,.5);sparks(e[0],e[1],e[2],10,0xffe08a,1.6);
}
function cineBoss(kind){
  const h=bossHead(),[sx,sy]=worldToScreen(h[0],h[1],h[2]);
  if(kind==='die'){cineBars(true,3600);cineText('ROOOAAR!','#ff9a40',1500);slowmo(.18,1.8);zoomPunch(6,1.4);S.shake=1;sparks(h[0],1.4,h[2],40,0xff9a40,3);cineBurst(50,50);return}
  S.glareK=1;cineGlare(sx,sy);cineBurst(sx,sy);
  if(kind==='mouth'){cineBars(true,1200);cineText('KRAAAH!','#ff9a40',900);slowmo(.22,.7);zoomPunch(8,.6);S.shake=1;sparks(h[0],1.9,h[2],26,0xffb060,2.8)}
  else if(kind==='hit'){cineText('BAM!','#ffe27a',800);slowmo(.3,.5);zoomPunch(6,.5);S.shake=1;sparks(h[0],1.4,h[2],18,0xffe27a,2.4)}
  else{cineText('GRRR!','#ffb347',700);slowmo(.4,.45);zoomPunch(3,.4);S.shake=Math.max(S.shake,.6);sparks(h[0],h[1],h[2],8,0xffb347,1.6)}
}

/* ================= atmosfera: tensão, batimento, eventos de ambiente ================= */
function updateAtmos(dt){
  const cfg=S.cfg,en=cfg.en;let k=0;
  if(S.door.state==='holding')k=Math.max(k,S.door.grip);
  if(en.q&&S.Q.state==='peek')k=Math.max(k,S.Q.spot/cfg.spot);
  if(en.e&&S.E.active)k=Math.max(k,clamp((S.E.k-1)/3,0,1));
  if(en.r){
    if(S.R.state==='lurk')k=Math.max(k,S.R.watch/cfg.rWatch[2]*.8);
    else if(S.R.state==='office')k=Math.max(k,.7+.3*(1-S.R.dead/cfg.rWindow));
  }
  if(S.dark)k=Math.max(k,.6+.13*(S.L.state==='dark'?S.L.stage:S.B.stage));
  if(en.b)k=Math.max(k,({lurk:.35,intro:.4,charge:.8,grab:.9,roar:.7+.3*clamp(S.B.t/cfg.bRoar,0,1),dark:.8})[S.B.state]||.3);
  S.tension=lerp(S.tension,k,1-Math.exp(-2.5*dt));
  ambientTension(S.tension);
  S.beatT-=dt;
  if(S.tension>.45&&S.beatT<=0){SFX.beat();S.beatT=lerp(1,.42,S.tension)}
  S.brkV=Math.max(0,S.brkV-dt*.55);
  S.flick=Math.max(0,S.flick-dt*2.5);
  S.ambT-=dt;
  if(S.ambT<=0){S.ambT=rand(7,15)*(1.25-.55*S.tension);ambientEvent()}
}
function ambientEvent(){
  const r=Math.random(),pan=(Math.random()-.5)*1.6;
  if(r<.2)SFX.creak(pan);
  else if(r<.4)SFX.pipe(pan);
  else if(r<.55)SFX.distant(pan);
  else if(r<.7)SFX.radio(pan);
  else if(r<.82){SFX.glitch();S.flick=1}
  else if(r<.92)SFX.whoosh(pan);
  else SFX.thud(pan);
  if(Math.random()<.35)S.flick=Math.max(S.flick,.7);
}
/* luz do escritório, apagão, brilho dos olhos e pulso da vinheta (chamado todo quadro) */
function atmosFx(t,dt){
  S.darkK=lerp(S.darkK,S.dark?1:0,1-Math.exp(-7*dt));
  ambLight.intensity=.3*(1-S.darkK*.82);
  const L=S.L,B=S.B;
  let on=0;
  if(S.mode==='play'&&S.dark){
    if(L.state==='dark'){const e=L_EYE[Math.min(2,L.stage)];eyeLight.color.setHex(0xffc84a);eyeLight.position.set(e[0],e[1]-.1,e[2]+.3);on=.9}
    else if(B.state==='dark'){const e=bossDarkEye(B.stage);eyeLight.color.setHex(0xff6a2a);eyeLight.position.set(e[0],e[1]-.2,e[2]+.5);on=1.3}
  }
  eyeLight.intensity=lerp(eyeLight.intensity,on,1-Math.exp(-12*dt));
  if(VIG)VIG.style.opacity=(.82+S.tension*.18+Math.sin(t*(2+S.tension*6))*.06*S.tension).toFixed(3);
}
function hudNew(){
  const en=S.cfg.en;
  sync('enE',!!en.e,v=>{$('alE').hidden=!v});
  sync('enR',!!en.r,v=>{$('alR').hidden=!v});
  sync('enL',!!en.l,v=>{$('alL').hidden=!v});
  sync('enB',!!en.b,v=>{$('alB').hidden=!v});
  sync('enJ',!!(en.j||en.b),v=>{$('alDoor').hidden=!v});
  sync('enQ',!!en.q,v=>{$('alVent').hidden=!v});
  sync('enT',!!en.t,v=>{$('alCam').hidden=!v});
  sync('alE',!!(en.e&&S.E.active&&S.E.k>1.3),v=>$('alE').classList.toggle('on',v));
  sync('alR',!!(en.r&&(S.R.state==='office'||(S.R.state==='lurk'&&S.R.watch>S.cfg.rWatch[0]))),v=>$('alR').classList.toggle('on',v));
  sync('alL',!!S.dark,v=>$('alL').classList.toggle('on',v));
  sync('alB',!!(en.b&&['charge','grab','roar','dark'].includes(S.B.state)),v=>$('alB').classList.toggle('on',v));
  sync('brk',!!S.dark,v=>{$('btnBreaker').hidden=!v});
  if(S.dark)$('brkFill').style.width=(S.brkV/S.brkNeed*100).toFixed(0)+'%';
  sync('boss',!!(en.b&&S.B.state!=='off'),v=>{$('bossBar').hidden=!v});
}
const DEATH_TXT={
  jorjao:'Jorjão abriu a porta. Assim que ele agarrar, feche o trinco e acerte as 3 marcas verdes.',
  queijo:'Queijinho viu você. Quando ele olhar para a sala, esconda-se embaixo da mesa (Espaço) ou acenda a lanterna na grade.',
  elastico:'Elástico se esticou até você. Ele só avança quando você não olha: mantenha o olhar nele e use a lanterna para empurrá-lo de volta.',
  retalho:'Retalho perdeu o rosto e te encontrou. Quando ela sair da câmera, mantenha a lanterna no rosto dela por 1,5 segundo.',
  lume:'Lume apareceu no escuro. Aperte o disjuntor (B) várias vezes e use a lanterna nos olhos dela para empurrá-la de volta.',
  bolinhao:'Bolinhão pegou você. No rugido: lanterna na boca dele ou esconda-se. Na investida: feche o trinco. No apagão: disjuntor e lanterna nos olhos.'
};
