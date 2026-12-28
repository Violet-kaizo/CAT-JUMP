
/* ---------- estado de interface, noites e fim de jogo ---------- */
let time=0,last=0;
let selNight=Math.min(NIGHTS.length-1,progress.unlocked-1);
const cache={};
function sync(k,v,fn){if(cache[k]!==v){cache[k]=v;fn(v)}}
function mkBtn(label,cls,fn){
  const b=document.createElement('button');b.type='button';b.className='btn'+(cls?' '+cls:'');b.textContent=label;
  b.addEventListener('click',fn);return b;
}

/* ---------- celular: tela ligada, vibração, tela cheia ---------- */
let wake=null;
async function keepAwake(on){
  try{
    if(on){if(!wake&&navigator.wakeLock){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null})}}
    else if(wake){const w=wake;wake=null;await w.release()}
  }catch(e){wake=null}
}
const vibe=p=>{try{if(S.touch&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
const VIB={knock:[25,40,25],hit:[16],miss:[50],slam:[70],shock:[40,30,90],flinch:[50,30,50],crack:[25,15,25],boom:[110],scare:[180,60,260]};
Object.keys(VIB).forEach(k=>{
  const f=SFX[k];
  if(typeof f==='function')SFX[k]=function(){vibe(VIB[k]);return f.apply(this,arguments)};
});
const canFS=!!(document.fullscreenEnabled&&stage.requestFullscreen);
function toggleFS(){
  try{
    if(document.fullscreenElement)document.exitFullscreen();
    else{const r=stage.requestFullscreen();if(r&&r.catch)r.catch(()=>{})}
  }catch(e){}
}
document.querySelectorAll('.fsbtn').forEach(b=>{b.hidden=!canFS;b.addEventListener('click',()=>{toggleFS();b.blur()})});

function resetWorld(n){
  leaveSet();
  const c=NIGHTS[n];
  for(const k in cache)delete cache[k];
  Object.assign(S.cam,{x:0,y:0,z:0,rx:0,ry:0,k:0});
  S.night=n;S.cfg=c;S.t=0;S.view='office';S.camIdx=0;S.hiding=false;S.hideK=0;S.lightOn=false;
  S.flashBroken=false;S.flashUses=0;S.shake=0;S.paused=false;S.jump=null;S.beatT=0;
  Object.assign(S.door,{state:'idle',grip:0,angle:0,lockT:0});doorPivot.rotation.y=0;
  Object.assign(S.J,{node:0,timer:rand((c.jGap||[10,14])[0],(c.jGap||[10,14])[1])+5,from:0,k:1,walk:0,gripK:0,boxT:0,boxN:0});
  placeJorjao(0);
  Object.assign(S.Q,{state:'away',timer:rand((c.qFirst||[20,30])[0],(c.qFirst||[20,30])[1]),t:0,spot:0,exposure:0,ventK:0,reachK:0,at:0,broke:false,leaveRate:2.2,scratchT:1});
  Object.assign(S.T,{state:'away',cam:-1,last:-1,timer:rand((c.tFirst||[10,16])[0],(c.tFirst||[10,16])[1]),crack:0,zapT:0});
  placeTeia(-1);
  S.cams.forEach(cm=>{cm.broken=false;cm.reboot=0;cm.rebooting=false});
  S.shock.charge=1;
  closeLock();cineReset();
  Object.assign(S.J,{exp:0,cd:0,stall:0,fl:0,flAge:9,fleeT:0,crkT:0});Object.assign(S.Q,{fl:0,stunT:0,stunAge:0,landed:false});Object.assign(S.T,{zapAge:0,sparkT:0});
  $('monitor').hidden=true;$('btnDoor').hidden=true;$('camBroken').hidden=true;$('camWarn').hidden=true;
  $('cracks').style.opacity='0';
  for(const p of $('pips').children)p.classList.remove('on');
  $('flashInfo').classList.remove('broken');$('flashLbl').textContent='Lanterna';
  officeLamp.intensity=.28;flashSpot.intensity=0;jumpLight.intensity=0;
  QUEIJO.group.visible=false;
  const en=c.en||{};
  Object.assign(S.E,{active:false,timer:rand(c.eFirst?c.eFirst[0]:20,c.eFirst?c.eFirst[1]:30),k:0,dk:0,cd:0,fl:0,flAge:9,lunge:0,exp:0,obs:false,stg:0,gl:0,tick:0});
  Object.assign(S.R,{state:'away',cam:-1,last:-1,timer:rand(c.rFirst?c.rFirst[0]:20,c.rFirst?c.rFirst[1]:30),watch:0,lurkT:0,dead:0,hold:0,faceK:0,fl:0,flAge:9,gl:0,fo:false});
  Object.assign(S.L,{state:'away',timer:rand(c.lFirst?c.lFirst[0]:30,c.lFirst?c.lFirst[1]:40),stage:0,stageT:0,cd:0,fl:0,flAge:9,exp:0,gl:0});
  Object.assign(S.B,{state:'off',hp:100,max:100,phase:1,t:0,stage:0,gl:0,dead:0,fl:0,flAge:9,px:-9.2,pz:-1,pry:Math.PI/2});
  S.dark=0;S.darkK=0;S.tension=0;S.ambT=rand(5,9);S.brkV=0;S.flick=0;S.door.by=null;
  eyeLight.intensity=0;ambLight.intensity=.3;if(VIG)VIG.style.opacity='1';
  [ELASTICO,RETALHO,LUME,BOLINHAO].forEach(m=>{m.group.visible=false});BOLINHAO.group.scale.setScalar(BOSS_SC);BOLINHAO.group.rotation.set(0,0,0);
  [ELASTICO,RETALHO,LUME].forEach(m=>{m.group.scale.set(1,1,1)});
  $('bossBar').hidden=true;$('btnBreaker').hidden=true;
  $('nightLbl').textContent='Noite '+(n+1);
}

function refreshNights(){
  [...$('nights').children].forEach((b,i)=>{
    b.disabled=!canPlayNight(i);
    b.setAttribute('aria-pressed',i===selNight?'true':'false');
  });
  const ck=cakeCount(),ci=$('cakeInfo');
  if(ci)ci.innerHTML=progress.trueEnd?'Bolos <b>'+ck+'/5</b>. Final verdadeiro visto.':(ck>=5&&!progress.beat5?'Bolos <b>5/5</b>. Vença o chefão para abrir a noite 6.':'Bolos <b>'+ck+'/5</b>. A noite 6 abre com os cinco.');
}
(function(){
  NIGHTS.forEach((c,i)=>{
    const b=document.createElement('button');b.type='button';b.className='night';b.textContent=String(i+1);b.title=c.name;b.setAttribute('aria-label','Noite '+(i+1)+': '+c.name);
    b.addEventListener('click',()=>{selNight=i;refreshNights()});
    $('nights').appendChild(b);
  });
})();

function refreshLore(){$('btnLore').textContent='Arquivos '+LORE.found()+'/'+LORE.total}
function showTitle(){
  resetWorld(selNight);refreshLore();
  S.mode='title';
  S.J.node=5;S.J.from=5;S.J.k=1;placeJorjao(5);
  refreshNights();
  $('ovTitle').hidden=false;$('ovEnd').hidden=true;$('ovPause').hidden=true;
  ambient(false);keepAwake(false);
}
function startNight(n){
  initAudio();
  resetWorld(n);
  S.mode='play';selNight=n;keepAwake(true);
  $('ovTitle').hidden=true;$('ovEnd').hidden=true;$('ovPause').hidden=true;
  ambient(true);
  enterSet(S.cfg.set||'office');
  if(S.cfg.en.b)bossStart();
  toast(S.touch&&n===0?'Noite 1. Arraste a tela para olhar. A lanterna mira no centro.':(S.cfg.intro||'Noite '+(n+1)+'. Sobreviva até as 6 da manhã.'),false,4600);
}

function endGame(win,info){
  S.mode=win?'won':'lost';
  closeLock();keepAwake(false);
  const n=S.night,final=n===NIGHT_FINAL;
  const t=$('endTitle'),x=$('endText'),b=$('endBtns');
  $('ovEnd').style.background=win?'rgba(3,4,8,.78)':'rgba(3,4,8,.94)';
  t.className=win?'big win':'big';
  const build=()=>{
    const ck=cakeCount(),next=n+1;
    if(win){
      t.textContent=final?'Amanheceu de verdade':'6 da manhã!';
      if(final)x.textContent='O dono caiu e a pizzaria finalmente ficou quieta. Os cinco bolos estavam no lugar certo.';
      else if(n===NIGHT_BOSS)x.textContent=ck>=5
        ?(info&&info.killed?'Bolinhão desabou e a fornalha apagou. Mas os cinco bolos ainda guardam algo: a noite 6 foi liberada.':'O sol nasceu, mas a fornalha do Bolinhão ainda estava acesa. Com os cinco bolos, a noite 6 foi liberada.')
        :(info&&info.killed?'Bolinhão desabou e a fornalha dele apagou. A Pizzaria Bolinha ficou em silêncio. Faltam bolos escondidos para a noite 6.':'O sol nasceu, mas a fornalha do Bolinhão ainda estava acesa. Faltam bolos escondidos para a noite 6.');
      else x.textContent='O sol nasce e você sai inteiro. A noite '+(n+2)+' foi liberada.';
    }else{
      t.textContent='Você foi pego';
      x.textContent=DEATH_TXT[(info&&info.who)||'jorjao']||DEATH_TXT.jorjao;
    }
    b.textContent='';
    const canNext=win&&!final&&canPlayNight(next);
    if(canNext)b.appendChild(mkBtn('Próxima noite','go',()=>startNight(next)));
    b.appendChild(mkBtn(win?'Repetir a noite':'Tentar de novo',canNext?'':'go',()=>startNight(n)));
    b.appendChild(mkBtn('Menu','alt',()=>{selNight=Math.min(n,progress.unlocked-1);showTitle()}));
    $('ovEnd').hidden=false;try{b.firstChild.focus()}catch(e){}
  };
  /* ao vencer: minigame da noite (1 a 5) e finais; ao perder: direto para a tela final */
  if(win&&n<=NIGHT_BOSS)MINI.play(n,()=>{refreshLore();
    if(n===NIGHT_BOSS)MINI.ending(cakeCount()>=5?'unlock':'normal',build);else build()});
  else if(win&&final)MINI.ending('true',()=>{refreshLore();build()});
  else build();
}

function setPaused(p){
  if(S.mode!=='play'||S.paused===p)return;
  S.paused=p;$('ovPause').hidden=!p;
  if(AC){try{p?AC.suspend():AC.resume()}catch(e){}}
  if(p)$('btnResume').focus();else last=performance.now();
}

/* ---------- entrada ---------- */
stage.style.cursor='crosshair';
stage.addEventListener('contextmenu',e=>e.preventDefault());
S.touch=false;
function setTouch(on){
  if(S.touch===on)return;
  S.touch=on;stage.classList.toggle('touch',on);
}
const COARSE=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
setTouch(COARSE);
function setPtr(e){
  const r=stage.getBoundingClientRect();
  ptr.x=clamp((e.clientX-r.left)/Math.max(1,r.width)*2-1,-1,1);
  ptr.y=clamp((e.clientY-r.top)/Math.max(1,r.height)*2-1,-1,1);
}
/* mouse: o ponteiro aponta direto. Toque: arrastar o dedo gira a câmera. */
const noLook=e=>e.target.closest&&e.target.closest('button,#lock,.sethud,.nolook');
let dragId=null,lx=0,ly=0;
stage.addEventListener('pointerdown',e=>{
  const touch=e.pointerType!=='mouse';
  setTouch(touch);
  if(noLook(e))return;
  if(!touch){setPtr(e);return}
  if(dragId===null){
    dragId=e.pointerId;lx=e.clientX;ly=e.clientY;
    try{stage.setPointerCapture(e.pointerId)}catch(_){}
  }
});
stage.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){
    /* celulares às vezes emitem um movimento de mouse falso; só vira mouse se o aparelho não for de toque ou se houver clique */
    if(!COARSE||e.buttons)setTouch(false);
    if(!S.touch&&!noLook(e))setPtr(e);
    return;
  }
  if(e.pointerId!==dragId)return;
  const r=stage.getBoundingClientRect();
  const u=2.6/Math.max(320,Math.min(r.width,r.height));
  if(S.view==='office'||S.mode!=='play'){
    ptr.x=clamp(ptr.x+(e.clientX-lx)*u,-1,1);
    ptr.y=clamp(ptr.y+(e.clientY-ly)*u*2,-1,1);
  }
  lx=e.clientX;ly=e.clientY;
});
const endDrag=e=>{if(e.pointerId===dragId)dragId=null};
stage.addEventListener('pointerup',endDrag);
stage.addEventListener('pointercancel',endDrag);
$('lockDial').addEventListener('pointerdown',e=>{e.preventDefault();lockHit()});

