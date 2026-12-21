'use strict';
/* ---------- utilidades ---------- */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a);
const TAU=Math.PI*2;
function mulberry(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function loadSave(){try{return JSON.parse(localStorage.getItem('madrugada-na-bolinha')||'{}')}catch(e){return {}}}
function writeSave(d){try{localStorage.setItem('madrugada-na-bolinha',JSON.stringify(d))}catch(e){}}
const progress=Object.assign({unlocked:1},loadSave());

const stage=$('stage'), glCanvas=$('gl');
if(!window.THREE){
  const c=document.querySelector('#ovTitle .card');
  if(c)c.insertAdjacentHTML('beforeend','<p style="color:#ff4a3d;margin-top:12px">Não foi possível carregar o motor 3D. Verifique a conexão e recarregue a página.</p>');
  $('btnStart').disabled=true;
  throw new Error('THREE ausente');
}

/* ---------- avisos e flashes ---------- */
function toast(msg,bad,ms){
  const t=$('toast');t.textContent=msg;t.classList.toggle('bad',!!bad);t.classList.add('on');
  clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('on'),ms||3400);
}
function flashScreen(color,ms){
  const f=$('flash');f.style.background=color;f.classList.add('on');
  clearTimeout(flashScreen._t);flashScreen._t=setTimeout(()=>f.classList.remove('on'),ms||120);
}

/* ---------- renderizador, cena e câmeras ---------- */
let W=1,H=1;
const LOW=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
const renderer=new THREE.WebGLRenderer({canvas:glCanvas,antialias:!LOW,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,LOW?1.25:1.5));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.2;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=LOW?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x020306);
scene.fog=new THREE.FogExp2(0x03040a,.05);
const camera=new THREE.PerspectiveCamera(72,1,.05,80);
camera.rotation.order='YXZ';
const monCam=new THREE.PerspectiveCamera(62,1,.05,80);
let FOV_TAN=Math.tan(72*Math.PI/360),FOV_VF=72;
function resize(){
  W=Math.max(1,stage.clientWidth);H=Math.max(1,stage.clientHeight);
  renderer.setSize(W,H,false);
  /* em pé (celular) o campo vertical cresce para a sala não ficar estreita */
  const a=W/H,D=Math.PI/180;
  const vf=a>=1.3?72:clamp(2*Math.atan(Math.tan(31*D)/a)/D,72,100);
  camera.fov=vf;FOV_VF=vf;FOV_TAN=Math.tan(vf*D/2);
  monCam.fov=a>=1.3?62:clamp(2*Math.atan(Math.tan(25*D)/a)/D,62,88);
  camera.aspect=a;camera.updateProjectionMatrix();
  monCam.aspect=W/H;monCam.updateProjectionMatrix();
}
if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);
window.addEventListener('resize',resize);

/* ---------- texturas procedurais ---------- */
function canvasTex(w,h,draw,rx,ry){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  if(rx)t.repeat.set(rx,ry||rx);
  t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
  return t;
}
function speckle(g,w,h,n,a){
  const r=mulberry(11);
  for(let i=0;i<n;i++){
    g.fillStyle=r()<.5?'rgba(0,0,0,'+(r()*a)+')':'rgba(255,255,255,'+(r()*a*.6)+')';
    g.fillRect(r()*w,r()*h,1+r()*3,1+r()*3);
  }
}
const TEX={};
TEX.floor=canvasTex(512,512,(g,w,h)=>{
  const n=8,s=w/n;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){g.fillStyle=((x+y)&1)?'#6e2f2c':'#cdc3a8';g.fillRect(x*s,y*s,s,s)}
  g.strokeStyle='rgba(20,14,10,.55)';g.lineWidth=3;
  for(let i=0;i<=n;i++){g.beginPath();g.moveTo(i*s,0);g.lineTo(i*s,h);g.stroke();g.beginPath();g.moveTo(0,i*s);g.lineTo(w,i*s);g.stroke()}
  speckle(g,w,h,1400,.22);
  const gr=g.createRadialGradient(w/2,h/2,40,w/2,h/2,w*.75);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(20,10,5,.35)');
  g.fillStyle=gr;g.fillRect(0,0,w,h);
},1,1);
TEX.wall=canvasTex(256,512,(g,w,h)=>{
  const top=h*.66;
  for(let x=0;x<w;x+=32){g.fillStyle=(x/32&1)?'#d9ccA0':'#cbbd8d';g.fillRect(x,0,32,top)}
  g.fillStyle='rgba(180,60,60,.35)';
  for(let y=24;y<top;y+=56)for(let x=16;x<w;x+=64){g.beginPath();g.arc(x+((y/56&1)?32:0),y,5,0,TAU);g.fill()}
  g.fillStyle='#4a2f22';g.fillRect(0,top,w,h-top);
  g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=2;
  for(let x=0;x<=w;x+=64){g.beginPath();g.moveTo(x,top);g.lineTo(x,h);g.stroke()}
  g.fillStyle='#2b1a12';g.fillRect(0,top-5,w,8);
  speckle(g,w,h,1600,.25);
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(0,0,0,.35)');gr.addColorStop(.3,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.3)');
  g.fillStyle=gr;g.fillRect(0,0,w,h);
},1,1);
TEX.wood=canvasTex(256,256,(g,w,h)=>{
  g.fillStyle='#7a5636';g.fillRect(0,0,w,h);
  const r=mulberry(5);
  for(let i=0;i<70;i++){g.strokeStyle='rgba(40,22,10,'+(.15+r()*.25)+')';g.lineWidth=1+r()*2;const y=r()*h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+r()*6-3,w*.7,y+r()*6-3,w,y+r()*4-2);g.stroke()}
  speckle(g,w,h,500,.2);
},1,1);
TEX.tile=canvasTex(256,256,(g,w,h)=>{
  g.fillStyle='#bfc6c2';g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(30,40,40,.45)';g.lineWidth=3;
  for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.stroke();g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}
  speckle(g,w,h,900,.25);
},1,1);
TEX.check=canvasTex(128,128,(g,w,h)=>{
  g.fillStyle='#f3efe2';g.fillRect(0,0,w,h);
  g.fillStyle='rgba(200,40,40,.8)';
  for(let y=0;y<8;y++)for(let x=0;x<8;x++)if((x+y)&1)g.fillRect(x*16,y*16,16,16);
},2,2);
TEX.stripe=canvasTex(128,128,(g,w,h)=>{
  g.fillStyle='#202733';g.fillRect(0,0,w,h);
  g.fillStyle='#43e0d0';for(let y=0;y<h;y+=32)g.fillRect(0,y,w,14);
},1,1);
const glowTex=(function(){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  const gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr;g.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(c);
})();
function posterTex(w,h,draw){
  const t=canvasTex(w,h,draw);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t;
}

