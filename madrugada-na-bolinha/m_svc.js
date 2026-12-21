/* ===== Noite 3: cenário 'service' (Partes e serviços) =====
   Computador de frente, virar para trás, coelho no canto que levanta e salta, raposa na porta de ferro com 3 fusíveis,
   coruja na câmera da sala de energia. Ameaças registradas no árbitro ATK (uma por vez). */
(function(){
const sc=new THREE.Scene();
sc.background=new THREE.Color(0x030405);sc.fog=new THREE.FogExp2(0x040506,.07);
sc.add(new THREE.AmbientLight(0x2c323a,.75));
const bulb=new THREE.PointLight(0xffe2b0,1.15,13,1.5);bulb.position.set(0,2.75,1.8);sc.add(bulb);
const monL=new THREE.PointLight(0x5ad8ff,.7,4.5,1.6);monL.position.set(0,1.25,1.35);sc.add(monL);
const hallL=new THREE.PointLight(0xff8a44,.9,10,1.6);hallL.position.set(0,2.7,9);sc.add(hallL);
const pwrL=new THREE.PointLight(0xb6ffd8,.8,7,1.6);pwrL.position.set(30,2.5,0);sc.add(pwrL);

/* ---------- materiais ---------- */
const mFloor=mat(0x1b1d20,{roughness:.95}),mWall=mat(0x25282c,{roughness:.9}),mMetal=mat(0x4b5057,{roughness:.5,metalness:.6}),
  mDark=mat(0x0e0f11,{roughness:.8}),mWood=mat(0x3a2a1c,{roughness:.9}),mPart=mat(0x6d6a60,{roughness:.6,metalness:.4}),mRust=mat(0x5a3322,{roughness:.8,metalness:.3});
const screenTex=canvasTex(256,192,(c,w,h)=>{c.fillStyle='#04141a';c.fillRect(0,0,w,h);c.fillStyle='#46e6ff';c.font='bold 18px monospace';
  c.fillText('PARTES E SERVICOS',14,28);c.font='13px monospace';['> TERMINAL 03','> CAMERAS: 3','> PORTA DE FERRO','> FUSIVEIS: 3/3'].forEach((l,i)=>c.fillText(l,14,62+i*22));
  c.fillStyle='rgba(70,230,255,.12)';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1)});
const mScreen=new THREE.MeshBasicMaterial({map:screenTex});
function add(o,x,y,z){o.position.set(x,y,z);sc.add(o);return o}

/* ---------- sala de partes e serviços ---------- */
add(box(8.6,.1,8.4,mFloor),0,-.05,1);
add(box(8.6,.1,8.4,mWall),0,3.05,1);
add(box(.2,3,8.4,mWall),-4.3,1.5,1);add(box(.2,3,8.4,mWall),4.3,1.5,1);
add(box(8.6,3,.2,mWall),0,1.5,-3.2);
add(box(3.3,3,.2,mWall),-2.65,1.5,5);add(box(3.3,3,.2,mWall),2.65,1.5,5);add(box(2.0,.7,.2,mWall),0,2.65,5);
/* prateleiras com peças desativadas */
for(let side=-1;side<=1;side+=2){
  for(let i=0;i<3;i++){
    add(box(.5,.06,5.4,mMetal),side*3.9,.55+i*.8,1);
    for(let j=0;j<7;j++){
      const k=(i*7+j)%4,x=side*3.88,z=-1.3+j*.72;
      let p;
      if(k===0){p=sph(.2,mPart,10,8);p.scale.set(1,1.1,1)}
      else if(k===1){p=cyl(.07,.06,.55,mPart,8);p.rotation.x=Math.PI/2}
      else if(k===2){p=box(.3,.26,.3,mRust)}
      else {p=cyl(.12,.12,.3,mPart,10)}
      add(p,x,.66+i*.8+.12,z+(Math.sin(i*3+j)*.08));
      if(k===0){const e1=sph(.04,mDark,6,6),e2=sph(.04,mDark,6,6);add(e1,x-side*.17,.78+i*.8,z-.07);add(e2,x-side*.17,.78+i*.8,z+.07)}
    }
  }
}
/* bancada e caixas */
add(box(2.4,.9,.9,mWood),-1.9,.45,-2.5);add(box(.6,.5,.6,mRust),-2.4,1.15,-2.5);
add(box(1.4,.5,1.0,mRust),2.4,.25,-2.4);add(box(.9,.7,.9,mWood),3.3,.35,-1.3);
/* cabeças de fantasias penduradas */
[-1.4,.6,2.2].forEach((x,i)=>{const h=sph(.28,mPart,10,8);add(h,x,2.45,-3.0);add(cyl(.01,.01,.6,mDark,4),x,2.78,-3.0)});
/* canto do coelho: tapete e placa */
add(box(2.1,.03,2.1,mDark),3.15,.015,4.15);
add(box(.9,.3,.05,mat(0x8a1f18,{roughness:.7})),3.6,1.5,4.95);
/* mesa e computador */
add(box(2.3,.08,.95,mWood),0,.78,.85);[[-1.05,-.35],[1.05,-.35],[-1.05,.35],[1.05,.35]].forEach(p=>add(box(.07,.78,.07,mMetal),p[0],.39,.85+p[1]));
add(box(.82,.62,.55,mDark),0,1.14,.8);
const screenM=add(new THREE.Mesh(new THREE.PlaneGeometry(.68,.5),mScreen),0,1.16,1.09);
add(box(.5,.04,.18,mDark),0,.83,1.2);add(box(.22,.2,.2,mMetal),-.8,.92,.7);
add(cyl(.045,.045,.1,mat(0xdddddd),8),.65,.87,1.1);
/* cadeira (atrás da câmera) */
add(box(.62,.06,.62,mDark),0,.5,2.2);add(box(.6,.7,.06,mDark),0,.85,2.55);add(cyl(.03,.03,.5,mMetal,6),0,.25,2.2);

/* porta de ferro (persiana que desce) e corredor de fora */
const ironDoor=add(box(2.05,2.45,.12,mMetal),0,1.22,5);ironDoor.position.y=3.6;
for(let i=0;i<9;i++){const r=box(2.05,.05,.16,mRust);r.position.set(0,-1.15+i*.28,0);ironDoor.add(r)}
add(box(2.4,.2,.3,mDark),0,2.55,5);
add(box(3.2,.1,8,mFloor),0,-.05,9);add(box(.2,3,8,mWall),-1.7,1.5,9);add(box(.2,3,8,mWall),1.7,1.5,9);add(box(3.6,.1,8,mWall),0,3.05,9);add(box(3.4,3,.2,mWall),0,1.5,13);
add(box(1.8,.05,.1,emi(0xffd9a0,1.2)),0,2.95,9);

/* ---------- sala de energia (câmera 3) ---------- */
const PX=30;
add(box(4.6,.1,4.6,mFloor),PX,-.05,0);add(box(4.6,.1,4.6,mWall),PX,3.05,0);
add(box(.2,3,4.6,mWall),PX-2.3,1.5,0);add(box(.2,3,4.6,mWall),PX+2.3,1.5,0);add(box(4.6,3,.2,mWall),PX,1.5,-2.3);add(box(4.6,3,.2,mWall),PX,1.5,2.3);
add(box(2.7,1.9,.16,mMetal),PX-.5,1.6,-2.15);
const fuseG=[],fuseM=[];
for(let i=0;i<3;i++){
  const m=new THREE.MeshStandardMaterial({color:0x221100,emissive:0xffb020,emissiveIntensity:1.6,roughness:.4});fuseM.push(m);
  const g=new THREE.Group();g.position.set(PX-1.2+i*.7,1.75,-2.02);
  g.add(cyl(.11,.11,.4,m,10));g.add(at(cyl(.13,.13,.07,mDark,10),0,.23,0));g.add(at(cyl(.13,.13,.07,mDark,10),0,-.23,0));
  sc.add(g);fuseG.push(g);
}
add(box(.9,1.2,.2,mDark),PX+1.55,1.5,-2.1);
const lever=new THREE.Group();lever.position.set(PX+1.55,1.5,-1.95);sc.add(lever);
lever.add(at(cyl(.04,.04,.7,mat(0xc22b20),8),0,.3,0));lever.add(at(sph(.09,mat(0xc22b20),8,8),0,.68,0));
const perch=add(cyl(.05,.05,2.8,mMetal,8),PX,2.55,-1.2);perch.rotation.z=Math.PI/2;
add(box(2.0,.5,.8,mRust),PX-1.4,.25,1.3);add(box(.8,.9,.8,mDark),PX+1.6,.45,1.4);
add(box(1.6,.28,.04,mat(0x0a0a0a)),PX-.5,2.6,-2.05);
const powerSign=add(new THREE.Mesh(new THREE.PlaneGeometry(1.4,.24),new THREE.MeshBasicMaterial({map:canvasTex(256,48,(c,w,h)=>{c.fillStyle='#0a0a0a';c.fillRect(0,0,w,h);c.fillStyle='#ffcf5a';c.font='bold 30px monospace';c.fillText('ENERGIA',60,35)})})),PX-.5,2.6,-2.02);
const sparkMat=emi(0xfff0a0,3),sparks_=[];
for(let i=0;i<10;i++){const s=sph(.03,sparkMat,4,4);s.visible=false;sc.add(s);sparks_.push({m:s,v:new THREE.Vector3(),life:0})}

/* ---------- estado ---------- */
const V={};
const CAMDEF=[
  {name:'SALA',pos:[-3.5,2.6,-2.7],look:[1.4,.9,3.6]},
  {name:'CORREDOR',pos:[.9,2.55,12.6],look:[0,1,5.4]},
  {name:'ENERGIA',pos:[PX+1.5,2.35,1.7],look:[PX-.2,1.5,-1.6]}
];
const C0={x:3.3,z:4.4},P0={x:.55,z:3.15};
function stagePos(s,lane){
  const u=s/4,x=lerp(C0.x,P0.x,u),z=lerp(C0.z,P0.z,u),w=Math.sin(Math.PI*u)*1.15*lane;
  return[x-w*.45,z+w*.9*.5];
}
function reset(){
  const c=S.cfg,r=ramp;
  Object.assign(V,{turn:0,turnTo:0,mon:false,cam:0,fuses:3,door:{closed:false,pos:0,closedT:0,shake:0},blackout:0,sparkT:0,
    R:{state:'sit',stage:0,timer:rand(26,34),t:0,obsT:0,moveT:3,dodge:1,lane:1,x:C0.x,z:C0.z,hop:null,atkT:0,lunge:0,seen:false},
    F:{state:'away',timer:rand(40,55),t:0,x:0,z:13,openT:0,pushT:0,step:0},
    O:{state:'away',timer:rand(30,44),t:0,tamper:0,limit:8,pos:[PX,2.55,-1.2],hit:0},
    scareCd:0,alertO:0,alertF:0,wait:3.5,flash:0,lastTog:0});
}
const mons=ALL_MODELS;
let hud=null;

/* ---------- HUD ---------- */
function buildHud(){
  if(hud)return;
  const st=document.createElement('style');st.id='svcss';
  st.textContent='.svhud{display:flex;flex-direction:column;justify-content:space-between;align-items:stretch}.svhud[hidden]{display:none}'
  +'.svhud .svtop{display:flex;gap:12px;justify-content:center;align-items:center;margin-top:46px;flex-wrap:wrap;pointer-events:none}'
  +'.svfuses{display:flex;gap:8px;padding:6px 10px;border:1px solid rgba(255,255,255,.18);border-radius:8px;background:rgba(0,0,0,.55);pointer-events:none}'
  +'.svfuses i{display:block;width:16px;height:34px;border-radius:4px;background:linear-gradient(#ffd870,#ff9d1a);box-shadow:0 0 8px #ffb02e;transition:all .25s}.svfuses i.off{background:#2a1c14;box-shadow:none}.svfuses i.burn{background:#f33;box-shadow:0 0 14px #f33;animation:svb .2s infinite alternate}'
  +'@keyframes svb{to{opacity:.35}}'
  +'.svdoor{padding:7px 12px;border-radius:8px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.18);font-size:.85rem;pointer-events:none}.svdoor b{color:#ffd870}.svdoor.closed b{color:#7dffb0}'
  +'.svwarn{align-self:center;min-width:220px;max-width:70vw;text-align:center;font-size:.9rem;color:#ffb0a0;text-shadow:0 1px 4px #000;min-height:1.3em;pointer-events:none}'
  +'.svwarn .bar{height:8px;border-radius:5px;background:rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.25);overflow:hidden;margin-top:4px}.svwarn .bar i{display:block;height:100%;background:linear-gradient(90deg,#ffb300,#ff2a1a);width:0}'
  +'.svbar{display:flex;gap:10px;justify-content:center;margin-bottom:max(10px,env(safe-area-inset-bottom,0px));flex-wrap:wrap}'
  +'.svbar .btn{min-width:104px;min-height:48px}'
  +'.svmon{position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:50px 0 max(10px,env(safe-area-inset-bottom,0px))}'
  +'.svmon[hidden]{display:none}.svmon .noise{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 4px);mix-blend-mode:multiply}'
  +'.svmon .cam{position:relative;align-self:flex-start;margin-left:max(14px,var(--sl,0px));padding:3px 10px;background:rgba(0,0,0,.6);color:#7dffb0;font:700 .9rem monospace;border:1px solid rgba(125,255,176,.4)}'
  +'.svmon .rec{position:relative;align-self:flex-end;margin-right:max(14px,var(--sr,0px));color:#ff4a3a;font:700 .8rem monospace}'
  +'.svmon .tabs{position:relative;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;pointer-events:auto}.svmon .tabs .btn{min-width:90px;min-height:46px}.svmon .tabs .btn.on{outline:2px solid #7dffb0}.svmon .tabs .btn.al{animation:svb .25s infinite alternate;border-color:#ff4a3a}'
  +'.svmon .act{position:relative;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;pointer-events:auto}.svmon .act .btn{min-height:48px}';
  document.head.appendChild(st);
  hud=document.createElement('div');hud.className='sethud svhud';hud.hidden=true;
  hud.innerHTML='<div class="svtop"><div class="svfuses" id="svF"><i></i><i></i><i></i></div><div class="svdoor" id="svD">Porta de ferro: <b>aberta</b></div></div>'
  +'<div class="svwarn" id="svW"></div>'
  +'<div class="svbar" id="svBar"><button type="button" class="btn" id="svTurn">Virar (S)</button><button type="button" class="btn go" id="svMon">Computador (C)</button><button type="button" class="btn alt" id="svDoor">Fechar porta (E)</button></div>'
  +'<div class="svmon" id="svMonUi" hidden><div><div class="cam" id="svCamName">CAM</div><div class="rec">● REC</div></div><div class="noise"></div>'
  +'<div><div class="tabs" id="svTabs"></div><div class="act"><button type="button" class="btn danger" id="svScare">Espantar (F)</button><button type="button" class="btn alt" id="svDoor2">Fechar porta (E)</button><button type="button" class="btn" id="svOff">Fechar (C)</button></div></div></div>';
  stage.appendChild(hud);
  const tabs=$('svTabs');CAMDEF.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=(i+1)+' '+c.name;b.addEventListener('click',()=>selCam(i));tabs.appendChild(b)});
  const w=(id,f)=>$(id).addEventListener('click',e=>{e.preventDefault();f()});
  w('svTurn',doTurn);w('svMon',toggleMon);w('svOff',toggleMon);w('svDoor',toggleDoor);w('svDoor2',toggleDoor);w('svScare',doScare);
}
function selCam(i){if(!V.mon)return;V.cam=i;SFX.click();V.flash=.12;if(i===2)V.alertO=0}
function doTurn(){if(V.mon)return;V.turnTo=V.turnTo>.5?0:1;SFX.click();SFX.step&&SFX.step(0)}
function toggleMon(){V.mon=!V.mon;SFX.click();V.flash=.15;if(V.mon){V.turnTo=0;toast('Computador: 1, 2 e 3 trocam de câmera.',false,2600)}}
function toggleDoor(){
  const d=V.door;
  if(!d.closed){
    if(V.fuses<=0){SFX.miss();toast('Sem fusíveis: a porta de ferro não fecha!',true,2600);return}
    d.closed=true;d.closedT=0;SFX.slam();S.shake=Math.max(S.shake,.3);
  }else{d.closed=false;SFX.clank();}
}
function doScare(){
  if(V.scareCd>0||!V.mon||V.cam!==2){return}
  V.scareCd=5;V.flash=.2;SFX.buzz&&SFX.buzz();flashScreen('rgba(255,255,255,.4)',90);
  const O=V.O;
  if(O.state==='perch'||O.state==='tamper'){O.state='scare';O.t=0;SFX.owlScreech(0);toast('A coruja fugiu!',false,2200)}
}

