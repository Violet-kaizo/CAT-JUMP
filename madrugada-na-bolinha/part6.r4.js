/* ---------- configuração das noites ---------- */
const NIGHTS=[
  {dur:240,jGap:[11,17],hold:14,qFirst:[24,34],qGap:[28,42],spot:5.0,scan:9,tFirst:[10,16],tGap:[12,20],tBreak:10,lockSpeed:2.4,lockW:.78},
  {dur:270,jGap:[9,14],hold:12,qFirst:[16,26],qGap:[22,34],spot:4.2,scan:9,tFirst:[8,13],tGap:[9,15],tBreak:8,lockSpeed:3.0,lockW:.62},
  {dur:300,jGap:[7,11],hold:10,qFirst:[10,18],qGap:[16,26],spot:3.5,scan:10,tFirst:[6,10],tGap:[7,11],tBreak:6.5,lockSpeed:3.6,lockW:.5}
];
const HOURS=['12 AM','1 AM','2 AM','3 AM','4 AM','5 AM','6 AM'];
const SIT={x:0,y:1.22,z:1.15}, UNDER={x:0,y:.5,z:-.05};
const ptr={x:0,y:0};
const S={
  mode:'title',night:0,cfg:NIGHTS[0],t:0,view:'office',camIdx:0,hiding:false,hideK:0,
  glareK:0,lightOn:false,flashBroken:false,flashUses:0,yaw:0,pitch:0,shake:0,paused:false,jump:null,beatT:0,
  door:{state:'idle',grip:0,angle:0,lockT:0},
  J:{node:5,timer:9,from:5,k:1,walk:0,gripK:0,boxT:0,boxN:0,exp:0,cd:0,stall:0,fl:0,flAge:9},
  Q:{state:'away',timer:30,t:0,spot:0,exposure:0,ventK:0,reachK:0,at:0,broke:false,fl:0,stunT:0,stunAge:0,landed:false},
  T:{state:'away',cam:-1,last:-1,timer:12,crack:0,zapT:0,zapAge:0,sparkT:0},
  cams:CAMS.map(()=>({broken:false,reboot:0,rebooting:false})),
  shock:{charge:1},
  lock:{open:false,hits:0,a:0,dir:1,speed:2.4,target:0,w:.7}
};
const ease=k=>k*k*(3-2*k);
const ramp=()=>1+clamp(S.t/S.cfg.dur,0,1)*.35;

/* ---------- visão, mira e lanterna (matemática simples) ---------- */
function camPos(){
  const k=ease(S.hideK);
  return[lerp(SIT.x,UNDER.x,k),lerp(SIT.y,UNDER.y,k),lerp(SIT.z,UNDER.z,k)];
}
function rayDir(nx,ny){
  let x=nx*FOV_TAN*(W/H),y=-ny*FOV_TAN,z=-1;
  const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;
  const cp=Math.cos(S.pitch),sp=Math.sin(S.pitch);
  const y1=y*cp-z*sp,z1=y*sp+z*cp;
  const cf=Math.cos(-S.yaw),sf=Math.sin(-S.yaw);
  return[x*cf+z1*sf,y1,-x*sf+z1*cf];
}
/* mouse: a lanterna segue o ponteiro. Toque: a lanterna mira no centro da tela. */
function aimXY(){return S.touch?[0,0]:[ptr.x,ptr.y]}
function beamOnVent(){
  if(!S.lightOn||S.flashBroken||S.view!=='office'||S.hideK>.3)return false;
  const p=camPos(),d=rayDir(...aimXY());
  let vx=VENT_POINT.x-p[0],vy=VENT_POINT.y-p[1],vz=VENT_POINT.z-p[2];
  const l=Math.hypot(vx,vy,vz);vx/=l;vy/=l;vz/=l;
  return d[0]*vx+d[1]*vy+d[2]*vz>Math.cos(.16);
}
function beamOnJ(){
  if(!S.lightOn||S.flashBroken||S.view!=='office'||S.hideK>.3)return false;
  const p=camPos(),d=rayDir(...aimXY()),g=JORJAO.group.position;
  let vx=g.x-p[0],vy=g.y+1.7-p[1],vz=g.z-p[2];const l=Math.hypot(vx,vy,vz)||1;vx/=l;vy/=l;vz/=l;
  return d[0]*vx+d[1]*vy+d[2]*vz>Math.cos(.21);
}
function updateView(dt){
  const hid=S.hideK>.5;
  const sm=1-Math.exp(-(S.touch?16:7)*dt);
  S.yaw=lerp(S.yaw,ptr.x*(hid?.3:1.15),sm);
  S.pitch=lerp(S.pitch,-ptr.y*(hid?.12:.4),sm);
  S.hideK=clamp(S.hideK+(S.hiding?1:-1)*dt/.38,0,1);
  const p=camPos(),sh=S.shake*.05;
  camera.position.set(p[0]+(Math.random()-.5)*sh,p[1]+(Math.random()-.5)*sh,p[2]);
  camera.rotation.set(S.pitch,-S.yaw,0);
  S.shake=Math.max(0,S.shake-dt*2.2);
  deskLight.intensity=ease(S.hideK)*.55;
  $('hideVeil').classList.toggle('on',S.hideK>.6);
  const on=S.lightOn&&!S.flashBroken&&S.view==='office'&&S.hideK<.4&&(S.mode==='play');
  const d=rayDir(...aimXY());
  flashSpot.position.set(p[0]+.16,p[1]-.1,p[2]-.05);
  flashSpot.target.position.set(p[0]+d[0]*9,p[1]+d[1]*9,p[2]+d[2]*9);
  flashSpot.intensity=lerp(flashSpot.intensity,on?2.8+(S.glareK||0)*7:0,1-Math.exp(-30*dt));
  flashLens.material.emissiveIntensity=on?1.6:0;
  flashModel.visible=S.view==='office'&&S.hideK<.5&&S.mode!=='jump';
}

