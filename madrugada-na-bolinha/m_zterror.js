/* ===== o momento em que a brincadeira acaba: sangue no Dono, na sala e na tela ===== */
(function(){
const m=ALL_MODELS.find(q=>q.kind==='dono'),head=m.head,body=m.parts.body,jaw=m.parts.jaw,arms=m.parts.arms,R=mulberry(666);
const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.1},o||{}));
const fresh=std(0x250103,{metalness:.1,roughness:.08}),dried=std(0x230304,{roughness:.55});
const put=(p,o,x,y,z)=>{o.position.set(x,y,z);p.add(o);o.castShadow=false;o.userData.ns=1;return o};
const tex=(w,h,fn)=>{const t=canvasTex(w,h,fn);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};

/* mancha, respingo, escorrido e marca de mão, desenhados em canvas */
function splat(g,x,y,s,a){
  g.fillStyle='rgba('+(70+R()*40|0)+',0,4,'+a+')';
  g.beginPath();for(let i=0;i<=18;i++){const t=i/18*TAU,r=s*(.7+R()*.55);g[i?'lineTo':'moveTo'](x+Math.cos(t)*r,y+Math.sin(t)*r)}g.fill();
  for(let i=0;i<16;i++){const t=R()*TAU,r=s*(1.2+R()*1.6);g.beginPath();g.arc(x+Math.cos(t)*r,y+Math.sin(t)*r,s*(.04+R()*.14),0,TAU);g.fill()}
}
function drip(g,x,y,len,w,a){
  const q=g.createLinearGradient(0,y,0,y+len);q.addColorStop(0,'rgba(92,0,5,'+a+')');q.addColorStop(1,'rgba(58,0,3,'+a*.8+')');g.strokeStyle=q;g.lineCap='round';g.lineWidth=w;
  g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+(R()-.5)*w*2,y+len*.35,x+(R()-.5)*w*2,y+len*.7,x+(R()-.5)*w,y+len);g.stroke();g.fillStyle='rgba(70,0,4,'+a+')';g.beginPath();g.arc(x,y+len,w*.85,0,TAU);g.fill();
}
function hand(g,x,y,s,rot){
  g.save();g.translate(x,y);g.rotate(rot);g.fillStyle='rgba(84,0,5,.9)';g.beginPath();g.ellipse(0,0,s*.55,s*.62,0,0,TAU);g.fill();
  g.strokeStyle='rgba(84,0,5,.86)';g.lineCap='round';g.lineWidth=s*.23;
  [[-.5,-1.35],[-.17,-1.62],[.17,-1.55],[.48,-1.25],[1.02,-.25]].forEach(([dx,dy],i)=>{g.beginPath();g.moveTo(dx*s*.55,dy*s*.3);g.lineTo(dx*s,dy*s);g.stroke()});
  for(let i=0;i<3;i++)drip(g,(R()-.5)*s,s*.4,s*(.8+R()*1.6),s*.09,.8);g.restore();
}

/* ---- no Dono: focinho encharcado, choro de sangue, dentes e garras sujos ---- */
const muz=tex(256,256,(g)=>{g.fillStyle='#8a7250';g.fillRect(0,0,256,256);KIT.noiseDots(g,256,256,2600,.35);
  for(let i=0;i<13;i++)splat(g,R()*256,120+R()*130,6+R()*24,.75);for(let i=0;i<26;i++)drip(g,R()*256,90+R()*110,30+R()*100,2+R()*6,.85)});
muz.wrapS=muz.wrapT=THREE.RepeatWrapping;
const clones=new Map();m.group.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const q=o.material;if(q.bumpScale!==.02||!q.map)return;let c=clones.get(q);if(!c){c=q.clone();c.map=muz;c.bumpMap=muz;c.color.setHex(0xffffff);c.roughness=.55;clones.set(q,c)}o.material=c});
for(const s of[-1,1])for(let i=0;i<3;i++){const x=s*(.17+(i-1)*.05),L=.14+R()*.2;
  head.add(KIT.tube([[x,.0,.485],[x*1.08,-L*.45,.5-i*.01],[x*1.12,-L,.47-i*.012]],.0032+R()*.0028,fresh,16,6));put(head,sph(.008,fresh,8,6),x*1.12,-L,.47-i*.012)}