/* ---------- materiais e construtores ---------- */
function mat(color,o){return new THREE.MeshStandardMaterial(Object.assign({color,roughness:.8,metalness:.05},o||{}))}
function emi(color,k){return new THREE.MeshStandardMaterial({color:0x111111,emissive:color,emissiveIntensity:k===undefined?1.6:k,roughness:.6})}
function M(geo,m,shadow){const o=new THREE.Mesh(geo,m);o.castShadow=shadow!==false;o.receiveShadow=true;return o}
function box(w,h,d,m){return M(new THREE.BoxGeometry(w,h,d),m)}
function cyl(rt,rb,h,m,seg){return M(new THREE.CylinderGeometry(rt,rb,h,seg||16),m)}
function sph(r,m,ws,hs){return M(new THREE.SphereGeometry(r,ws||18,hs||14),m)}
function cone(r,h,m,seg){return M(new THREE.ConeGeometry(r,h,seg||12),m)}
function plane(w,h,m){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.receiveShadow=true;return o}
function pivot(x,y,z){const g=new THREE.Group();g.position.set(x,y,z||0);return g}
function at(o,x,y,z){o.position.set(x,y,z);return o}
function glowSprite(color,size,op){
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,blending:THREE.AdditiveBlending,transparent:true,opacity:op===undefined?.9:op,depthWrite:false}));
  s.scale.set(size,size,1);return s;
}
function wallTexFor(len){const t=TEX.wall.clone();t.needsUpdate=true;t.repeat.set(len/3,1);return t}
function floorTexFor(w,d){const t=TEX.floor.clone();t.needsUpdate=true;t.repeat.set(w/2.4,d/2.4);return t}
const MAT={
  fur:mat(0x3f9a4f,{roughness:.55}),furDark:mat(0x2c6f3a,{roughness:.6}),belly:mat(0xcfe2a3,{roughness:.6}),
  tooth:mat(0xf6f1e0,{roughness:.35}),white:mat(0xf3f3ee,{roughness:.5}),
  steel:mat(0x9097a3,{roughness:.32,metalness:.9}),joint:mat(0x15171d,{roughness:.5,metalness:.6}),
  black:mat(0x0a0a0c,{roughness:.7}),metal:mat(0x56595f,{roughness:.5,metalness:.7}),
  wood:mat(0xffffff,{map:TEX.wood,roughness:.75}),
  dark:mat(0x16181f,{roughness:.9})
};

