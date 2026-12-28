/* ===== porta, Jorjão e trinco (dono: agente A2) ===== */
/* ---------- porta e Jorjão ---------- */
function angDiff(a,b){let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d}
function updateJ(dt){
  const J=S.J,door=S.door,cfg=S.cfg;
  if(J.fleeT>0){J.fleeT=Math.max(0,J.fleeT-dt/2.3);if(J.fleeT===0){J.node=1;J.from=1;J.k=1;J.timer=rand((cfg.jGap||[10,14])[0],(cfg.jGap||[10,14])[1])+4}}
  updatePush(dt);
  if(door.state==='locked'){door.lockT-=dt;if(door.lockT<=0)door.state='idle'}
  if(door.state==='slam'){door.angle=lerp(door.angle,0,1-Math.exp(-20*dt));if(door.angle<.01){door.angle=0;door.state='locked'}}
  J.flAge+=dt;J.fl=J.flAge<.14?J.flAge/.14:Math.max(0,1-(J.flAge-.14)/1.0);
  J.stall=Math.max(0,J.stall-dt);J.cd=Math.max(0,J.cd-dt);
  if(door.state==='holding'){
    const bossDoor=door.by==='boss';
    if(S.lightOn&&!S.lock.open&&J.cd<=0&&(bossDoor?beamOnB():beamOnJ())){J.exp+=dt;if(J.exp>=.5)bossDoor?dazzleB():dazzleJ()}else J.exp=Math.max(0,J.exp-dt*2);
    door.grip+=dt/cfg.hold*(S.lock.open?(BALLGAME.holding?.35:1.5):1)*(J.stall>0?.12:1);
    door.angle=.1+door.grip*1.05+(Math.random()-.5)*.012;
    if(door.grip>=1){jumpscare(bossDoor?'bolinhao':'jorjao');return}
  }else if(door.state==='idle'&&cfg.en.j){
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
  if(cfg.en.j&&J.node>=3&&door.state!=='locked'){J.boxT-=dt;if(J.boxT<=0){SFX.box(J.boxN++,-.6);J.boxT=.72}}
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
  if(J.crkT===undefined)J.crkT=0;
  const a=J_NODES[J.from].p,b=J_NODES[J.node].p,n=J_NODES[J.node];
  if(J.k<1)J.k=Math.min(1,J.k+dt/.9);
  const k=ease(J.k);
  const gx=lerp(a[0],b[0],k),gz=lerp(a[2],b[2],k),gy=lerp(a[1],b[1],k);
  JORJAO.group.position.set(gx,gy,gz);
  JORJAO.group.rotation.set(0,n.ry,0);
  JORJAO.group.visible=S.mode!=='play'||!!S.cfg.en.j;
  J.walk=J.k<1?1:0;
  J.gripK=lerp(J.gripK,door.state==='holding'?1:0,1-Math.exp(-6*dt));
  let jaw=door.state==='holding'?.12:0,walk=J.walk;
  if(door.state==='holding'&&J.k>=1){
    /* empurrando a porta: o corpo inteiro inclina contra a folha, treme com o esforço e escorrega a cada rangido */
    const e=Math.min(1,door.grip*1.2+.2),beat=Math.sin(t*(5+door.grip*5)),push=Math.max(0,beat)*e;
    const toward=Math.atan2(-3.04-gx,-1.55-gz);
    JORJAO.group.position.x+=Math.sin(n.ry)*.0+(-.07*push);
    JORJAO.group.rotation.z=-.1*e-.05*push;
    JORJAO.group.rotation.x=.06*e*Math.cos(n.ry);
    JORJAO.group.position.y+=Math.abs(Math.sin(t*(14+door.grip*10)))*.006*e;
    jaw=.1+Math.max(0,Math.sin(t*3.1))*.16*e;
    if(S.lock.open&&BALLGAME.holding)JORJAO.group.rotation.z*=.5;
    if(beat>.97&&J.crkT<=t-.5){J.crkT=t;SFX.creak&&SFX.creak(-.7,door.grip)}
  }
  if(J.fleeT>0){
    /* fuga: vira as costas, tropeça e corre pelo corredor até sumir */
    const f=1-J.fleeT,fp=J_NODES[1].p,np=J_NODES[5].p,k2=ease(clamp((f-.1)/.9,0,1));
    JORJAO.group.visible=true;
    JORJAO.group.position.set(lerp(np[0],fp[0],k2),lerp(np[1],fp[1],k2),lerp(np[2],fp[2],k2));
    JORJAO.group.rotation.set(0,J_NODES[5].ry+Math.PI*ease(clamp(f/.28,0,1)),0);
    JORJAO.group.rotation.z=Math.sin(t*16)*.07*(1-f);
    walk=f>.12?1:0;jaw=.3;
    if(f<.12)JORJAO.group.position.z+=Math.sin(f/.12*Math.PI)*.12;
  }
  JORJAO.update(t,dt,{walk,jaw,grip:J.fleeT>0?0:J.gripK,baseY:JORJAO.group.position.y,flinch:J.fleeT>0?.8:J.fl,look:Math.sin(t*1.3)*.5,lock:door.state==='holding'?1:0});
  placeArms();
  hallLight.intensity=(1.25+(J.node>=4&&S.cfg.en.j?Math.sin(t*37)*.35*(Math.random()<.5?1:.2):0)+(S.B.state==='lurk'||S.B.state==='charge'?Math.sin(t*29)*.3*(Math.random()<.4?1:.1):0))*(1-S.darkK*.9);
}

/* ---------- minigame da bola: segure o dedo/mouse na bola 3 vezes ---------- */
const BALLGAME=(()=>{
  let root=null,ball=null,cv=null,bar=null,hint=null,st=null,last='';
  const DIG={'1':'.X.|XX.|.X.|.X.|XXX','2':'XX.|..X|.X.|X..|XXX','3':'XX.|..X|.X.|..X|XX.','4':'X.X|X.X|XXX|..X|..X','5':'XXX|X..|XX.|..X|XX.','6':'.XX|X..|XXX|X.X|XXX','/':'..X|..X|.X.|X..|X..'};
  /* bola em pixel art (36x36): 16 blocos de progresso em volta e o contador no meio */
  function paint(k,label){
    const n=Math.floor(clamp(k,0,1)*16+.001),key=n+label;if(key===last)return;last=key;
    const g=cv.getContext('2d'),R_=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},disc=(x,y,r,c)=>{for(let i=-r;i<=r;i++){const d=Math.floor(Math.sqrt(r*r+r*.8-i*i));R_(x-d,y+i,d*2+1,1,c)}};
    g.clearRect(0,0,36,36);
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2-Math.PI/2,x=Math.round(16.5+Math.cos(a)*15.5),y=Math.round(16.5+Math.sin(a)*15.5);R_(x,y,3,3,'#141018');R_(x,y,2,2,i<n?'#7dffb0':'#6a647e')}
    disc(18,18,12,'#141018');disc(18,18,11,'#a85a10');disc(17,17,10,'#f0a020');disc(16,16,7,'#ffd23f');R_(11,11,4,2,'#fff6c8');R_(11,13,2,2,'#fff6c8');
    let x=18-Math.floor((label.length*4-1)/2);
    for(const ch of label){const d=DIG[ch];if(d)d.split('|').forEach((row,y)=>{for(let q=0;q<3;q++)if(row[q]==='X'){R_(x+q+1,17+y,1,1,'#fff6c8');R_(x+q,16+y,1,1,'#5a2d00')}});x+=4}
  }
  function build(){
    if(root)return;
    const css=document.createElement('style');css.id='ballcss';
    css.textContent='#ballRoot{position:absolute;inset:0;z-index:7;pointer-events:none;overflow:hidden;font-family:VT323,var(--mono)}#ballRoot[hidden]{display:none}'
    +'#ballRoot .ball{position:absolute;pointer-events:auto;touch-action:none;cursor:pointer;transform:translate(-50%,-50%);transition:transform .08s steps(2),opacity .15s steps(3)}'
    +'#ballRoot .ball.hold{transform:translate(-50%,-50%) scale(1.14)}'
    +'#ballRoot .ball.warn{animation:ballwarn .35s steps(2) infinite alternate}@keyframes ballwarn{to{opacity:.5}}'
    +'#ballRoot .ball.jump{opacity:0;transform:translate(-50%,-50%) scale(.4)}'
    +'#ballRoot canvas{position:absolute;left:-26%;top:-26%;width:152%;height:152%;pointer-events:none;image-rendering:pixelated}'
    +'#ballRoot .gripbar{position:absolute;left:50%;top:max(58px,calc(env(safe-area-inset-top,0px) + 50px));transform:translateX(-50%);width:min(56vw,300px);height:16px;background:#141018;border:3px solid #f4f0e0;box-shadow:0 0 0 3px #141018;overflow:hidden;box-sizing:border-box}'
    +'#ballRoot .gripbar i{display:block;height:100%;width:0;background:repeating-linear-gradient(90deg,#ff3b2a 0 8px,#141018 8px 10px)}'
    +'#ballRoot .bhint{position:absolute;left:50%;top:calc(max(58px,env(safe-area-inset-top,0px) + 50px) + 20px);transform:translateX(-50%);color:#ffd23f;font-size:1.35rem;text-shadow:2px 2px 0 #141018;white-space:nowrap}';
    document.head.appendChild(css);
    root=document.createElement('div');root.id='ballRoot';root.className='nolook';root.hidden=true;
    root.innerHTML='<div class="gripbar"><i></i></div><div class="bhint"></div><div class="ball"><canvas width="36" height="36"></canvas></div>';
    $('stage').appendChild(root);
    ball=root.querySelector('.ball');cv=root.querySelector('canvas');bar=root.querySelector('.gripbar i');hint=root.querySelector('.bhint');
    const hit=e=>{if(!st)return false;const r=ball.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;return Math.hypot(e.clientX-cx,e.clientY-cy)<=r.width*.62};
    ball.addEventListener('pointerdown',e=>{if(!st)return;e.preventDefault();e.stopPropagation();st.ptr=true;try{ball.setPointerCapture(e.pointerId)}catch(_){}});
    ball.addEventListener('pointermove',e=>{if(st&&st.ptr)st.ptr=hit(e)});
    const up=e=>{if(st)st.ptr=false};
    ball.addEventListener('pointerup',up);ball.addEventListener('pointercancel',up);ball.addEventListener('lostpointercapture',up);
    window.addEventListener('keydown',e=>{if(st&&!e.repeat&&(e.code==='Space'||e.code==='Enter')){st.kb=true;e.preventDefault()}});
    window.addEventListener('keyup',e=>{if(st&&(e.code==='Space'||e.code==='Enter'))st.kb=false});
  }
  function place(){
    const r=$('stage').getBoundingClientRect(),rad=st.radius;
    const sl=parseFloat(getComputedStyle(root).getPropertyValue('--sl'))||0;
    const x0=r.left+rad+24+Math.max(sl,0),x1=r.right-rad-24-Math.max(0,parseFloat(getComputedStyle(root).getPropertyValue('--sr'))||0);
    const y0=r.top+rad+(r.height>520?120:84),y1=r.bottom-rad-(r.height>520?130:96);
    let px=st.x,py=st.y,tries=0,nx,ny;
    do{nx=rand(x0,Math.max(x0+1,x1));ny=rand(y0,Math.max(y0+1,y1));tries++}while(tries<14&&Math.hypot(nx-px,ny-py)<Math.min(r.width,r.height)*.32);
    st.x=nx;st.y=ny;
    ball.style.left=(nx-r.left)+'px';ball.style.top=(ny-r.top)+'px';
    ball.classList.add('jump');setTimeout(()=>ball.classList.remove('jump'),40);
  }
  const api={
    active:false,holding:false,
    start(o){
      build();
      st=Object.assign({need:3,hold:1.5,moveEvery:10,radius:46,done:0,prog:0,timer:0,ptr:false,kb:false,x:-999,y:-999,onProgress:null,onDone:null,onTick:null,label:'Segure a bola'},o||{});
      st.timer=st.moveEvery;api.active=true;api.holding=false;
      ball.style.width=ball.style.height=(st.radius*2)+'px';
      root.hidden=false;hint.textContent=st.label;last='';paint(0,'1/'+st.need);
      place();SFX.click&&SFX.click();
      return{stop:api.stop,get done(){return st?st.done:0},get active(){return api.active}};
    },
    stop(){st=null;api.active=false;api.holding=false;if(root)root.hidden=true},
    update(dt){
      if(!st)return;
      const h=!!(st.ptr||st.kb);api.holding=h;
      st.timer-=dt;
      if(h){st.prog+=dt/st.hold}else st.prog=Math.max(0,st.prog-dt*1.4);
      if(st.onTick)st.onTick(dt,h);
      ball.classList.toggle('hold',h);ball.classList.toggle('warn',st.timer<2.5);
      paint(st.prog,(st.done+1)+'/'+st.need);
      if(st.prog>=1){
        st.done++;st.prog=0;SFX.hit&&SFX.hit();
        const need=st.need,d=st.done,cb=st.onProgress,fin=st.onDone;
        if(cb)cb(d,need);
        if(d>=need){api.stop();if(fin)fin();return}
        st.timer=st.moveEvery;place();
      }else if(st.timer<=0){st.timer=st.moveEvery;st.prog=0;place();SFX.click&&SFX.click()}
    },
    gripBar(k){if(bar)bar.style.width=(clamp(k,0,1)*100).toFixed(0)+'%'}
  };
  return api;
})();