/* ---------- porta e Jorjão ---------- */
function angDiff(a,b){let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d}
function updateJ(dt){
  const J=S.J,door=S.door,cfg=S.cfg;
  if(door.state==='locked'){door.lockT-=dt;if(door.lockT<=0)door.state='idle'}
  if(door.state==='slam'){door.angle=lerp(door.angle,0,1-Math.exp(-20*dt));if(door.angle<.01){door.angle=0;door.state='locked'}}
  J.flAge+=dt;J.fl=J.flAge<.14?J.flAge/.14:Math.max(0,1-(J.flAge-.14)/1.0);
  J.stall=Math.max(0,J.stall-dt);J.cd=Math.max(0,J.cd-dt);
  if(door.state==='holding'){
    if(S.lightOn&&!S.lock.open&&J.cd<=0&&beamOnJ()){J.exp+=dt;if(J.exp>=.5)dazzleJ()}else J.exp=Math.max(0,J.exp-dt*2);
    door.grip+=dt/cfg.hold*(S.lock.open?.6:1)*(J.stall>0?.12:1);
    door.angle=.1+door.grip*1.05+(Math.random()-.5)*.012;
    if(door.grip>=1){jumpscare('jorjao');return}
  }else if(door.state==='idle'){
    J.timer-=dt*ramp();
    if(J.timer<=0&&J.node<5){
      if(J.node===4&&door.state!=='idle'){J.timer=.5}
      else{
        const from=J.node;J.node++;J.timer=rand(cfg.jGap[0],cfg.jGap[1]);
        const a=J_NODES[from].p,b=J_NODES[J.node].p;
        J.from=from;J.k=Math.hypot(a[0]-b[0],a[2]-b[2])<12?0:1;
        if(J.node>=3)SFX.step(-.7);
        if(J.node===5){
          door.state='holding';door.grip=0;door.angle=.1;SFX.knock();
          toast('Jorjão agarrou a porta! Feche com o trinco ou ofusque-o com a lanterna.',true,4600);
        }
      }
    }
  }
  if(J.node>=3&&door.state!=='locked'){J.boxT-=dt;if(J.boxT<=0){SFX.box(J.boxN++,-.6);J.boxT=.72}}
  doorPivot.rotation.y=door.angle;
}
function dazzleJ(){
  const J=S.J,door=S.door;
  J.exp=0;J.cd=6;J.stall=2.6;J.flAge=0;door.grip=Math.max(0,door.grip-.22);
  cineJorjao();SFX.flinch(-.7);
  toast('Jorjão se encolheu com a luz! A porta afrouxou.',false,3200);
}
function applyJ(t,dt){
  const J=S.J,door=S.door;
  const a=J_NODES[J.from].p,b=J_NODES[J.node].p,n=J_NODES[J.node];
  if(J.k<1)J.k=Math.min(1,J.k+dt/.9);
  const k=ease(J.k);
  const gx=lerp(a[0],b[0],k),gz=lerp(a[2],b[2],k),gy=lerp(a[1],b[1],k);
  JORJAO.group.position.set(gx,gy,gz);
  JORJAO.group.rotation.y=n.ry;
  J.walk=J.k<1?1:0;
  J.gripK=lerp(J.gripK,door.state==='holding'?1:0,1-Math.exp(-6*dt));
  JORJAO.update(t,dt,{walk:J.walk,jaw:door.state==='holding'?.12:0,grip:J.gripK,baseY:gy,flinch:J.fl});
  hallLight.intensity=1.25+(J.node>=4?Math.sin(t*37)*.35*(Math.random()<.5?1:.2):0);
}

