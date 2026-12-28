/* ---------- configuração das noites ---------- */
const NIGHTS=[
  /* noite 1: sala de segurança. Jorjão, Queijinho e Teia, apresentados aos poucos */
  {name:'Sala de segurança',set:'office',en:{j:1,q:1,t:1},dur:240,
    intro:'Noite 1. Sala de segurança: Jorjão, Queijinho e Teia. Um de cada vez.',
    jGap:[15,21],hold:15,qFirst:[60,80],qGap:[42,62],spot:5.2,scan:9,tFirst:[34,48],tGap:[32,48],tBreak:10.5,lockSpeed:2.4,lockW:.78},
  /* noite 2: a mesma sala, mais rápido */
  {name:'Sala de segurança II',set:'office',en:{j:1,q:1,t:1},dur:270,
    intro:'Noite 2. A mesma sala, mais rápidos. Porta, ventilação e câmeras.',
    jGap:[10,15],hold:12,qFirst:[24,34],qGap:[26,38],spot:4.4,scan:9,tFirst:[12,18],tGap:[14,22],tBreak:8,lockSpeed:3.0,lockW:.62},
  /* noite 3: partes e serviços (cenário 'service': coelho, raposa, coruja e fusíveis) */
  {name:'A Oficina',set:'service',en:{},dur:300,
    intro:'Noite 3. A Oficina. Conserte peças para o relógio andar.'},
  /* noite 4: sonho (cenário 'basement': pizzaria gigante, chave e Breu) */
  {name:'Sonho',set:'basement',en:{},dur:300,
    intro:'Noite 4. Um sonho. Acenda as 3 luzes, pegue a chave e fuja.'},
  /* noite 5: chefão Bolinhão, na sala de segurança */
  {name:'Chefão',set:'office',en:{b:1},dur:330,
    intro:'Noite 5. Chefão: Bolinhão. Sobreviva e derrube ele.',
    jGap:[7,11],hold:7.5,qFirst:[10,16],qGap:[18,28],spot:4.2,scan:9,tFirst:[6,10],tGap:[7,11],tBreak:6.5,lockSpeed:3.6,lockW:.5,
    bossHp:100,bGap:[7,10],bRoar:2.4,bStage:2.6,bTaps:6,bHitRoar:15,bHitCharge:13,bHitDark:9},
  /* noite 6: o dono (cenário 'final'). Só abre com os 5 bolos. */
  {name:'A última festa',set:'final',en:{},dur:360,checkpointAt:300,
    intro:'Noite 6. Monte o bolo do Dono: cinco fatias.'}
];
const NIGHT_BOSS=4, NIGHT_FINAL=5;
const HOURS=['12 AM','1 AM','2 AM','3 AM','4 AM','5 AM','6 AM'];
const SIT={x:0,y:1.22,z:1.15}, UNDER={x:0,y:.5,z:-.05};
const ptr={x:0,y:0};
const S={
  mode:'title',set:'office',sv:{},cam:{x:0,y:0,z:0,rx:0,ry:0,k:0},night:0,cfg:NIGHTS[0],t:0,view:'office',camIdx:0,hiding:false,hideK:0,
  glareK:0,lightOn:false,flashBroken:false,flashUses:0,yaw:0,pitch:0,shake:0,paused:false,jump:null,beatT:0,
  door:{state:'idle',grip:0,angle:0,lockT:0},
  J:{node:5,timer:9,from:5,k:1,walk:0,gripK:0,boxT:0,boxN:0,exp:0,cd:0,stall:0,fl:0,flAge:9,fleeT:0,crkT:0},
  Q:{state:'away',timer:30,t:0,spot:0,exposure:0,ventK:0,reachK:0,at:0,broke:false,fl:0,stunT:0,stunAge:0,landed:false},
  T:{state:'away',cam:-1,last:-1,timer:12,crack:0,zapT:0,zapAge:0,sparkT:0},
  E:{active:false,timer:20,k:0,cd:0,fl:0,flAge:9,lunge:0,exp:0,obs:false,stg:0,gl:0},
  R:{state:'away',cam:-1,last:-1,timer:20,watch:0,lurkT:0,dead:0,hold:0,faceK:0,fl:0,flAge:9,gl:0,fo:false},
  L:{state:'away',timer:30,stage:0,stageT:0,taps:0,cd:0,fl:0,flAge:9,exp:0,gl:0},
  B:{state:'off',hp:100,max:100,phase:1,t:0,timer:8,node:3,from:3,k:1,stun:0,mouth:0,stage:0,stageT:0,taps:0,cd:0,exp:0,fl:0,flAge:9,gl:0,step:0,dead:0,seq:0,hit:0,dmgT:0},
  dark:0,darkK:0,tension:0,ambT:9,
  cams:CAMS.map(()=>({broken:false,reboot:0,rebooting:false})),
  shock:{charge:1},
  lock:{open:false,hits:0,a:0,dir:1,speed:2.4,target:0,w:.7}
};
/* painel de ADM (part9): god = imortal, hold = congela o jogo com o painel aberto, fzTime/fzEn = congela relógio/inimigos */
const ADM={open:false,god:false,hold:true,speed:1,fzTime:false,fzEn:false,dbg:false,sand:false,real:false};
const ease=k=>k*k*(3-2*k);
const ramp=()=>1+clamp(S.t/S.cfg.dur,0,1)*.35;