/* ---------- áudio sintetizado ---------- */
let AC=null, master=null, muted=false, noiseBuf=null, amb=null;
function initAudio(){
  if(AC){if(AC.state==='suspended')AC.resume();return}
  try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    AC=new C();master=AC.createGain();master.gain.value=muted?0:.85;master.connect(AC.destination);
  }catch(e){AC=null}
}
function setMuted(m){muted=m;if(master)master.gain.value=m?0:.85}
function route(node,pan){
  if(AC.createStereoPanner&&pan){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);node.connect(p);p.connect(master)}
  else node.connect(master);
}
function tone(f,d,o){
  if(!AC)return;o=o||{};
  const v=o.v===undefined?.2:o.v,t=AC.currentTime+(o.delay||0);
  const os=AC.createOscillator(),g=AC.createGain();
  os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);
  if(o.slide)os.frequency.exponentialRampToValueAtTime(Math.max(20,f*o.slide),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  os.connect(g);route(g,o.pan||0);os.start(t);os.stop(t+d+.05);
}
function noise(d,o){
  if(!AC)return;o=o||{};
  const v=o.v===undefined?.3:o.v,t=AC.currentTime+(o.delay||0);
  if(!noiseBuf){noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;
  const f1=AC.createBiquadFilter();f1.type='highpass';f1.frequency.value=o.hp||300;
  const f2=AC.createBiquadFilter();f2.type='lowpass';f2.frequency.setValueAtTime(o.lp||6000,t);
  if(o.slide)f2.frequency.exponentialRampToValueAtTime(Math.max(100,(o.lp||6000)*o.slide),t+d);
  const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(f1);f1.connect(f2);f2.connect(g);route(g,o.pan||0);s.start(t);s.stop(t+d+.05);
}
const SFX={
  click(){tone(900,.06,{type:'square',v:.06,slide:.6})},
  step(pan){tone(70,.3,{v:.55,slide:.5,pan});noise(.18,{v:.14,hp:70,lp:450,pan})},
  knock(){[0,.22,.44].forEach(d=>{tone(120,.14,{type:'triangle',v:.5,slide:.6,delay:d,pan:-.8});noise(.08,{v:.2,hp:200,lp:900,delay:d,pan:-.8})})},
  clank(){tone(310,.5,{type:'square',v:.1,slide:.5,pan:.8});noise(.35,{v:.3,hp:1200,lp:5000,pan:.8});tone(190,.4,{type:'triangle',v:.2,delay:.07,pan:.8})},
  scratch(){noise(.5,{v:.1,hp:2500,lp:8000,pan:.7});noise(.35,{v:.08,hp:3000,lp:9000,delay:.2,pan:.7})},
  slam(){noise(.5,{v:.7,hp:40,lp:700,pan:-.8});tone(60,.5,{v:.8,slide:.4,pan:-.8})},
  hit(){tone(880,.12,{type:'triangle',v:.2});tone(1320,.18,{type:'triangle',v:.18,delay:.08})},
  miss(){tone(150,.25,{type:'sawtooth',v:.2,slide:.5})},
  shock(){noise(.6,{v:.5,hp:800,lp:9000});tone(95,.6,{type:'sawtooth',v:.35,slide:2.4});tone(1400,.3,{type:'square',v:.1,slide:.3})},
  crack(){noise(.18,{v:.4,hp:3000,lp:9000});tone(2400,.08,{type:'square',v:.07,slide:.5})},
  boom(){tone(55,.9,{v:.9,slide:.4});noise(.8,{v:.5,hp:50,lp:1200,slide:.3})},
  scare(){noise(1.1,{v:.8,hp:100,lp:9000});tone(190,1,{type:'sawtooth',v:.45,slide:.3});tone(95,1,{type:'square',v:.35,slide:.5});tone(1800,.8,{type:'sawtooth',v:.12,slide:.4})},
  beat(){tone(52,.16,{v:.5,slide:.7});tone(52,.16,{v:.4,slide:.7,delay:.2})},
  bell(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.9,{type:'sine',v:.18,delay:i*.18}))},
  reboot(){tone(440,.12,{type:'square',v:.08});tone(660,.12,{type:'square',v:.08,delay:.12});tone(880,.2,{type:'square',v:.08,delay:.24})},
  buzz(){noise(.3,{v:.2,hp:200,lp:3000})},
  flinch(pan){noise(.25,{v:.3,hp:1500,lp:8000,pan:pan||.8});tone(700,.3,{type:'sawtooth',v:.15,slide:.35,pan:pan||.8})},
  box(n,pan){tone([523,587,659,784,659,587][n%6],.5,{type:'triangle',v:.05,pan:pan||-.6})}
};
function ambient(on){
  if(!AC)return;
  if(on&&!amb){
    const g=AC.createGain();g.gain.value=.05;g.connect(master);
    const a=AC.createOscillator(),b=AC.createOscillator(),lp=AC.createBiquadFilter();
    a.type='sawtooth';a.frequency.value=55;b.type='sine';b.frequency.value=82.5;lp.type='lowpass';lp.frequency.value=220;
    a.connect(lp);b.connect(lp);lp.connect(g);a.start();b.start();
    amb={a,b,g};
  }else if(!on&&amb){try{amb.a.stop();amb.b.stop()}catch(e){}amb=null}
}
