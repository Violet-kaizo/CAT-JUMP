/* ===== Noite 4: cenário 'basement' (porão) =====
   Primeira pessoa (WASD/setas + arrastar para olhar; no celular: joystick + arrastar), organizar caixas por símbolo,
   lanterna com bateria, e "Breu": olhos vermelhos = lanterna, olhos brancos = fechar o portão. */
(function(){
const sc=new THREE.Scene();
sc.background=new THREE.Color(0x020203);sc.fog=new THREE.FogExp2(0x030304,.085);
sc.add(new THREE.AmbientLight(0x30343c,.62));
const bulbA=new THREE.PointLight(0xffd9a0,.9,10,1.5);bulbA.position.set(0,2.45,0);sc.add(bulbA);
const bulbB=new THREE.PointLight(0xffd9a0,.55,9,1.5);bulbB.position.set(3.2,2.45,2.6);sc.add(bulbB);
const boilL=new THREE.PointLight(0xff6a1a,.85,6.5,1.6);boilL.position.set(-4.6,1.1,-2.5);sc.add(boilL);
const hallL=new THREE.PointLight(0x7d8cff,.25,6,1.6);hallL.position.set(0,2.2,-6.3);sc.add(hallL);
const eyeR=new THREE.PointLight(0xff2418,0,5,1.6),eyeW=new THREE.PointLight(0xeaf2ff,0,5,1.6);sc.add(eyeR);sc.add(eyeW);
const lamp=new THREE.SpotLight(0xfff0d0,0,15,.42,.45,1.2);sc.add(lamp);sc.add(lamp.target);

const mFloor=mat(0x1a1b1d,{roughness:.95}),mWall=mat(0x27292c,{roughness:.9}),mMetal=mat(0x4a4f56,{roughness:.5,metalness:.6}),
  mDark=mat(0x0c0d0f,{roughness:.8}),mWood=mat(0x44301f,{roughness:.9}),mRust=mat(0x5d3622,{roughness:.8,metalness:.3}),mCard=mat(0x8b6a43,{roughness:.9});
function add(o,x,y,z){o.position.set(x,y,z);sc.add(o);return o}
const BX=6,BZ=4.6;
add(box(12.4,.1,9.4,mFloor),0,-.05,0);add(box(12.4,.1,9.4,mWall),0,2.75,0);
add(box(.2,2.8,9.4,mWall),-6.1,1.4,0);add(box(.2,2.8,9.4,mWall),6.1,1.4,0);add(box(12.4,2.8,.2,mWall),0,1.4,4.7);
add(box(5.2,2.8,.2,mWall),-3.6,1.4,-4.6);add(box(5.2,2.8,.2,mWall),3.6,1.4,-4.6);add(box(2,.6,.2,mWall),0,2.5,-4.6);
/* corredor escuro atrás do portão */
add(box(2.4,.1,5,mFloor),0,-.05,-7.1);add(box(.2,2.8,5,mWall),-1.2,1.4,-7.1);add(box(.2,2.8,5,mWall),1.2,1.4,-7.1);add(box(2.4,.1,5,mWall),0,2.75,-7.1);add(box(2.4,2.8,.2,mDark),0,1.4,-9.6);
/* vigas e canos */
for(let i=-2;i<=2;i++)add(box(.25,.3,9.2,mMetal),i*2.6,2.55,0);
[[-1.8,.12],[2.2,.09],[-4.4,.1]].forEach(p=>{const c=cyl(p[1],p[1],12,mRust,8);c.rotation.z=Math.PI/2;add(c,0,2.2,p[0])});
/* prateleiras */
for(let i=0;i<3;i++){add(box(.55,.06,6,mMetal),-5.7,.45+i*.7,1.3);add(box(.55,.06,3.8,mMetal),5.7,.45+i*.7,-1.5)}
[[-5.95,1.3],[5.95,-1.5]].forEach(p=>{[-1,1].forEach(s=>add(box(.06,2.2,.06,mMetal),p[0],1.1,p[1]+s*(p[0]<0?3:1.9)))});
for(let i=0;i<9;i++)add(box(.3+Math.random()*.15,.28,.4,i%2?mCard:mRust),i%2?-5.7:5.7,.6+((i%3)*.7),i%2?(-1+i*.45):(-2.6+i*.3));
/* caldeira */
add(cyl(.85,.85,2.1,mMetal,14),-4.7,1.05,-2.7);add(box(.5,.45,.12,emi(0xff6a1a,2.2)),-3.9,.8,-2.7);
const bp=cyl(.12,.12,2.4,mRust,8);add(bp,-4.7,2.3,-2.7);
/* escada trancada */
for(let i=0;i<5;i++)add(box(1.4,.2,.5,mWood),5.2,.1+i*.3,3.9-i*.35);add(box(1.5,1.3,.1,mDark),5.2,2.0,2.2);
add(box(.9,.3,.05,mat(0x8a1f18)),5.2,1.6,2.14);
/* portão de ferro de correr (barras) + janela escura */
const gate=new THREE.Group();gate.position.set(0,0,-4.5);sc.add(gate);
for(let i=-4;i<=4;i++)gate.add(at(box(.07,2.35,.07,mMetal),i*.22,1.15,0));
gate.add(at(box(2.1,.1,.1,mMetal),0,2.3,0));gate.add(at(box(2.1,.1,.1,mMetal),0,.12,0));gate.add(at(box(2.1,.1,.1,mMetal),0,1.2,0));
gate.position.y=2.6;
add(box(2.3,.14,.3,mDark),0,2.4,-4.6);
/* alavanca do portão */
const leverBase=add(box(.3,.45,.18,mDark),2.0,1.15,-4.45);
const lever=new THREE.Group();lever.position.set(2.0,1.2,-4.34);sc.add(lever);
lever.add(at(cyl(.025,.025,.5,mat(0xc22b20),8),0,.25,0));lever.add(at(sph(.06,mat(0xc22b20),8,8),0,.52,0));
const leverLamp=add(sph(.05,emi(0x55ff88,2),8,8),2.0,1.5,-4.45);
/* placas e zonas */
const SYM=['#ff4a3a','#4aa8ff','#5bd66a'];
function symTex(k,bg){return canvasTex(128,128,(c,w,h)=>{c.fillStyle=bg||'#1b1b1b';c.fillRect(0,0,w,h);c.fillStyle=SYM[k];c.beginPath();
  if(k===0){c.arc(64,64,36,0,6.283)}else if(k===1){c.moveTo(64,24);c.lineTo(104,100);c.lineTo(24,100)}else{c.rect(30,30,68,68)}c.fill()})}
const zones=[{x:-4.3,z:.3},{x:4.4,z:.4},{x:2.4,z:3.6}];
zones.forEach((z,k)=>{const p=plane(1.9,1.9,new THREE.MeshBasicMaterial({map:symTex(k,'#222')}));p.rotation.x=-Math.PI/2;add(p,z.x,.012,z.z);z.n=0});
/* caixas */
const SPOTS=[[-3,-1.2],[-1.6,1.1],[1.8,-1.6],[3.5,1.6],[-3.4,2.8],[1.5,2.9],[4,-2.7],[-2.1,-3.3]],KINDS=[0,1,2,0,1,2,0,1];
const boxes=SPOTS.map((p,i)=>{
  const g=new THREE.Group(),k=KINDS[i];
  g.add(at(box(.62,.5,.62,mCard),0,.25,0));
  const top=plane(.46,.46,new THREE.MeshBasicMaterial({map:symTex(k,'#c9a874')}));top.rotation.x=-Math.PI/2;top.position.set(0,.505,0);g.add(top);
  [[0,.32],[0,-.32],[.32,0],[-.32,0]].forEach((o,j)=>{const f=plane(.3,.3,new THREE.MeshBasicMaterial({map:symTex(k,'#c9a874')}));f.position.set(o[0],.28,o[1]);f.rotation.y=j<2?(j?Math.PI:0):(j===2?Math.PI/2:-Math.PI/2);g.add(f)});
  g.position.set(p[0],0,p[1]);g.rotation.y=Math.random()*3;sc.add(g);
  return{g,k,state:'floor',x:p[0],z:p[1]};
});
/* obstáculos AABB: [x0,z0,x1,z1] */
const OBS=[[-6.1,-1.8,-5.2,4.7],[5.2,-3.5,6.1,.4],[-5.6,-3.6,-3.8,-1.8],[4.7,2.1,6.1,4.7]];

/* ---------- Breu (personagem original) ---------- */
const BREU=(function(){
  const g=new THREE.Group(),bm=mat(0x060607,{roughness:.55,metalness:.35});
  const torso=box(.52,.85,.24,bm);torso.position.set(0,1.35,0);g.add(torso);
  const sh=box(.9,.16,.26,bm);sh.position.set(0,1.82,0);g.add(sh);
  const neck=cyl(.05,.06,.42,bm,8);neck.position.set(0,2.07,0);g.add(neck);
  const head=new THREE.Group();head.position.set(0,2.3,0);g.add(head);
  head.add(at(box(.3,.34,.3,bm),0,0,0));
  const jaw=new THREE.Group();jaw.position.set(0,-.14,.12);head.add(jaw);jaw.add(at(box(.28,.1,.3,bm),0,-.05,0));
  for(let i=-3;i<=3;i++)jaw.add(at(box(.025,.07,.02,mat(0xcfcfc0)),i*.04,.02,.14));
  const erM=emi(0xff2418,4),ewM=emi(0xf2f6ff,4);
  const eR=[],eW=[];
  [-1,1].forEach(s=>{const a=sph(.045,erM,8,8);a.position.set(s*.085,.05,.155);head.add(a);eR.push(a);const b=sph(.045,ewM,8,8);b.position.set(s*.085,.05,.155);head.add(b);eW.push(b)});
  const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.46,1.78,0);g.add(a);a.add(at(cyl(.04,.035,1.1,bm,6),0,-.55,0));
    for(let i=0;i<4;i++)a.add(at(cyl(.008,.006,.22,bm,4),-.03+i*.02,-1.2,.0));return a});
  [-1,1].forEach(s=>g.add(at(cyl(.06,.05,.95,bm,6),s*.14,.48,0)));
  g.visible=false;
  const m={group:g,head,eyesMode:'off',
    eyes(mode){m.eyesMode=mode;eR.forEach(e=>e.visible=mode==='red');eW.forEach(e=>e.visible=mode==='white')},
    update(t,dt,p){
      p=p||{};
      const sc_=p.scare||0;
      head.rotation.y=Math.sin(t*.9)*.12+(p.look||0);head.rotation.x=Math.sin(t*.6)*.05+sc_*.15;head.rotation.z=Math.sin(t*.4)*.08;
      jaw.rotation.x=sc_?(.6+Math.sin(t*35)*.1):(p.jaw||0)*.4;
      arms.forEach((a,i)=>{a.rotation.x=(sc_?-1.3:Math.sin(t*1.1+i)*.05+(p.reach||0)*-.4);a.rotation.z=(i?-1:1)*(-.08+(sc_?.5:0))});
      g.position.y=(p.baseY||0)+Math.sin(t*1.5)*.012;
    }};
  m.eyes('off');
  return m;
})();
ALL_MODELS.push(BREU);scene.add(BREU.group);
JUMP_DEF.breu={m:()=>BREU,sfx:'scareB',dur:1.7,rise:.28,d0:3.2,d1:.8,hy:-.2,fy:-2.2,col:0xff3a2a,zoom:8,pose:()=>({scare:1})};
DEATH_TXT.breu='Os olhos vermelhos pedem a lanterna e os brancos pedem o portão fechado. Não confunda, e termine as caixas antes das 6.';

