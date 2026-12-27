/* ===== ventilação/Queijinho e câmeras/Teia (dono: agente A1) ===== */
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
  TEIA.update(t,dt,{scratch:T.state==='tamper'?1:0,shock:z?Math.min(1,T.zapAge/.1):0,baseY:(TEIA.group.userData.y0||0)+(z?Math.sin(t*60)*.04-Math.pow(Math.max(0,T.zapAge-.6),2)*6:0)});
}