function wire(id,fn){$(id).addEventListener('click',e=>{fn();e.currentTarget.blur()})}
wire('btnLight',toggleLight);
wire('btnCam',()=>S.view==='cam'?closeCam():openCam());
wire('btnHide',toggleHide);
wire('btnDoor',openLock);
$('btnBreaker').addEventListener('pointerdown',e=>{e.preventDefault();breakerTap()});
wire('btnHit',lockHit);
wire('btnShock',doShock);
wire('btnReboot',startReboot);
wire('btnResume',()=>setPaused(false));
wire('btnLore',()=>LORE.openArchive());
wire('btnPause',()=>setPaused(true));
wire('btnQuit',()=>{S.paused=false;$('ovPause').hidden=true;if(AC){try{AC.resume()}catch(e){}}showTitle()});
wire('btnStart',()=>startNight(selNight));
wire('btnSound',()=>{
  setMuted(!muted);
  $('btnSound').setAttribute('aria-pressed',muted?'false':'true');
  $('btnSound').firstChild.nodeValue=muted?'Mudo':'Som';
});
$('camMap').insertAdjacentHTML('afterbegin','<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 29V35M22 64V70M62 64V70M79 83H81" /></svg><div class="you" aria-hidden="true"><i></i>VOCÊ</div>');
const camBtns=CAMS.map((c,i)=>{
  const b=mkBtn(c.short,'rm'+i,()=>{selectCam(i);b.blur()});b.dataset.cam='CAM '+(i+1);
  $('camMap').appendChild(b);return b;
});

addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.code;
  if(k==='Escape'||k==='KeyP'){if(S.mode==='play'){e.preventDefault();setPaused(!S.paused)}return}
  if(S.mode==='title'){
    const ae=document.activeElement;
    if(k==='Enter'&&(!ae||ae===document.body)&&!$('btnStart').disabled){e.preventDefault();startNight(selNight)}
    return;
  }
  if(S.mode!=='play'||S.paused||e.repeat)return;
  const ae=document.activeElement;if(ae&&ae.tagName==='BUTTON')ae.blur();
  const cs=SETS[S.set];if(cs&&cs.key&&cs.key(e,k)===true){e.preventDefault();return}
  if(k==='Space'){e.preventDefault();S.lock.open?lockHit():toggleHide()}
  else if(k==='Enter'){e.preventDefault();S.lock.open?lockHit():doShock()}
  else if(k==='KeyF'){if(!S.lock.open)toggleLight()}
  else if(k==='KeyC'){if(!S.lock.open)S.view==='cam'?closeCam():openCam()}
  else if(k==='KeyE'){openLock()}
  else if(k==='KeyB'){breakerTap()}
  else if(k>='Digit1'&&k<='Digit4'&&S.view==='cam'){selectCam(+k.slice(5)-1)}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPaused(true);else if(S.mode==='play')keepAwake(true)});