for(let i=0;i<22;i++){const x=(R()-.5)*.44,y=-.14-R()*.04,z=.5-x*x*2.6;const b=put(head,sph(.008+R()*.016,fresh,7,5),x,y,z);b.scale.y=1+R()*2.6}
for(let i=0;i<14;i++){const x=(R()-.5)*.4,b=put(jaw,sph(.008+R()*.018,fresh,7,5),x,-.09-R()*.07,.4-x*x*2.4);b.scale.y=1+R()*2}
const peito=tex(256,320,(g)=>{for(let i=0;i<9;i++)splat(g,60+R()*136,30+R()*150,8+R()*26,.85);for(let i=0;i<30;i++)drip(g,40+R()*176,20+R()*130,50+R()*180,2+R()*7,.9);hand(g,178,150,34,-.5)});
const dm=new THREE.MeshStandardMaterial({map:peito,transparent:true,depthWrite:false,roughness:.15,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
for(const s of[-1,1]){const g=new THREE.SphereGeometry(.585,24,20,Math.PI*.5+(s<0?.55:-1.25),.7,Math.PI*.2,Math.PI*.62);const d=put(body,new THREE.Mesh(g,dm),0,.55,0);d.scale.set(1.045,1.12,.915)}
arms.forEach(q=>{for(let i=0;i<4;i++){const x=(i-1.5)*.092;put(q.h,sph(.022,fresh,8,6),x*1.23,-.57,.225);q.h.add(KIT.tube([[x*1.22,-.55,.21],[x*1.23,-.64-R()*.07,.215]],.006,fresh,6,5))}
  put(q.h,KIT.ball(.145,dried,1,.5,.7),0,-.04,.02)});

/* ---- na sala da última festa: escondido até ele aparecer ---- */
const set=SETS.final,marks=new THREE.Group();marks.visible=false;set.scene.add(marks);
function wall(w,h,x,y,z,ry,cw,ch,fn,rx){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex(cw,ch,fn),transparent:true,depthWrite:false,color:0xb8a0a0}));q.position.set(x,y,z);q.rotation.order='YXZ';q.rotation.set(rx||0,ry,0);q.renderOrder=3;marks.add(q);return q}
function texto(g,t,x,y,px){g.font='900 '+px+'px "Trebuchet MS",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#c4000e';g.shadowColor='rgba(0,0,0,.95)';g.shadowBlur=14;
  let cx=x-g.measureText(t).width/2;for(const ch of t){const w=g.measureText(ch).width;g.save();g.translate(cx+w/2,y+(R()-.5)*px*.16);g.rotate((R()-.5)*.16);g.fillText(ch,0,0);g.restore();if(ch!==' '&&R()<.45)drip(g,cx+w*(.3+R()*.4),y+px*.3,px*(.4+R()*1.3),px*.07,.9);cx+=w}}
const frase=wall(2.1,.86,0,2.18,-2.4,0,768,312,(g)=>{texto(g,'A CADEIRA',384,80,100);texto(g,'É SUA',384,200,118)});
if(frase.material.color.setHex)frase.material.color.setHex(0xffffff);
for(const s of[-1,1]){
  wall(2.4,2.2,s*3.93,1.6,-.6,-s*Math.PI/2,384,352,(g)=>{for(let i=0;i<5;i++)hand(g,50+i*68+(R()-.5)*30,110+R()*130,30+R()*9,(R()-.5)*1.1)});
  wall(1.3,2.3,s*2.2,1.3,-2.91,0,192,340,(g)=>{splat(g,96,70,42,.9);for(let i=0;i<8;i++)drip(g,50+R()*92,70,60+R()*200,3+R()*7,.9)});
}
wall(2.2,2.8,.2,.02,-1.4,0,256,320,(g)=>{for(let i=0;i<7;i++){const x=128+(i%2?28:-28),y=292-i*42;g.save();g.translate(x,y);splat(g,0,0,11,.85);for(let k=0;k<4;k++){g.beginPath();g.arc(-13+k*9,-19,4.5,0,TAU);g.fill()}g.restore()}splat(g,110,30,30,.8)},-Math.PI/2);