/* ---------- estado ---------- */
const V={};
const keys={};
let hud=null,joyEl=null,joy={x:0,y:0},drag=null;
function reset(){
  Object.assign(V,{x:0,z:3.4,yaw:0,pitch:0,bob:0,carry:null,placed:0,gateClosed:false,gateT:0,gatePos:0,bat:1,lampOn:false,lampCd:0,
    B:{state:'away',timer:rand(9,13),t:0,W:5,p:0,color:'red',swap:false,lit:0,flee:0,pos:-5.6,wait:0},msg:'',msgT:0,flick:0,step:0,hint:'',act:null,lose:0});
  boxes.forEach((b,i)=>{b.state='floor';b.x=SPOTS[i][0];b.z=SPOTS[i][1];b.g.position.set(b.x,0,b.z);b.g.visible=true});
  zones.forEach(z=>z.n=0);
}
function say(m,ms){V.msg=m;V.msgT=(ms||2200)/1000}
const walk=()=>{let ax=joy.x,az=joy.y;if(keys.KeyD||keys.ArrowRight)ax+=1;if(keys.KeyA||keys.ArrowLeft)ax-=1;if(keys.KeyS||keys.ArrowDown)az+=1;if(keys.KeyW||keys.ArrowUp)az-=1;const l=Math.hypot(ax,az);if(l>1){ax/=l;az/=l}return[ax,az]};
function blocked(x,z){
  if(x<-5.7||x>5.7||z<-4.15||z>4.3)return true;
  if(Math.abs(x)<1.1&&z<-4.1)return false;
  for(const o of OBS)if(x>o[0]-.3&&x<o[2]+.3&&z>o[1]-.3&&z<o[3]+.3)return true;
  if(Math.hypot(x+4.7,z+2.7)<1.15)return true;
  for(const b of boxes)if(b.state==='floor'&&Math.hypot(x-b.x,z-b.z)<.62)return true;
  return false;
}