/* ---------- minigame do trinco ---------- */
const dialArc=$('lockArc'),dialNeedle=$('lockNeedle'),dialPips=$('lockPips').children;
(function(){
  const tk=$('lockTicks');
  for(let i=0;i<24;i++){
    const a=i*TAU/24,l=document.createElementNS('http://www.w3.org/2000/svg','line');
    l.setAttribute('x1',Math.sin(a)*82);l.setAttribute('y1',-Math.cos(a)*82);
    l.setAttribute('x2',Math.sin(a)*(i%6?88:92));l.setAttribute('y2',-Math.cos(a)*(i%6?88:92));
    tk.appendChild(l);
  }
})();
function setArc(){
  const L=S.lock,R=70,a1=L.target-L.w/2,a2=L.target+L.w/2;
  const p=a=>(Math.sin(a)*R).toFixed(2)+' '+(-Math.cos(a)*R).toFixed(2);
  dialArc.setAttribute('d','M '+p(a1)+' A '+R+' '+R+' 0 '+(L.w>Math.PI?1:0)+' 1 '+p(a2));
}
function newTarget(){S.lock.target=(S.lock.a+rand(1.3,TAU-1.3))%TAU;setArc()}
function openLock(){
  if(S.mode!=='play'||S.door.state!=='holding'||S.lock.open)return;
  if(S.view==='cam')closeCam();
  if(S.hiding)S.hiding=false;
  const L=S.lock;L.open=true;L.hits=0;L.a=rand(0,TAU);L.dir=1;L.speed=S.cfg.lockSpeed;L.w=S.cfg.lockW;
  newTarget();
  for(const p of dialPips)p.classList.remove('on');
  $('lock').hidden=false;
}
function closeLock(){S.lock.open=false;$('lock').hidden=true}
function lockHit(){
  const L=S.lock;if(!L.open)return;
  if(Math.abs(angDiff(L.a,L.target))<=L.w/2+.06){
    L.hits++;SFX.hit();dialPips[L.hits-1].classList.add('on');
    if(L.hits>=3){
      closeLock();
      S.door.state='slam';S.door.grip=0;S.door.lockT=12;
      SFX.slam();S.shake=.8;flashScreen('rgba(255,255,255,.35)',90);
      S.J.exp=0;S.J.stall=0;S.J.node=1;S.J.from=1;S.J.k=1;S.J.timer=rand(S.cfg.jGap[0],S.cfg.jGap[1])+4;
      toast('Porta trancada. Jorjão recuou.',false,3000);
    }else{newTarget();L.speed*=1.1}
  }else{
    SFX.miss();S.door.grip=Math.min(.97,S.door.grip+.12);L.dir*=-1;L.speed*=1.05;
    flashScreen('rgba(255,40,30,.28)',110);
  }
}
function updateLock(dt){
  const L=S.lock;if(!L.open)return;
  L.a=(L.a+L.dir*L.speed*dt+TAU)%TAU;
  dialNeedle.setAttribute('transform','rotate('+(L.a*180/Math.PI).toFixed(1)+')');
  $('lockGrip').style.width=(S.door.grip*100).toFixed(0)+'%';
}