addEventListener('blur',()=>setPaused(true));

/* ---------- HUD ---------- */
function fmtClock(){
  const m=Math.floor(clamp(S.t/S.cfg.dur,0,1)*360),h=Math.floor(m/60),mm=m%60;
  return(h===0?12:h)+':'+String(mm).padStart(2,'0')+' AM';
}
function updateHud(){
  const play=S.mode==='play';
  sync('hud',play,v=>{$('hud').hidden=!v});
  sync('mon',play&&S.view==='cam',v=>{$('monitor').hidden=!v;stage.classList.toggle('cam',v)});
  if(!play)return;
  const hr=Math.min(6,Math.floor(clamp(S.t/S.cfg.dur,0,1)*6));
  sync('clock',HOURS[hr],v=>{$('clock').textContent=v});
  const dh=S.door.state==='holding',vq=S.Q.state==='peek'||S.Q.state==='attack';
  const tt=S.T.state==='tamper',cb=S.cams.some(c=>c.broken);
  sync('alDoor',dh,v=>$('alDoor').classList.toggle('on',v));
  sync('alVent',vq,v=>$('alVent').classList.toggle('on',v));
  sync('alCam',tt||cb,v=>$('alCam').classList.toggle('on',v));
  sync('door',dh&&!S.lock.open,v=>{$('btnDoor').hidden=!v});
  hudNew();
  sync('pL',S.lightOn,v=>$('btnLight').setAttribute('aria-pressed',v?'true':'false'));
  sync('pC',S.view==='cam',v=>$('btnCam').setAttribute('aria-pressed',v?'true':'false'));
  sync('pH',S.hiding,v=>$('btnHide').setAttribute('aria-pressed',v?'true':'false'));
  sync('lb',S.flashBroken,v=>{$('btnLight').disabled=v});
  sync('lit',S.lightOn&&!S.flashBroken&&S.view==='office'&&S.hideK<.4,v=>stage.classList.toggle('lit',v));
  if(S.view!=='cam')return;
  const i=S.camIdx,c=S.cams[i];
  sync('camName',CAMS[i].name,v=>{$('camName').textContent=v});
  sync('camTime',fmtClock(),v=>{$('camTime').textContent=v});
  camBtns.forEach((b,j)=>sync('cb'+j,(j===i?1:0)+(S.cams[j].broken?2:0),v=>{b.classList.toggle('here',!!(v&1));b.classList.toggle('bad',!!(v&2))}));
  sync('camBroken',c.broken,v=>{$('camBroken').hidden=!v});
  if(c.broken){
    $('rebootBar').style.width=(c.reboot*100).toFixed(0)+'%';
    sync('rbT'+c.rebooting,c.rebooting,v=>{$('btnReboot').disabled=v;$('btnReboot').textContent=v?'Reiniciando…':'Reiniciar câmera'});
  }
  const tamp=tt&&S.T.cam===i&&!c.broken;
  sync('camWarn',tamp,v=>{$('camWarn').hidden=!v});
  $('cracks').style.opacity=tamp?clamp(S.T.crack*1.25,0,1).toFixed(2):'0';
  $('charge').style.width=(S.shock.charge*100).toFixed(0)+'%';
  sync('shockReady',S.shock.charge>=.999,v=>$('btnShock').classList.toggle('ready',v));
}