/* ---------- ameaças e árbitro ---------- */
const gapR=()=>rand(20,30)/ramp(),gapF=()=>rand(18,28)/ramp(),gapO=()=>rand(16,26)/ramp();
function regAtk(){
  ATK.reg('R',{busy:()=>V.R.state!=='sit',due:dt=>V.R.state==='sit'&&V.R.timer-dt*ramp()<=0,push:s=>{V.R.timer=s+1/60}});
  ATK.reg('F',{busy:()=>V.F.state!=='away',due:dt=>V.F.state==='away'&&V.F.timer-dt*ramp()<=0,push:s=>{V.F.timer=s+1/60}});
  ATK.reg('O',{busy:()=>V.O.state!=='away',due:dt=>V.O.state==='away'&&V.O.timer-dt*ramp()<=0,push:s=>{V.O.timer=s+1/60}});
}
function camForward(){const ry=camera.rotation.y;return[-Math.sin(ry),-Math.cos(ry)]}
function observed(x,z){
  if(V.mon||V.turn<.8)return false;
  const f=camForward(),dx=x-0,dz=z-2.2,l=Math.hypot(dx,dz)||1,d=(f[0]*dx+f[1]*dz)/l;
  const half=Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.max(.55,camera.aspect||1.5))*.85;
  return d>Math.cos(half);
}
function startHop(R,to,dur){R.hop={x0:R.x,z0:R.z,x1:to[0],z1:to[1],t:0,dur};SFX.servo&&SFX.servo(rand(-.5,.5));SFX.thud&&setTimeout(()=>{},0)}
function updR(dt){
  const R=V.R;
  if(R.hop){R.hop.t+=dt;const u=Math.min(1,R.hop.t/R.hop.dur);R.x=lerp(R.hop.x0,R.hop.x1,ease(u));R.z=lerp(R.hop.z0,R.hop.z1,ease(u));if(u>=1){R.hop=null;SFX.thud&&SFX.thud(rand(-.4,.4))}}
  if(R.state==='sit'){
    R.timer-=dt*ramp();
    if(R.timer<=0){R.state='rise';R.t=0;SFX.servo&&SFX.servo(0);toast('O coelho está se mexendo no canto!',true,3200)}
  }else if(R.state==='rise'){
    R.t+=dt;if(Math.random()<dt*7)SFX.servo&&SFX.servo(rand(-.3,.3));
    if(R.t>=2.6){R.state='stalk';R.stage=1;R.moveT=rand(3.4,4.8);R.obsT=0;R.dodge=1;startHop(R,stagePos(1,R.lane),.5)}
  }else if(R.state==='stalk'){
    const obs=observed(R.x,R.z)&&!R.hop;R.seen=obs;
    if(obs){
      R.obsT+=dt;R.dodge-=dt;
      if(R.dodge<=0&&!R.hop){R.dodge=rand(.85,1.4);R.lane=-R.lane;startHop(R,stagePos(R.stage,R.lane),.42)}
      if(R.obsT>=3.2){
        R.obsT=0;R.stage--;
        if(R.stage<=0){R.state='retreat';R.t=0;startHop(R,[C0.x,C0.z],.7)}
        else startHop(R,stagePos(R.stage,R.lane),.5);
      }
      R.atkT=0;
    }else if(!R.hop){
      R.obsT=Math.max(0,R.obsT-dt*.5);
      R.moveT-=dt*ramp();
      if(R.stage>=4){R.atkT+=dt;if(R.atkT>1.7){R.state='lunge';R.lunge=0;SFX.scareE&&0}}
      else if(R.moveT<=0){R.stage++;R.moveT=rand(2.6,4.2)/Math.min(1.5,ramp());startHop(R,stagePos(R.stage,R.lane),.45)}
    }
  }else if(R.state==='retreat'){
    R.t+=dt;if(R.t>=1.1){R.state='sit';R.timer=gapR();R.stage=0}
  }else if(R.state==='lunge'){
    R.lunge+=dt;if(R.lunge>.45){jumpscare('elastico');return}
  }
}
function updF(dt){
  const F=V.F,d=V.door;
  if(F.state==='away'){
    F.timer-=dt*ramp();
    if(F.timer<=0){F.state='walk';F.t=0;F.x=0;F.z=13;F.step=0;toast('Passos no corredor… feche a porta de ferro!',true,3200);SFX.distant&&SFX.distant(0)}
  }else if(F.state==='walk'){
    F.t+=dt;F.z=lerp(13,5.75,ease(clamp(F.t/7,0,1)));F.step-=dt;V.alertF=1;
    if(F.step<=0){F.step=.55;SFX.step&&SFX.step(0);SFX.clank&&Math.random()<.35&&SFX.clank(0)}
    if(F.t>=7){F.state='door';F.t=0;F.openT=0;F.pushT=0;SFX.knock&&SFX.knock()}
  }else if(F.state==='door'){
    V.alertF=1;
    if(d.closed&&d.pos>.9){
      F.pushT+=dt;d.shake=Math.max(d.shake,.5);if(Math.random()<dt*5){SFX.knock&&SFX.knock();S.shake=Math.max(S.shake,.18)}
      F.openT=0;
      if(F.pushT>=3){F.state='leave';F.t=0;F.pushT=0}
    }else{
      F.openT+=dt;F.pushT=0;
      if(F.openT>=5){
        F.openT=0;V.fuses--;burnFuse();
        if(V.fuses<=0){F.state='enter';F.t=0}
      }
    }
  }else if(F.state==='leave'){
    F.t+=dt;F.z=lerp(5.75,13,ease(clamp(F.t/3,0,1)));F.step-=dt;if(F.step<=0){F.step=.6;SFX.step&&SFX.step(0)}
    if(F.t>=3){F.state='away';F.timer=gapF();V.alertF=0}
  }else if(F.state==='enter'){
    F.t+=dt;F.z=lerp(5.75,4.2,clamp(F.t/.5,0,1));if(F.t>.55){jumpscare('retalho');return}
  }
}
function burnFuse(){
  const i=V.fuses;if(fuseM[i])fuseM[i].emissiveIntensity=0;
  SFX.breaker&&SFX.breaker(0);SFX.buzz&&SFX.buzz();V.blackout=.9;V.sparkT=.5;S.shake=Math.max(S.shake,.5);
  toast(V.fuses>0?'Um fusível queimou! Restam '+V.fuses+'.':'Último fusível queimado!',true,3000);flashScreen('rgba(255,160,40,.3)',120);
  burst(PX-1.2+i*.7,1.75,-1.9,8);
  const el=$('svF').children[i];if(el)el.classList.add('burn');setTimeout(()=>{if(el){el.classList.remove('burn');el.classList.add('off')}},700);
}
function burst(x,y,z,n){for(let i=0;i<n;i++){const s=sparks_[i%sparks_.length];s.m.visible=true;s.m.position.set(x,y,z);s.v.set(rand(-1.4,1.4),rand(.4,2.2),rand(-.4,1.2));s.life=rand(.35,.8)}}
function updO(dt){
  const O=V.O;
  if(O.state==='away'){
    O.timer-=dt*ramp();
    if(O.timer<=0){O.state='arrive';O.t=0;SFX.owlScreech&&SFX.owlScreech(0);V.alertO=1}
  }else if(O.state==='arrive'){
    O.t+=dt;if(O.t>=1.6){O.state='perch';O.t=0;O.limit=Math.max(4.8,8.4-ramp()*2.4);O.hit=0}
  }else if(O.state==='perch'){
    O.t+=dt;V.alertO=1;if(O.t>=1.0){O.state='tamper';O.t=0;O.tamper=0}
  }else if(O.state==='tamper'){
    O.t+=dt;O.tamper-=dt;V.alertO=1;
    if(O.tamper<=0){O.tamper=.85;O.hit++;SFX.breaker&&SFX.breaker(0);V.blackout=Math.max(V.blackout,.35);burst(PX+1.5,1.9,-1.8,5);V.flash=.05}
    if(O.t>=O.limit){O.state='steal';O.t=0;SFX.owlScreech&&SFX.owlScreech(0)}
  }else if(O.state==='steal'){
    O.t+=dt;
    if(O.t>=.5&&!O.took){
      O.took=true;
      if(V.fuses>0){V.fuses--;burnFuse();toast('A coruja roubou um fusível!',true,3000)}
    }
    if(O.t>=1.7){O.took=false;O.state='away';O.timer=gapO();V.alertO=0}
  }else if(O.state==='scare'){
    O.t+=dt;if(O.t>=1.1){O.state='away';O.timer=gapO();V.alertO=0}
  }
}