/* ---------- ações ---------- */
function nearLever(){return Math.hypot(V.x-2.0,V.z+4.1)<2.5}
function toggleGate(){
  if(!nearLever()){say('Vá até a alavanca vermelha, ao lado do portão.');SFX.miss();return}
  V.gateClosed=!V.gateClosed;V.gateT=0;SFX.clank&&SFX.clank(0);SFX.slam&&V.gateClosed&&SFX.slam();
}
function toggleLamp(){
  if(V.bat<=0&&!V.lampOn){SFX.miss();return}
  V.lampOn=!V.lampOn;SFX.click();
}
function facing(x,z){const dx=x-V.x,dz=z-V.z,l=Math.hypot(dx,dz)||1,fx=-Math.sin(V.yaw),fz=-Math.cos(V.yaw);return (dx*fx+dz*fz)/l}
function nearestBox(){
  let best=null,bd=1.9;
  for(const b of boxes){if(b.state!=='floor')continue;const d=Math.hypot(b.x-V.x,b.z-V.z);if(d<bd&&facing(b.x,b.z)>.45){bd=d;best=b}}
  return best;
}
function zoneNear(){for(let k=0;k<3;k++){if(Math.hypot(zones[k].x-V.x,zones[k].z-V.z)<1.9)return k}return -1}
function interact(){
  if(V.carry){
    const k=zoneNear(),b=V.carry;
    if(k>=0&&k===b.k){
      const z=zones[k],n=z.n++;b.state='placed';b.x=z.x+((n%2)?.4:-.4);b.z=z.z+(n>=2?.4:-.4);b.g.position.set(b.x,n>=4?.5:0,b.z);b.g.rotation.y=0;V.carry=null;V.placed++;
      SFX.box&&SFX.box(0,0);SFX.thud&&SFX.thud(0);say('Caixa no lugar: '+V.placed+'/'+boxes.length);
      S.t=Math.max(S.t,S.cfg.dur*(V.placed/boxes.length)*.97);
      if(V.placed>=boxes.length){S.t=S.cfg.dur;SFX.bell&&SFX.bell()}
    }else if(k>=0){SFX.miss();say('Esse símbolo não é deste lugar.');b.g.rotation.z=.2;setTimeout(()=>{b.g.rotation.z=0},180)}
    else{b.state='floor';b.x=V.x-Math.sin(V.yaw)*.9;b.z=V.z-Math.cos(V.yaw)*.9;b.g.position.set(b.x,0,b.z);V.carry=null;SFX.thud&&SFX.thud(0);}
    return;
  }
  if(nearLever()&&(V.B.state==='eyes'&&V.B.color==='white'||!nearestBox())){toggleGate();return}
  const b=nearestBox();
  if(b){V.carry=b;b.state='carry';SFX.box&&SFX.box(1,0);say('Leve até o símbolo igual.')}
  else say('Nada ao alcance.');
}
function prompt(){
  if(V.carry)return zoneNear()===V.carry.k?'Soltar na zona':'Largar a caixa';
  if(nearLever()&&(V.B.state==='eyes'&&V.B.color==='white'||!nearestBox()))return V.gateClosed?'Abrir portão':'Fechar portão';
  if(nearestBox())return 'Pegar caixa';
  return '';
}