/* ---------- ventilação e Queijinho ---------- */
function flashUse(){
  S.flashUses++;
  const pips=$('pips').children;
  for(let i=0;i<3;i++)pips[i].classList.toggle('on',i<S.flashUses);
  if(S.flashUses>=3){S.Q.state='attack';S.Q.at=0;S.Q.broke=false;S.Q.landed=false;cineLunge();toast('Ele vai pular!',true,1500)}
  else{
    const Q=S.Q;Q.state='stun';Q.stunAge=0;Q.stunT=S.flashUses===1?.75:1.0;Q.leaveRate=3.4;Q.exposure=0;
    SFX.flinch(.8);flashScreen('rgba(255,255,255,.4)',100);cineQueijo(S.flashUses);
    toast('Queijinho recuou. Usos da lanterna: '+S.flashUses+' de 3.',false,3200);
  }
}
function updateQ(dt){
  const Q=S.Q,cfg=S.cfg;
  if(Q.state==='away'){
    Q.timer-=dt*ramp();
    if(Q.timer<=0){Q.state='peek';Q.t=0;Q.spot=0;Q.exposure=0;Q.leaveRate=2.2;Q.scratchT=1.2;SFX.clank();toast('Barulho na ventilação!',true,3000)}
  }else if(Q.state==='peek'){
    Q.t+=dt;Q.ventK=Math.min(1,Q.ventK+dt*3);
    if(Q.t>.5)Q.reachK=Math.min(1,Q.reachK+dt*1.4);
    Q.scratchT-=dt;if(Q.scratchT<=0){SFX.scratch();Q.scratchT=rand(2,3.2)}
    const hidden=S.hideK>.9;
    if(beamOnVent())Q.exposure+=dt;else Q.exposure=Math.max(0,Q.exposure-dt*1.5);
    if(Q.exposure>=.9){flashUse();return}
    if(!hidden&&Q.exposure<.05&&Q.reachK>.6)Q.spot+=dt;
    else if(hidden)Q.spot=Math.max(0,Q.spot-dt*1.4);
    if(Q.spot>=cfg.spot){jumpscare('queijo');return}
    if(Q.t>=cfg.scan&&Q.spot<cfg.spot*.5){Q.state='leave';Q.leaveRate=2.2}
  }else if(Q.state==='stun'){
    Q.stunAge+=dt;Q.stunT-=dt;
    Q.fl=Math.min(1,Q.stunAge/.12)*(Q.stunT>.3?1:Math.max(0,Q.stunT/.3));
    if(Q.stunT<=0){Q.state='leave';Q.fl=0}
  }else if(Q.state==='leave'){
    Q.fl=Math.max(0,(Q.fl||0)-dt*2.5);
    Q.reachK=Math.max(0,Q.reachK-dt*(Q.leaveRate||2.2));
    if(Q.reachK<=0){Q.ventK=Math.max(0,Q.ventK-dt*3);if(Q.ventK<=0){Q.state='away';Q.timer=rand(cfg.qGap[0],cfg.qGap[1]);SFX.clank()}}
  }else if(Q.state==='attack'){
    Q.at+=dt;
    const p=camPos(),d=rayDir(0,0),g=QUEIJO.group;
    const front=[p[0]+d[0]*.8,p[1]-.62,p[2]+d[2]*.8];
    if(Q.at>=.3&&!Q.landed){Q.landed=true;S.shake=Math.max(S.shake,.8);SFX.clank()}
    if(Q.at<.3){
      const k=ease(Q.at/.3);
      g.position.set(lerp(3.85,front[0],k),lerp(Q_DUCT.y,front[1],k),lerp(Q_DUCT.z,front[2],k));
    }else if(Q.at<1.25){
      g.position.set(front[0]+(Math.random()-.5)*.04,front[1]+(Math.random()-.5)*.04,front[2]);
      if(!Q.broke){
        Q.broke=true;S.flashBroken=true;S.lightOn=false;
        SFX.shock();SFX.crack();flashScreen('#bfeaff',280);S.shake=1;
        toast('A lanterna quebrou! Queijinho levou um choque e fugiu.',true,4500);
        $('flashInfo').classList.add('broken');$('flashLbl').textContent='Lanterna quebrada';
        officeLamp.intensity=.7;cineBreak();
      }
    }else if(Q.at<2.1){
      const k=ease((Q.at-1.25)/.85);
      g.position.set(lerp(front[0],3.85,k),lerp(front[1],Q_DUCT.y,k),lerp(front[2],Q_DUCT.z,k));
    }else{
      Q.state='away';Q.reachK=0;Q.ventK=0;Q.timer=rand(cfg.qGap[0],cfg.qGap[1])+14;
    }
    Q.fl=Q.at<1.25?0:Math.max(0,1-(Q.at-1.25)/.85);
    const sp=Q.at>.3&&Q.at<1.4;
    jumpLight.color.setHex(0x9fe8ff);jumpLight.position.set(p[0],p[1]+.1,p[2]-.3);
    jumpLight.intensity=sp?(Math.random()<.6?4:.5):0;
    return;
  }
}
function applyQ(t,dt){
  const Q=S.Q,g=QUEIJO.group;
  ventGrate.rotation.z=-1.25*ease(Q.ventK);
  if(Q.state!=='attack'){
    g.position.set(lerp(5.5,3.85,ease(Q.reachK)),Q_DUCT.y,Q_DUCT.z);
    g.rotation.set(0,Q_DUCT.ry,0);
    jumpLight.intensity=S.mode==='jump'?jumpLight.intensity:0;
  }else{
    const p=camPos();
    g.rotation.set(0,Math.atan2(p[0]-g.position.x,p[2]-g.position.z),0);
  }
  g.visible=Q.ventK>.02||Q.state==='attack';
  const still=Q.state==='stun';
  QUEIJO.update(t,dt,{scan:still?0:Math.sin(Q.t*1.1)*.9*ease(Q.reachK),tilt:Q.state==='attack'?.1:0,claw:Q.state==='peek'||Q.state==='attack',flinch:Q.fl||0,hiss:Q.state==='attack'&&Q.at<.6?1:0});
}