/* ---------- animação dos modelos ---------- */
function poseR(t,dt){
  const R=V.R,g=ELASTICO.group;
  g.visible=R.state!=='away';
  let y=0,pose;
  const ry=Math.atan2(0-R.x,2.2-R.z);
  g.rotation.set(0,ry,0);
  if(R.state==='sit'||R.state==='retreat'){
    pose={crouch:.98,lean:.55,neck:0,headX:.7,ext:0,lock:0,rate:6};
    if(R.state==='retreat')pose.lean=.3;
  }else if(R.state==='rise'){
    const k=Math.floor(clamp(R.t/2.6,0,1)*8)/8;  /* sobe aos trancos, como servo */
    pose={crouch:lerp(.98,.62,k),lean:lerp(.55,.1,k),headX:lerp(.7,0,k),ext:k*.45,neck:k*.2,lock:k>.6?1:0,rate:11,jaw:k>.8?.2:0};
  }else{
    const u=R.stage/4,seen=R.seen;
    pose={crouch:.62,lean:.12+u*.35,ext:.35+u*.45,neck:.2+u*.3,headX:-u*.15,lock:seen?1:.3,reach:u>.7?1:0,legExt:u*.25,jaw:u>.7?.3:0,rate:12,flinch:seen?.25:0};
    if(R.state==='lunge'){pose.scare=1}
  }
  if(R.hop){
    const u=clamp(R.hop.t/R.hop.dur,0,1);y=Math.sin(Math.PI*u)*.5;
    pose.crouch=u<.2||u>.8?.95:.25;pose.legExt=.6;pose.ext=.7;
  }
  if(R.state==='lunge'){const u=clamp(R.lunge/.45,0,1);g.position.set(lerp(R.x,0,u*.8),0,lerp(R.z,2.4,u*.9));ELASTICO.update(t,dt,pose);return}
  g.position.set(R.x,y,R.z);
  ELASTICO.update(t,dt,pose);
}
function poseF(t,dt){
  const F=V.F,g=RETALHO.group;
  g.visible=F.state!=='away';
  g.position.set(F.x,0,F.z);g.rotation.set(0,F.state==='leave'?0:Math.PI,0);
  let pose;
  if(F.state==='walk'||F.state==='leave')pose={walk:1,lean:.1,lock:0,faceDetach:0};
  else if(F.state==='enter')pose={walk:1,scare:1,reach:1,jaw:1};
  else pose={lock:1,lean:.25+Math.sin(t*9)*.05*(V.door.closed?1:0),reach:V.door.closed?1:.2,jaw:.3,headX:.1,faceDetach:V.door.closed?0:clamp(F.openT/5,0,1)*.9,flinch:V.door.closed?.2:0};
  RETALHO.update(t,dt,pose);
}
function poseO(t,dt){
  const O=V.O,g=LUME.group,P=O.pos;
  g.visible=O.state!=='away';
  let x=PX,y=2.55,z=-1.2,w=.1,sc=0,crouch=0,fl=0,headY=0;
  if(O.state==='arrive'){const u=ease(clamp(O.t/1.6,0,1));x=lerp(PX+1.9,PX,u);y=lerp(3.6,2.55,u);z=lerp(1.5,-1.2,u);w=1-u*.8;}
  else if(O.state==='perch'){w=.15;headY=Math.sin(t*2)*.6}
  else if(O.state==='tamper'){w=.3;sc=Math.max(0,Math.sin(t*7.4))*.6;crouch=.5*Math.max(0,Math.sin(t*3.7));x=PX+.5*Math.sin(t*.7)}
  else if(O.state==='steal'){const u=ease(clamp(O.t/1.7,0,1));x=lerp(PX,PX+2,u);y=lerp(2.55,3.4,u);z=lerp(-1.2,1.8,u);w=1;sc=.8}
  else if(O.state==='scare'){const u=ease(clamp(O.t/1.1,0,1));x=lerp(PX,PX-2,u);y=lerp(2.55,3.6,u);z=lerp(-1.2,1.6,u);w=1;fl=1-u*.5}
  g.position.set(x,y,z);
  g.rotation.set(0,O.state==='steal'||O.state==='scare'?Math.PI*.9:0,0);
  LUME.update(t,dt,{wings:w,eye:1,glow:.7,screech:sc,hover:1,lock:1,focus:.5,flinch:fl,headY,crouch});
}