/* ---------- ambiente, desenho e laço principal ---------- */
function ambientFx(t){
  detailTick(t);
  fanBlades.rotation.z=t*16;fanHead.rotation.y=Math.sin(t*.45)*.7;
  const f=clamp(S.t/S.cfg.dur,0,1)*6;
  clockMin.rotation.z=-f*TAU;clockHr.rotation.z=-f/12*TAU;
  monitorMat.emissiveIntensity=.42+Math.random()*.12;
  const base=S.flashBroken?.7:.28;
  const tense=S.door.state==='holding'?.6+Math.random()*.6:1;
  const fl=S.flick>0?(Math.random()<.55?.15:.9):1;
  officeLamp.intensity=base*(Math.random()<.025?.35:1)*tense*fl*(1-S.darkK*.97);
}
function render(){
  const st=SETS[S.set];
  /* a câmera é filha da cena do escritório: ao desenhar outra cena o three.js não atualiza a matriz dela sozinho */
  camera.updateMatrixWorld(true);
  if(st&&st.render&&S.mode==='play'&&st.render(renderer,camera)===true)return;
  if(S.view==='cam'&&S.mode==='play'&&S.set==='office'){placeMonCam(S.camIdx,time);FX.draw(scene,monCam)}
  else FX.draw(renderScene(),camera);
}
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(S.paused)return;
  time+=dt;
  if(S.mode==='title'){ptr.x=Math.sin(time*.22)*.62;ptr.y=Math.sin(time*.31)*.06}
  updateCine(dt);
  const vs=SETS[S.set];
  if(vs&&vs.view&&S.mode==='play')vs.view(dt);else updateView(dt);
  if(!(ADM.open&&ADM.hold))updateGame(S.mode==='play'?dt*CINE.k*ADM.speed:dt);
  if(S.set==='office'){
    if(S.mode==='play'||S.mode==='title'||S.mode==='won'){applyJ(time,dt);applyQ(time,dt);applyT(time,dt)}
    if(S.mode==='play'||S.mode==='won'){applyE(time,dt);applyR(time,dt);applyL(time,dt);applyB(time,dt)}
  }
  atmosFx(time,dt);
  ambientFx(time);
  updateHud();
  render();
  admFrame(now);
}

resize();
showTitle();
requestAnimationFrame(now=>{last=now;frame(now)});