/* ---------- Breu ---------- */
const gapB=()=>rand(9,14)/Math.min(1.7,ramp());
function updBreu(dt){
  const B=V.B;
  if(B.state==='away'){
    B.timer-=dt*ramp();
    if(B.timer<=0){
      if(V.gateClosed&&B.wait<9){B.wait+=dt;B.timer=.2;return}
      B.wait=0;B.state='tell';B.t=0;B.color=Math.random()<.5?'red':'white';SFX.scratch&&SFX.scratch(0);V.flick=1.2;
    }
  }else if(B.state==='tell'){
    B.t+=dt;if(B.t>=1.25){B.state='eyes';B.t=0;B.p=0;B.W=Math.max(2.6,5.2-ramp()*1.6);B.lit=0;B.swap=S.t/S.cfg.dur>.45&&Math.random()<.5;B.sw=false;BREU.eyes(B.color);SFX.beat&&SFX.beat();toast(B.color==='red'?'Olhos vermelhos: use a lanterna!':'Olhos brancos: feche o portão!',false,2200)}
  }else if(B.state==='eyes'){
    B.t+=dt;B.p=B.t/B.W;
    const lit=V.lampOn&&lampOnBreu();
    if(B.color==='red'){B.lit=lit?B.lit+dt:Math.max(0,B.lit-dt*.8);if(B.lit>=1.15)breuFlee()}
    else{if(V.gateClosed&&V.gatePos>.85){B.lit+=dt;if(B.lit>=.5)breuFlee(true)}else B.lit=0}
    if(B.swap&&!B.sw&&B.p>.45){B.sw=true;B.color=B.color==='red'?'white':'red';BREU.eyes('off');B.t=Math.max(0,B.t-B.W*.25);B.lit=0;SFX.glitch&&SFX.glitch();setTimeout(()=>{if(V.B.state==='eyes')BREU.eyes(V.B.color)},220);toast('Os olhos mudaram de cor!',true,1800)}
    if(B.p>=1){B.state='attack';B.t=0}
  }else if(B.state==='flee'){
    B.t+=dt;if(B.t>=1.1){B.state='away';B.timer=gapB();BREU.eyes('off')}
  }else if(B.state==='attack'){
    B.t+=dt;if(B.t>.65){jumpscare('breu')}
  }
}
function breuFlee(bang){
  const B=V.B;B.state='flee';B.t=0;BREU.eyes('off');SFX.flinch&&SFX.flinch(0);if(bang){SFX.knock&&SFX.knock();S.shake=Math.max(S.shake,.3)}
  flashScreen('rgba(255,255,255,.18)',70);
}
function lampOnBreu(){
  const g=BREU.group.position,dx=g.x-V.x,dz=g.z-V.z,dy=1.95-1.6,l=Math.hypot(dx,dz)||1;
  const fx=-Math.sin(V.yaw)*Math.cos(V.pitch),fz=-Math.cos(V.yaw)*Math.cos(V.pitch),fy=Math.sin(V.pitch);
  const L=Math.hypot(dx,dy,dz)||1;return (fx*dx+fy*dy+fz*dz)/L>Math.cos(.17);
}