/* ---------- câmeras, choque e Teia ---------- */
function openCam(){
  if(S.mode!=='play'||S.hiding||S.lock.open)return;
  S.view='cam';$('monitor').hidden=false;S.lightOn=false;SFX.click();flashScreen('rgba(255,255,255,.12)',80);
}
function closeCam(){
  if(S.view!=='cam')return;
  S.view='office';$('monitor').hidden=true;SFX.click();
}
function selectCam(i){S.camIdx=i;SFX.click();flashScreen('rgba(255,255,255,.14)',70)}
function doShock(){
  if(S.view!=='cam'||S.mode!=='play'||S.shock.charge<.999)return;
  S.shock.charge=0;
  const T=S.T;
  SFX.shock();flashScreen('rgba(120,240,255,.5)',160);
  if(T.state==='tamper'&&T.cam===S.camIdx){
    T.state='zapped';T.zapT=1.1;T.zapAge=0;T.sparkT=0;T.crack=0;cineTeia();
    toast('Choque certeiro! A Teia fugiu.',false,2600);
  }else toast('Nada na lente. O choque foi gasto.',true,2200);
}
function startReboot(){
  const c=S.cams[S.camIdx];
  if(c.broken&&!c.rebooting){c.rebooting=true;c.reboot=0;SFX.reboot()}
}
function updateT(dt){
  const T=S.T,cfg=S.cfg;
  S.shock.charge=Math.min(1,S.shock.charge+dt/4.5);
  S.cams.forEach(c=>{if(c.rebooting){c.reboot+=dt/7;if(c.reboot>=1){c.rebooting=false;c.broken=false;c.reboot=0;SFX.reboot()}}});
  if(T.state==='away'){
    T.timer-=dt*ramp();
    if(T.timer<=0){
      const ok=[];S.cams.forEach((c,i)=>{if(!c.broken&&i!==T.last)ok.push(i)});
      if(!ok.length){T.timer=5;return}
      T.cam=ok[Math.floor(Math.random()*ok.length)];T.last=T.cam;T.state='tamper';T.crack=0;placeTeia(T.cam);SFX.scratch();
    }
  }else if(T.state==='tamper'){
    const watched=S.view==='cam'&&S.camIdx===T.cam;
    const before=T.crack;
    T.crack+=dt/(cfg.tBreak*(watched?1:2.2));
    if(Math.floor(before*3)<Math.floor(T.crack*3)&&T.crack<1)SFX.crack();
    if(T.crack>=1){
      S.cams[T.cam].broken=true;S.cams[T.cam].rebooting=false;S.cams[T.cam].reboot=0;
      SFX.crack();SFX.boom();
      if(watched){flashScreen('rgba(255,255,255,.5)',140);toast('A lente quebrou! Reinicie a câmera.',true,3200)}
      T.state='away';T.timer=rand(cfg.tGap[0],cfg.tGap[1]);T.crack=0;placeTeia(-1);
    }
  }else if(T.state==='zapped'){
    T.zapT-=dt;T.zapAge+=dt;T.sparkT-=dt;
    if(T.sparkT<=0&&T.zapAge<.8){T.sparkT=.09;const g=TEIA.group.position;sparks(g.x,g.y+.05,g.z+.1,3,0x9fe8ff,1.6)}
    if(T.zapT<=0){T.state='away';T.timer=rand(cfg.tGap[0],cfg.tGap[1])+4;placeTeia(-1)}
  }
}
function applyT(t,dt){
  const T=S.T;
  if(T.state==='away')return;
  const z=T.state==='zapped';
  TEIA.update(t,dt,{scratch:T.state==='tamper'?1:0,shock:z?Math.min(1,T.zapAge/.1):0,baseY:z?Math.sin(t*60)*.04-Math.pow(Math.max(0,T.zapAge-.6),2)*6:0});
}