/* ---------- câmera, tela, render ---------- */
function viewDir(dt){
  V.turn=lerp(V.turn,V.turnTo,1-Math.exp(-7*dt));
  const sway=Math.sin(time*.9)*.004;
  camera.position.set(0+sway,1.2,2.2);
  camera.rotation.set(-ptr.y*.2+(V.mon?-.05:0),Math.PI*V.turn-ptr.x*(V.turn>.5?.7:.55),0);
}
function showMon(dt){
  const c=CAMDEF[V.cam],mc=monCam;
  let px=c.pos[0],py=c.pos[1],pz=c.pos[2];
  if(V.cam===1){px+=Math.sin(time*.5)*.12}
  if(V.cam===0){px+=Math.sin(time*.4)*.18}
  mc.position.set(px,py,pz);mc.lookAt(c.look[0],c.look[1],c.look[2]);
}
function syncHud(dt){
  const d=V.door;
  const fs=$('svF').children;for(let i=0;i<3;i++){if(i<V.fuses)fs[i].classList.remove('off');else if(!fs[i].classList.contains('burn'))fs[i].classList.add('off')}
  const dl=$('svD');dl.className='svdoor'+(d.closed?' closed':'');dl.innerHTML='Porta de ferro: <b>'+(d.closed?'fechada':'aberta')+'</b>';
  const F=V.F,w=$('svW');let wt='';
  if(F.state==='door'&&!d.closed)wt='A raposa está na porta! Feche!<div class="bar"><i style="width:'+(F.openT/5*100).toFixed(0)+'%"></i></div>';
  else if(F.state==='door'&&d.closed)wt='Segurando a porta… ela sai em '+Math.max(0,3-F.pushT).toFixed(1)+' s';
  else if(F.state==='walk')wt='Passos no corredor…';
  else if(V.O.state==='tamper'||V.O.state==='perch')wt='Algo mexe no quadro de energia! (câmera 3)';
  else if(V.R.state==='rise')wt='O coelho está levantando…';
  else if(V.R.state==='stalk'&&V.R.stage>=3)wt=V.R.seen?'Não desvie o olhar!':'Ele está perto!';
  if(w.dataset.t!==wt){w.innerHTML=wt;w.dataset.t=wt}
  $('svTurn').textContent=V.turnTo>.5?'Olhar o PC (S)':'Virar (S)';
  const dtx=d.closed?'Abrir porta (E)':'Fechar porta (E)';$('svDoor').textContent=dtx;$('svDoor2').textContent=dtx;
  $('svMonUi').hidden=!V.mon;$('svBar').style.display=V.mon?'none':'';
  if(V.mon){
    $('svCamName').textContent='CAM '+(V.cam+1)+' · '+CAMDEF[V.cam].name;
    [...$('svTabs').children].forEach((b,i)=>{b.classList.toggle('on',i===V.cam);b.classList.toggle('al',(i===2&&V.alertO>0&&V.cam!==2)||(i===1&&V.alertF>0&&V.cam!==1))});
    const sc=$('svScare');sc.hidden=V.cam!==2;sc.disabled=V.scareCd>0;sc.textContent=V.scareCd>0?'Espantar ('+Math.ceil(V.scareCd)+')':'Espantar (F)';
  }
}