/* ---------- animação do jogador: levanta, vai até a porta e empurra ---------- */
const PUSH={k:0,target:0,pulse:0,arms:null,t:0};
(function(){
  const skin=mat(0xd9a074,{roughness:.8}),sleeve=mat(0x24344f,{roughness:.9});
  const g=new THREE.Group();g.visible=false;
  [-1,1].forEach(sd=>{
    const arm=new THREE.Group();
    const fore=cyl(.055,.07,.5,sleeve,10);fore.rotation.x=Math.PI/2;fore.position.set(0,0,.18);arm.add(fore);
    const hand=sph(.075,skin,12,10);hand.scale.set(1,.85,1.25);hand.position.set(0,0,-.1);arm.add(hand);
    for(let i=0;i<4;i++){const f=cyl(.014,.014,.09,skin,6);f.rotation.x=Math.PI/2;f.position.set(-.04+i*.027,.01,-.2);arm.add(f)}
    arm.position.set(sd*.27,-.3,-.62);arm.rotation.set(.18,-sd*.1,0);arm.userData.sd=sd;g.add(arm);
  });
  scene.add(g);PUSH.arms=g;
})();
function pushBusy(){return PUSH.k>.05}
function updatePush(dt){
  const want=S.lock.open||(S.J.fleeT>.38&&PUSH.k>.5)?1:0;
  PUSH.target=want;
  PUSH.k=clamp(PUSH.k+(want?1:-1)*dt/(want?.75:.9),0,1);
  PUSH.pulse=Math.max(0,PUSH.pulse-dt*3.2);PUSH.t+=dt;
  const e=ease(PUSH.k),th=Math.sin(Math.min(1,PUSH.pulse)*Math.PI*.5)*PUSH.pulse;
  const bob=Math.sin(PUSH.t*2.2)*.012*e+Math.sin(PUSH.t*13)*.004*e*(S.lock.open?1:0);
  S.cam.x=-2.12*e-.1*th;S.cam.y=(.26+bob)*e-.05*th;S.cam.z=-1.34*e-.12*th;
  S.cam.rx=-.1-.05*th;S.cam.ry=-.8;S.cam.k=e;
}
function placeArms(){
  const g=PUSH.arms;if(!g)return;
  const e=ease(PUSH.k);g.visible=e>.12;if(!g.visible)return;
  g.position.copy(camera.position);g.rotation.copy(camera.rotation);
  const th=Math.min(1,PUSH.pulse),hold=BALLGAME.holding?1:0,w=Math.sin(PUSH.t*(6+hold*4))*.02;
  g.children.forEach(a=>{
    a.position.z=-.62-.34*th-.08*hold;a.position.y=-.3+.04*th+w;
    a.rotation.x=.18-.12*th;a.rotation.z=a.userData.sd*(.04+.05*hold);
  });
}
function doorWin(){
  const door=S.door;
  S.lock.open=false;
  door.state='slam';door.grip=0;door.lockT=12;
  SFX.slam();S.shake=.8;flashScreen('rgba(255,255,255,.35)',90);PUSH.pulse=1.4;
  S.J.exp=0;S.J.stall=0;
  if(door.by==='boss'){door.by=null;door.lockT=7;bossDoorWon()}
  else{S.J.fleeT=1;S.J.fleeFrom=5;toast('Porta trancada. Jorjão fugiu.',false,3000)}
}
function openLock(){
  if(S.mode!=='play'||S.door.state!=='holding'||S.lock.open)return;
  if(S.view==='cam')closeCam();
  if(S.hiding)S.hiding=false;
  const L=S.lock,b=Object.assign({need:3,hold:1.5,moveEvery:10,radius:46},S.cfg.ball||{});
  L.open=true;L.hits=0;
  BALLGAME.start({need:b.need,hold:b.hold,moveEvery:b.moveEvery,radius:S.touch?Math.max(b.radius,52):b.radius,
    onProgress(d){L.hits=d;S.door.grip=Math.max(0,S.door.grip-.3);PUSH.pulse=1;SFX.thud&&SFX.thud(-.5);S.shake=Math.max(S.shake,.28)},
    onDone:doorWin});
  $('lock').hidden=true;
}
/* contrato antigo: cancela o minigame e volta tudo ao normal (resetWorld, susto, vitória) */
function closeLock(){
  S.lock.open=false;BALLGAME.stop();$('lock').hidden=true;
  if(S.mode!=='play'){PUSH.k=0;PUSH.pulse=0;Object.assign(S.cam,{x:0,y:0,z:0,rx:0,ry:0,k:0});if(PUSH.arms)PUSH.arms.visible=false}
}
function lockHit(){}
function updateLock(dt){
  if(S.lock.open){
    BALLGAME.update(dt);
    BALLGAME.gripBar(S.door.grip);
  }
}
if(window.__mod)Object.assign(window.__mod,{BALLGAME,PUSH});