/* ---------- HUD e entrada ---------- */
function buildHud(){
  if(hud)return;
  const st=document.createElement('style');st.id='bscss';
  st.textContent='.bshud[hidden]{display:none}.bshud .top{position:absolute;left:0;right:0;top:46px;display:flex;justify-content:center;gap:10px;pointer-events:none}'
  +'.bshud .pill{padding:6px 12px;border-radius:8px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.2);font-size:.85rem}'
  +'.bshud .bat{width:90px;height:8px;border-radius:5px;background:#000;border:1px solid rgba(255,255,255,.3);overflow:hidden;display:inline-block;vertical-align:middle;margin-left:6px}.bshud .bat i{display:block;height:100%;background:#ffe28a;width:100%}'
  +'.bshud .msg{position:absolute;left:0;right:0;bottom:30%;text-align:center;font-size:.95rem;text-shadow:0 1px 5px #000;pointer-events:none}'
  +'.bshud .cross{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:rgba(255,255,255,.55);pointer-events:none}'
  +'.bshud .acts{position:absolute;right:max(14px,var(--sr,0px));bottom:max(14px,env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;align-items:flex-end}'
  +'.bshud .acts .btn{min-width:110px;min-height:54px}'
  +'.bshud .joy{position:absolute;left:max(18px,var(--sl,0px));bottom:max(18px,env(safe-area-inset-bottom,0px));width:128px;height:128px;border-radius:50%;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.25);touch-action:none}'
  +'.bshud .joy i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;background:rgba(255,255,255,.3)}'
  +'.stage:not(.touch) .bshud .joy{display:none}';
  document.head.appendChild(st);
  hud=document.createElement('div');hud.className='sethud bshud';hud.hidden=true;
  hud.innerHTML='<div class="top"><span class="pill" id="bsBox">Caixas 0/8</span><span class="pill">Lanterna<span class="bat"><i id="bsBat"></i></span></span></div><div class="cross"></div><div class="msg" id="bsMsg"></div>'
  +'<div class="joy" id="bsJoy"><i></i></div><div class="acts"><button type="button" class="btn go" id="bsAct">Pegar</button><button type="button" class="btn" id="bsLamp">Lanterna (F)</button><button type="button" class="btn alt" id="bsGate">Portão (G)</button></div>';
  stage.appendChild(hud);
  const w=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();f()});
  w('bsAct',interact);w('bsLamp',toggleLamp);w('bsGate',toggleGate);
  joyEl=$('bsJoy');
  const jm=e=>{const r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=Math.abs(dx)<.12?0:dx;joy.y=Math.abs(dy)<.12?0:dy;joyEl.firstChild.style.transform='translate('+dx*38+'px,'+dy*38+'px)'};
  joyEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{joyEl.setPointerCapture(e.pointerId)}catch(_){}jm(e);joyEl._p=e.pointerId});
  joyEl.addEventListener('pointermove',e=>{if(joyEl._p===e.pointerId)jm(e)});
  const ju=e=>{if(joyEl._p===e.pointerId){joyEl._p=null;joy.x=joy.y=0;joyEl.firstChild.style.transform=''}};
  joyEl.addEventListener('pointerup',ju);joyEl.addEventListener('pointercancel',ju);
  /* arrastar para olhar */
  stage.addEventListener('pointerdown',e=>{if(S.set!=='basement'||S.mode!=='play'||e.target.closest('.sethud,button'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
  window.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||S.set!=='basement')return;V.yaw-=(e.clientX-drag.x)*.0055;V.pitch=clamp(V.pitch-(e.clientY-drag.y)*.0045,-1.1,1.1);drag.x=e.clientX;drag.y=e.clientY});
  const up=e=>{if(drag&&drag.id===e.pointerId)drag=null};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  window.addEventListener('keydown',e=>{if(S.set==='basement'){keys[e.code]=true}});
  window.addEventListener('keyup',e=>{keys[e.code]=false});
  window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
}