/* ---------- ciclo do cenário ---------- */
let kd=null;
regSet('service',{
  scene:sc,
  enter(n,cfg){
    buildHud();reset();
    camera.rotation.order='YXZ';
    mons.forEach(m=>{m.group.visible=false});
    adopt(sc,ELASTICO);adopt(sc,RETALHO);adopt(sc,LUME);
    ELASTICO.group.position.set(C0.x,0,C0.z);
    fuseM.forEach(m=>{m.emissiveIntensity=1.6});
    ironDoor.position.y=3.6;
    hud.hidden=false;[...$('svF').children].forEach(e=>e.className='');
    S.sv.name='service';
    regAtk();
    toast(cfg.intro,false,4600);
    setTimeout(()=>{if(S.set==='service')toast('C: computador. S: virar. E: porta de ferro. 1/2/3: câmeras. F: espantar a coruja (câmera 3).',false,5200)},4800);
    $('nightLbl').textContent='Noite 3';
  },
  exit(){
    if(hud)hud.hidden=true;camera.rotation.order='XYZ';
  },
  update(dt){
    if(!ADM.fzTime)S.t+=dt;
    if(S.t>=S.cfg.dur){win();return}
    const d=V.door;
    V.scareCd=Math.max(0,V.scareCd-dt);V.blackout=Math.max(0,V.blackout-dt);V.flash=Math.max(0,V.flash-dt);d.shake=Math.max(0,d.shake-dt*2);
    d.pos=lerp(d.pos,d.closed?1:0,1-Math.exp(-9*dt));
    if(d.closed){d.closedT+=dt;if(d.closedT>=20){d.closed=false;SFX.clank&&SFX.clank(0);toast('Superaquecimento: a porta de ferro abriu sozinha.',true,3200)}}
    updR(dt);if(S.mode!=='play')return;updF(dt);if(S.mode!=='play')return;updO(dt);if(S.mode!=='play')return;
    /* luzes */
    const flick=(Math.random()<.04?.6:1);
    bulb.intensity=1.15*flick*(V.blackout>0?.12:1)*(S.t<2?clamp(S.t/2,0,1):1);
    monL.intensity=.7*(V.blackout>0?.3:1)+(V.mon?0:Math.sin(time*9)*.04);
    hallL.intensity=.9*(V.F.state==='walk'?.6+Math.sin(time*23)*.3:1);
    ironDoor.position.y=lerp(3.6,1.22,d.pos)+Math.sin(time*40)*.012*d.shake;
    ironDoor.position.x=Math.sin(time*50)*.01*d.shake;
    const sp=V.sparkT;V.sparkT=Math.max(0,V.sparkT-dt);
    sparks_.forEach(s=>{if(s.life>0){s.life-=dt;s.v.y-=4*dt;s.m.position.x+=s.v.x*dt;s.m.position.y+=s.v.y*dt;s.m.position.z+=s.v.z*dt;if(s.life<=0)s.m.visible=false}});
    lever.rotation.z=lerp(lever.rotation.z,(V.O.state==='tamper'||V.O.state==='steal')?-.8:.5,1-Math.exp(-10*dt));
    fuseG.forEach((g,i)=>{g.visible=!(i>=V.fuses&&V.O.state==='steal'&&V.O.took&&i===V.fuses&&V.O.t>.9)});
    pwrL.intensity=.8*(V.O.state==='tamper'?(.35+Math.random()*.9):1);
    poseR(time,dt);poseF(time,dt);poseO(time,dt);
    syncHud(dt);
  },
  view:viewDir,
  render(r,cam){
    if(V.mon){showMon();r.render(sc,monCam);return true}
    return false;
  },
  key(e,k){
    if(k==='Space'||k==='KeyS'||k==='ArrowDown'){doTurn();return true}
    if(k==='KeyC'||k==='Tab'){toggleMon();return true}
    if(k==='KeyE'){toggleDoor();return true}
    if(k==='Digit1'||k==='Digit2'||k==='Digit3'){if(V.mon)selCam(+k.slice(5)-1);return true}
    if(k==='KeyF'||k==='KeyQ'){doScare();return true}
    return false;
  }
});
DEATH_TXT.elastico='O coelho avançou cada vez que você desviou o olhar. Vire, encare-o e não o deixe se aproximar.';
DEATH_TXT.retalho='A raposa entrou pela porta de ferro. Feche a porta quando ela chegar e cuide dos fusíveis.';
if(window.__mod)Object.assign(window.__mod,{SVC:V,svcScene:sc,svcCams:CAMDEF});
})();