/* ---------- esconder, lanterna, susto e vitória ---------- */
function toggleHide(){
  if(S.mode!=='play'||S.lock.open)return;
  if(S.view==='cam')closeCam();
  S.hiding=!S.hiding;SFX.click();
  if(S.hiding)S.lightOn=false;
}
function toggleLight(){
  if(S.mode!=='play'||S.hiding||S.view!=='office')return;
  if(S.flashBroken){toast('A lanterna está quebrada.',true,1800);SFX.miss();return}
  S.lightOn=!S.lightOn;SFX.click();
}
function jumpscare(who){
  S.mode='jump';S.jump={who,t:0};
  closeLock();closeCam();S.hiding=false;S.lightOn=false;
  ambient(false);SFX.scare();$('btnDoor').hidden=true;
}
function updateJump(dt){
  const j=S.jump;j.t+=dt;
  const k=ease(Math.min(1,j.t/.22)),p=camPos(),d=rayDir(0,0);
  const model=j.who==='jorjao'?JORJAO.group:QUEIJO.group;
  const dist=lerp(2.0,.95,k),px=p[0]+d[0]*dist,pz=p[2]+d[2]*dist;
  const jit=(Math.random()-.5)*.04;
  model.visible=true;
  model.position.set(px+jit,p[1]-(j.who==='jorjao'?2.12:.72)+jit,pz);
  model.rotation.set(0,Math.atan2(p[0]-px,p[2]-pz),0);
  if(j.who==='jorjao')JORJAO.update(time,dt,{jaw:1,grip:0,reach:1,baseY:model.position.y});
  else QUEIJO.update(time,dt,{scan:0,tilt:.15,claw:true});
  jumpLight.color.setHex(0xff4a3a);jumpLight.position.set(p[0],p[1]+.2,p[2]);
  jumpLight.intensity=j.t<1.6?(Math.random()<.7?5:1):0;
  S.shake=1;
  if(j.t>1.7)endGame(false,{who:j.who});
}
function win(){
  S.mode='won';closeLock();closeCam();S.hiding=false;ambient(false);SFX.bell();$('btnDoor').hidden=true;
  progress.unlocked=Math.max(progress.unlocked,Math.min(NIGHTS.length,S.night+2));writeSave(progress);
  endGame(true);
}

/* ---------- atualização geral ---------- */
function updatePlay(dt){
  S.t+=dt;
  if(S.t>=S.cfg.dur){win();return}
  updateJ(dt);if(S.mode!=='play')return;
  updateQ(dt);if(S.mode!=='play')return;
  updateT(dt);
  updateLock(dt);
  const Q=S.Q;
  if(S.door.grip>.6||Q.spot>S.cfg.spot*.45){
    S.beatT-=dt;if(S.beatT<=0){SFX.beat();S.beatT=.75}
  }
}
function updateGame(dt){
  if(S.mode==='play')updatePlay(dt);
  else if(S.mode==='jump')updateJump(dt);
}