regSet('basement',{
  scene:sc,
  enter(n,cfg){
    buildHud();reset();
    camera.rotation.order='YXZ';
    ALL_MODELS.forEach(m=>{m.group.visible=false});
    adopt(sc,BREU);BREU.group.position.set(0,0,-5.8);BREU.eyes('off');BREU.group.visible=true;
    gate.position.y=2.6;lamp.intensity=0;eyeR.intensity=eyeW.intensity=0;
    hud.hidden=false;$('nightLbl').textContent='Noite 4';
    ATK.reg('B',{busy:()=>V.B.state!=='away',due:dt=>V.B.state==='away'&&V.B.timer-dt*ramp()<=0,push:s=>{V.B.timer=s+1/60}});
    toast(cfg.intro,false,5000);
    setTimeout(()=>{if(S.set==='basement')toast(S.touch?'Joystick: andar. Arraste para olhar.':'WASD: andar. Arraste o mouse para olhar. E: pegar. F: lanterna. G: portão.',false,5200)},5200);
  },
  exit(){if(hud)hud.hidden=true;camera.rotation.order='XYZ';for(const k in keys)keys[k]=false;joy.x=joy.y=0;drag=null},
  update(dt){
    /* o relógio avança devagar sozinho e salta quando uma caixa é guardada */
    if(!ADM.fzTime)S.t+=dt*.55;
    if(S.t>=S.cfg.dur){
      if(V.placed>=boxes.length){win();return}
      S.t=S.cfg.dur-.01;if(V.B.state!=='attack'){V.B.state='attack';V.B.t=.3;BREU.eyes('red')}
    }
    if(V.placed>=boxes.length&&S.t>=S.cfg.dur*.999){win();return}
    /* movimento */
    const w=walk(),sp=(V.carry?1.7:2.5)*(V.lampOn?1:1);
    const fx=-Math.sin(V.yaw),fz=-Math.cos(V.yaw),rx=Math.cos(V.yaw),rz=-Math.sin(V.yaw);
    const mx=(rx*w[0]-fx*w[1])*sp*dt,mz=(rz*w[0]-fz*w[1])*sp*dt;
    if(!blocked(V.x+mx,V.z))V.x+=mx;if(!blocked(V.x,V.z+mz))V.z+=mz;
    const mv=Math.hypot(w[0],w[1]);
    V.bob+=dt*mv*(V.carry?6:8);V.step-=dt*mv;if(V.step<=0&&mv>.2){V.step=V.carry?.62:.48;SFX.step&&SFX.step(0)}
    /* teclas */
    /* lanterna */
    if(V.lampOn){V.bat=Math.max(0,V.bat-dt/48);if(V.bat<=0){V.lampOn=false;V.lampCd=3;SFX.miss&&SFX.miss();say('A bateria acabou. Espere recarregar.')}}
    else V.bat=Math.min(1,V.bat+dt/70);
    V.lampCd=Math.max(0,V.lampCd-dt);
    /* portão */
    V.gateT+=dt;V.gatePos=lerp(V.gatePos,V.gateClosed?1:0,1-Math.exp(-6*dt));
    if(V.gateClosed&&V.gateT>9){V.gateClosed=false;V.gateT=0;SFX.clank&&SFX.clank(0);say('O portão foi forçado e abriu.')}
    gate.position.y=lerp(2.6,0,V.gatePos);
    lever.rotation.x=lerp(lever.rotation.x,V.gateClosed?.9:-.5,1-Math.exp(-9*dt));
    updBreu(dt);if(S.mode!=='play')return;
    V.flick=Math.max(0,V.flick-dt);V.msgT=Math.max(0,V.msgT-dt);
    /* luzes */
    const fl=V.flick>0?(Math.random()<.5?.15:1):(Math.random()<.02?.5:1);
    bulbA.intensity=.9*fl;bulbB.intensity=.55*fl;boilL.intensity=.85+Math.sin(time*3)*.12;
    const B=V.B,er=B.state==='eyes'||B.state==='attack';
    eyeR.intensity=er&&BREU.eyesMode==='red'?.9:0;eyeW.intensity=er&&BREU.eyesMode==='white'?.9:0;
    /* Breu: janela escura, avança conforme o tempo acaba */
    let bz=-5.8,vis=false;
    if(B.state==='tell'){vis=false}
    else if(B.state==='eyes'){bz=lerp(-5.8,-4.9,clamp(B.p,0,1));vis=true}
    else if(B.state==='flee'){bz=lerp(-4.9,-6.8,clamp(B.t/1.0,0,1));vis=true}
    else if(B.state==='attack'){bz=lerp(-4.9,-3.4,clamp(B.t/.5,0,1));vis=true}
    BREU.group.visible=vis;
    BREU.group.position.z=bz;BREU.group.position.x=0;
    BREU.update(time,dt,{reach:clamp(B.p||0,0,1),jaw:B.state==='eyes'?B.p:0,look:Math.sin(time*2)*.1,baseY:0});
    /* caixa carregada segue a câmera */
    if(V.carry){const c=V.carry,f=[-Math.sin(V.yaw),-Math.cos(V.yaw)];c.g.position.set(V.x+f[0]*.75,.95+Math.sin(V.bob)*.03,V.z+f[1]*.75);c.g.rotation.y=V.yaw;c.x=c.g.position.x;c.z=c.g.position.z}
    /* HUD */
    $('bsBox').textContent='Caixas '+V.placed+'/'+boxes.length;$('bsBat').style.width=(V.bat*100).toFixed(0)+'%';
    const pr=prompt(),ab=$('bsAct');if(ab.dataset.t!==pr){ab.dataset.t=pr;ab.textContent=pr||'—';ab.disabled=!pr}
    $('bsGate').textContent=V.gateClosed?'Abrir portão (G)':'Fechar portão (G)';
    $('bsMsg').textContent=V.msgT>0?V.msg:(pr?((S.touch?'':'E: ')+pr):'');
  },
  view(dt){
    camera.position.set(V.x,1.62+Math.sin(V.bob)*.035,V.z);
    camera.rotation.set(V.pitch,V.yaw,0);
    lamp.position.copy(camera.position);
    const fx=-Math.sin(V.yaw)*Math.cos(V.pitch),fz=-Math.cos(V.yaw)*Math.cos(V.pitch),fy=Math.sin(V.pitch);
    lamp.target.position.set(V.x+fx*6,1.62+fy*6,V.z+fz*6);
    lamp.intensity=V.lampOn?2.2*(V.bat<.15?(Math.random()<.5?.4:1):1):0;
  },
  key(e,k){
    if(k==='KeyE'||k==='Enter'){interact();return true}
    if(k==='KeyF'){toggleLamp();return true}
    if(k==='KeyG'||k==='Space'){toggleGate();return true}
    return false;
  }
});
if(window.__mod)Object.assign(window.__mod,{BASE:V,BREU,baseBoxes:boxes,baseZones:zones,baseScene:sc});
})();