/* ---- camada sobre a tela: escuridão pulsando e sangue espirrado ---- */
const css=document.createElement('style');
css.textContent='.terror-jump .fnhud{visibility:hidden}.terror{position:absolute;inset:0;pointer-events:none;z-index:1;opacity:0;transition:opacity 1.2s;background:radial-gradient(ellipse at 50% 45%,transparent 32%,rgba(20,0,2,.62) 72%,rgba(8,0,0,.94) 100%)}.terror.on{opacity:1;animation:terrorP 1.15s ease-in-out infinite}@keyframes terrorP{0%,100%{filter:brightness(1)}12%{filter:brightness(2.1)}24%{filter:brightness(1.1)}36%{filter:brightness(1.8)}}.sangue{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:60;opacity:0}@media (prefers-reduced-motion:reduce){.terror.on{animation:none}}';
document.head.appendChild(css);
const veil=document.createElement('div');veil.className='terror';stage.appendChild(veil);
const cv=document.createElement('canvas');cv.className='sangue';cv.width=360;cv.height=640;stage.appendChild(cv);
const cg=cv.getContext('2d');let fade=0;
function screen(n){cv.style.transition='none';cv.style.opacity='1';
  for(let i=0;i<n;i++){const side=R()<.5,x=side?(R()<.5?R()*80:360-R()*80):R()*360,y=side?R()*640:R()<.65?R()*120:640-R()*110,s=8+R()*26;splat(cg,x,y,s,.9);if(R()<.75)drip(cg,x,y,60+R()*260,s*.22,.88)}
  clearTimeout(fade);fade=setTimeout(()=>{cv.style.transition='opacity 2.5s';cv.style.opacity='0'},4200)}
const wipe=()=>{stage.classList.remove('terror-jump');clearTimeout(fade);cv.style.opacity='0';cg.clearRect(0,0,360,640)};

/* ---- o momento: na primeira vez que ele aparece ---- */
let on=false,clock=0,beat=0,cleanT=0;
function end(){on=false;stage.classList.remove('terror-jump');marks.visible=false;veil.classList.remove('on')}
function begin(){
  on=true;clock=0;beat=0;marks.visible=true;veil.classList.add('on');
  SFX.breaker(0);SFX.glitch();flashScreen('rgba(0,0,0,.96)',420);S.shake=Math.max(S.shake,.5);
  tone(55,2.6,{type:'sawtooth',v:.22});tone(58.5,2.6,{type:'sawtooth',v:.18});
  toast('A brincadeira acabou.',true,3200);
}
const enter=set.enter,exit=set.exit,update=set.update;
set.enter=function(){end();wipe();enter.apply(this,arguments)};
set.exit=function(){end();exit.apply(this,arguments)};
set.update=function(dt){
  stage.classList.toggle('terror-jump',S.mode==='jump');
  update.apply(this,arguments);
  if(!on&&m.group.visible&&m.group.parent===set.scene&&!m.lastCalm)begin();
  if(on){clock+=dt;beat-=dt;if(beat<=0){beat=m.group.visible?.62:1.15;SFX.beat()}}
};
const baseU=m.update;m.update=function(t,dt,p){m.lastCalm=p&&p.calm||0;baseU.call(this,t,dt,p);if(m.lastCalm>0){if(on)end()}};
window.__terror={begin,end,screen,wipe,marks,isOn:()=>on};

/* ---- o susto dele: mais lento, mais escuro, e o sangue vem na sua direção ---- */
const d=JUMP_DEF.dono,mv=d.move;
const po=d.pose;d.pose=(t,k)=>{stage.classList.add('terror-jump');return po(t,k)};
d.dur=3.1;d.col=0xd8c0c8;d.li=.42;
d.move=t=>{const q=mv(Math.min(t,2.6)),u=clamp((t-2.35)/.6,0,1);q.y=(q.y||0)+.16;q.z=(q.z||0)-.08+u*.14;return q};
d.cues=d.cues.concat([[1.57,()=>{screen(9);tone(1480,.5,{type:'sawtooth',v:.14});tone(1570,.5,{type:'square',v:.08});tone(44,1.2,{type:'sawtooth',v:.3})}],[2.24,()=>screen(8)],[2.7,()=>{screen(12);flashScreen('rgba(70,0,0,.85)',600)}]]).sort((a,b)=>a[0]-b[0]);
})();