/* ---------- visão, mira e lanterna (matemática simples) ---------- */
function camPos(){
  const k=ease(S.hideK);
  /* S.cam: deslocamento da câmera (x,y,z) e rotação forçada (rx=pitch, ry=yaw, mesma convenção de S.pitch/S.yaw) misturada por k (0..1). Usado nas animações de levantar e empurrar a porta. */
  return[lerp(SIT.x,UNDER.x,k)+S.cam.x,lerp(SIT.y,UNDER.y,k)+S.cam.y,lerp(SIT.z,UNDER.z,k)+S.cam.z];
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
  camera.rotation.set(lerp(S.pitch,S.cam.rx,S.cam.k),-lerp(S.yaw,S.cam.ry,S.cam.k),0);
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

/* ---------- câmeras, choque e Teia ---------- */
function openCam(){
  if(pushBusy())return;
  if(S.mode!=='play'||S.hiding||S.lock.open)return;
  if(S.dark){toast('Sem energia! Use o disjuntor.',true,1800);SFX.miss();return}
  S.view='cam';$('monitor').hidden=false;S.lightOn=false;SFX.click();FX.burst();flashScreen('rgba(255,255,255,.07)',70);
}
function closeCam(){
  if(S.view!=='cam')return;
  S.view='office';$('monitor').hidden=true;SFX.click();
}
function selectCam(i){S.camIdx=i;SFX.click();FX.burst();flashScreen('rgba(255,255,255,.07)',60)}
/* ---------- esconder, lanterna, susto e vitória ---------- */
function toggleHide(){
  if(pushBusy())return;
  if(S.mode!=='play'||S.lock.open)return;
  if(S.view==='cam')closeCam();
  S.hiding=!S.hiding;SFX.click();
  if(S.hiding)S.lightOn=false;
}
function toggleLight(){
  if(pushBusy())return;
  if(S.mode!=='play'||S.hiding||S.view!=='office')return;
  if(S.flashBroken){toast('A lanterna está quebrada.',true,1800);SFX.miss();return}
  S.lightOn=!S.lightOn;SFX.click();
}
function win(extra){
  S.mode='won';closeLock();closeCam();S.hiding=false;ambient(false);SFX.bell();$('btnDoor').hidden=true;
  const n=S.night;
  if(n<NIGHT_BOSS)progress.unlocked=Math.max(progress.unlocked,Math.min(NIGHT_BOSS+1,n+2));
  if(n===NIGHT_BOSS){progress.beat5=1;if(S.B.state==='dead')progress.boss=1}
  if(n===NIGHT_FINAL){progress.trueEnd=1;progress.checkpoint=0}
  writeSave(progress);
  endGame(true,Object.assign({boss:n===NIGHT_BOSS,killed:S.B.state==='dead',night:n},extra||{}));
}

/* ---------- atualização geral ---------- */
function updatePlay(dt){
  if(!ADM.fzTime)S.t+=dt;
  const en=S.cfg.en,de=ADM.fzEn?0:dt;
  if(S.t>=S.cfg.dur&&!(en.b&&S.B.state==='dead')){win();return}
  updateJ(de);if(S.mode!=='play')return;
  if(en.q){updateQ(de);if(S.mode!=='play')return}
  if(en.t)updateT(de);
  if(en.e){updateE(de);if(S.mode!=='play')return}
  if(en.r){updateR(de);if(S.mode!=='play')return}
  if(en.l){updateL(de);if(S.mode!=='play')return}
  if(en.b){updateB(de);if(S.mode!=='play')return}
  updateLock(dt);
  updateAtmos(dt);
}
function updateGame(dt){
  if(JSCALED&&(S.mode==='play'||S.mode==='title'))jumpReset();
  if(S.mode==='play'){
    ATK.step(ADM.fzEn?0:dt);
    const st=SETS[S.set];
    if(st&&st.update)st.update(dt);else updatePlay(dt);
  }else if(S.mode==='jump')updateJump(dt);
}
