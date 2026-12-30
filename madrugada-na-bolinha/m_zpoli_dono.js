/* ===== O DONO: realista, o mais assustador de todos ===== */
(function(){
const m=ALL_MODELS.find(q=>q.kind==='dono'),P=m.parts,head=m.head,body=P.body,jaw=P.jaw,R=mulberry(1987);
const add=(p,o,x,y,z)=>{o.position.set(x,y,z);p.add(o);return o};
const T3=(x,y,z)=>new THREE.Vector3(x,y,z);
const std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o||{}));
const gum=std(0x2c070b,{roughness:.3}),enamel=std(0x9c8450,{roughness:.18}),rot=std(0x4a3214,{roughness:.3}),steel=std(0xb4b8c2,{roughness:.2,metalness:.9}),
  oil=std(0x1a0305,{roughness:.08,metalness:.2}),horn=std(0x2a221c,{roughness:.25}),lid=std(0x2a1510,{roughness:.45});
const noShadow=o=>{o.userData.ns=1;o.castShadow=false;return o};

/* ---- pelúcia velha: manchas de mofo, queimado, sangue seco e óleo, com trama em relevo ---- */
const skin=canvasTex(512,512,(g,w,h)=>{
  g.fillStyle='#7d6840';g.fillRect(0,0,w,h);
  const stain=(n,c,a,b)=>{for(let i=0;i<n;i++){const x=R()*w,y=R()*h,s=a+R()*b,q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-s,y-s,s*2,s*2)}};
  stain(40,'rgba(30,22,10,.55)',20,60);stain(22,'rgba(52,62,30,.4)',10,40);stain(14,'rgba(188,168,120,.35)',15,45);stain(9,'rgba(8,4,2,.85)',8,34);stain(10,'rgba(84,8,8,.75)',6,26);
  for(let i=0;i<9000;i++){const x=R()*w,y=R()*h,a=1.35+R()*.5,l=3+R()*8;g.strokeStyle=R()<.55?'rgba(20,12,4,.35)':'rgba(220,196,140,.22)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  for(let i=0;i<14;i++){const x=R()*w,s=2+R()*5,y=R()*h,l=30+R()*90,q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'rgba(20,6,3,.7)');q.addColorStop(1,'rgba(20,6,3,0)');g.fillStyle=q;g.fillRect(x,y,s,l)}
});
skin.encoding=THREE.sRGBEncoding;skin.wrapS=skin.wrapT=THREE.RepeatWrapping;skin.anisotropy=4;
const mats=new Set();m.group.traverse(o=>{if(o.isMesh&&o.material&&o.material.map&&o.material.bumpScale===.035)mats.add(o.material)});
mats.forEach(q=>{q.map=skin;q.bumpMap=skin;q.bumpScale=.03;q.roughness=.95;q.needsUpdate=true});

/* ---- pelo falhado em tufos (uma malha instanciada por peça) ---- */
const hairG=new THREE.ConeGeometry(.0075,.085,3);hairG.translate(0,.042,0);
const hairM=std(0xffffff,{roughness:1});
function fur(parent,n,rx,ry,rz,cx,cy,cz,skip){
  const mesh=new THREE.InstancedMesh(hairG,hairM,n),o=new THREE.Object3D(),col=new THREE.Color(),up=T3(0,1,0),d=T3(),nr=T3();let k=0;
  for(let i=0;i<n*4&&k<n;i++){
    const y=R()*2-1,a=R()*TAU,r=Math.sqrt(1-y*y),u=T3(Math.cos(a)*r,y,Math.sin(a)*r);
    if(skip&&skip(u))continue;
    o.position.set(cx+u.x*rx,cy+u.y*ry,cz+u.z*rz);
    nr.set(u.x/rx,u.y/ry,u.z/rz).normalize();d.copy(nr).multiplyScalar(.55);d.y-=.8;d.x+=(R()-.5)*.6;d.normalize();
    o.quaternion.setFromUnitVectors(up,d);o.scale.set(1,.5+R()*R()*1.4,1);o.updateMatrix();mesh.setMatrixAt(k,o.matrix);
    mesh.setColorAt(k,col.setHSL(.09+R()*.03,.3+R()*.2,.08+R()*R()*.32));k++;
  }
  mesh.count=k;mesh.frustumCulled=false;parent.add(noShadow(mesh));
}
fur(head,1100,.49,.44,.43,0,0,0,u=>(u.z>.45&&u.y<.62)||(u.x<-.35&&u.z>.2&&u.y<.5));
fur(body,900,.585,.63,.51,0,.55,0,u=>u.z>.55&&Math.abs(u.x)<.62);
for(const s of[-1,1])fur(body,120,.2,.2,.2,s*.55,.84,0);
fur(jaw,160,.31,.11,.29,0,-.14,.1,u=>u.y>.1);

/* ---- olho humano, úmido e injetado, na órbita do crânio de metal ---- */
const eyeT=canvasTex(512,256,(g,w,h)=>{
  g.fillStyle='#c4b49c';g.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){let x=R()*w,y=R()*h;g.strokeStyle='rgba(150,16,12,'+(.35+R()*.5)+')';g.lineWidth=.6+R()*1.8;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(384-x)*.14+(R()-.5)*22;y+=(128-y)*.14+(R()-.5)*22;g.lineTo(x,y)}g.stroke()}
});
eyeT.anisotropy=4;eyeT.encoding=THREE.sRGBEncoding;
const irisT=canvasTex(128,128,(g)=>{
  const q=g.createRadialGradient(64,64,6,64,64,64);q.addColorStop(0,'#d8c060');q.addColorStop(.45,'#7d8a52');q.addColorStop(.85,'#35442e');q.addColorStop(1,'#0c0f0a');g.fillStyle=q;g.beginPath();g.arc(64,64,64,0,TAU);g.fill();
  for(let i=0;i<150;i++){const a=R()*TAU;g.strokeStyle=R()<.5?'rgba(0,0,0,.35)':'rgba(240,230,160,.3)';g.beginPath();g.moveTo(64+Math.cos(a)*14,64+Math.sin(a)*14);g.lineTo(64+Math.cos(a)*(40+R()*20),64+Math.sin(a)*(40+R()*20));g.stroke()}
});
irisT.encoding=THREE.sRGBEncoding;
const eye=add(head,new THREE.Group(),-.172,.09,.415);
const ball=M(new THREE.SphereGeometry(.086,28,20),std(0xffffff,{map:eyeT,roughness:.12,emissive:0x0c0806}),false);eye.add(ball);
const iris=add(eye,M(new THREE.CircleGeometry(.038,28),new THREE.MeshStandardMaterial({map:irisT,roughness:.08,emissive:0x1a1c0c}),false),0,0,.0868);
const pupil=add(eye,M(new THREE.CircleGeometry(.016,20),new THREE.MeshBasicMaterial({color:0x000000}),false),0,0,.0876);
add(eye,M(new THREE.SphereGeometry(.0075,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),false),.017,.018,.089);
for(const[y,a0]of[[.012,.08],[-.012,1.08]]){const l=M(new THREE.TorusGeometry(.094,.016,8,24,Math.PI*.84),lid);l.rotation.z=Math.PI*a0;add(head,l,-.172,.09+y,.462)}
/* os olhos de máquina: um some atrás do olho humano, o outro vira um ponto no fundo do buraco */
const eyesOld=head.children.filter(o=>o.userData&&o.userData.s);
eyesOld.forEach(e=>{if(e.position.x<0)e.scale.setScalar(.001);else{e.scale.setScalar(.55);e.position.z=.452}});

/* ---- boca: gengivas, dentes humanos tortos, presas de aço, fios de saliva preta ---- */
head.children.filter(o=>o.isGroup&&o.children.length===11).forEach(o=>o.visible=false);
jaw.children.filter(o=>o.isGroup&&o.children.length===9).forEach(o=>o.visible=false);
const toothG=new THREE.CylinderGeometry(.5,.2,1,7,1),tipG=new THREE.SphereGeometry(.2,7,5);
function row(parent,n,w,y,z,dir,curve){
  const g=new THREE.Group();parent.add(g);
  for(let i=0;i<n;i++){const u=i/(n-1)-.5,x=u*w,zz=z-curve*u*u*4,fang=i===2||i===n-3,
      L=(fang?.145:.064+R()*.045),W=w/n*(.72+R()*.3),mm=fang?steel:(R()<.25?rot:enamel),t=new THREE.Group();
    t.position.set(x,y,zz);t.rotation.set((R()-.5)*.3,u*1.1,(R()-.5)*.34);g.add(t);
    if(fang){add(t,M(new THREE.ConeGeometry(W*.5,L,7),mm),0,dir*L*.5,0).rotation.x=dir<0?Math.PI:0}
    else{const b=add(t,M(toothG,mm),0,dir*L*.5,0);b.scale.set(W,L,W*.62);if(dir>0)b.rotation.x=Math.PI;const tip=add(t,M(tipG,mm),0,dir*L,0);tip.scale.set(W,W*.7,W*.62)}
  }
  const pts=[];for(let i=0;i<=10;i++){const u=i/10-.5;pts.push([u*w*1.08,y-dir*.012,z-curve*u*u*4-.018])}
  g.add(KIT.tube(pts,.03,gum,30,9));return g;
}
row(head,13,.5,-.168,.475,-1,.15);row(jaw,12,.44,-.075,.39,1,.13);row(jaw,8,.3,-.07,.3,1,.08);
const throat=add(head,KIT.ball(.16,std(0x020001,{roughness:1}),1.15,.55,.6),0,-.24,.3);
const drool=[[-.17,.47],[-.06,.5],[.1,.49],[.19,.45]].map(([x,z])=>add(head,noShadow(M(new THREE.CylinderGeometry(.0035,.006,1,5),oil)),x,-.2,z));
for(const s of[-1,1])head.add(KIT.tube([[s*.33,-.12,.2],[s*.36,-.26,.24],[s*.24,-.34,.26]],.016,steel,14,7));
/* cicatrizes fundas e focinho rachado */
for(const[a,b,c]of[[[.3,.33,.33],[.22,.2,.425],[.3,.02,.41]],[[.34,.3,.3],[.27,.16,.4],[.36,.0,.37]],[[.13,.0,.55],[.19,-.08,.55],[.17,-.17,.5]]])head.add(KIT.tube([a,b,c],.008,oil,14,5));
for(let i=0;i<16;i++)add(head,sph(.007,oil,6,5),(i%2?1:-1)*(.06+R()*.13),-.06-R()*.08,.52+R()*.015);
/* pescoço: cabos e pistões aparentes */
for(let i=0;i<7;i++){const a=(i-3)*.32,x=Math.sin(a)*.2,z=Math.cos(a)*.17;m.group.add(KIT.tube([[x*.7,2.0,z*.6],[x*1.25,1.86,z*1.2],[x,1.7,z]],i%2?.018:.028,i%2?oil:steel,16,7))}

/* ---- garras longas e curvas, sujas na ponta ---- */
P.arms.forEach(q=>{const h=q.h;h.children.forEach(c=>{const g=c.geometry;if(g&&g.type==='ConeGeometry')c.visible=false});
  for(let i=0;i<4;i++){const x=(i-1.5)*.092;h.add(KIT.tube([[x,-.24,.01],[x*1.15,-.4,.05],[x*1.22,-.5,.15]],.024,horn,12,7));
    const tip=M(new THREE.ConeGeometry(.024,.17,7),steel);add(h,tip,x*1.24,-.54,.21).rotation.x=Math.PI*.68;add(h,sph(.027,gum,7,6),x*1.2,-.48,.12)}
  h.add(KIT.tube([[-q.s*.1,-.06,.03],[-q.s*.23,-.16,.09],[-q.s*.24,-.27,.19]],.024,horn,12,7));
});

/* ---- nada de cor alegre: tudo desbotado, encardido e ressecado ---- */
const sujo={0xd8d2c0:0x5c5038,0xd8d0b4:0x857656,0xc0202a:0x3c0a0c,0x2060c0:0x101a2a,0xc0a020:0x3a2e0c,0x8a0f1c:0x2e0508,0x6a0612:0x24040a,0x9a0c20:0x380508,0xc4a878:0x8a7250},troca=new Map();
m.group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))return;const q=o.material,h=q.color&&q.color.getHex();
  const novo=sujo[h];if(novo===undefined){if(q.map&&q.map!==skin&&q.map!==eyeT&&q.map!==irisT){let c=troca.get(q);if(!c){c=q.clone();c.color.multiplyScalar(.5);troca.set(q,c)}o.material=c}return}
  let c=troca.get(q);if(!c){c=q.clone();c.color.setHex(novo);c.roughness=Math.max(c.roughness,.55);if(!c.map){c.map=skin;c.bumpMap=skin;c.bumpScale=.012;c.color.multiplyScalar(1.9)}troca.set(q,c)}o.material=c});

/* ---- movimento: tiques, olho que procura, mandíbula que desloca ---- */
const base=m.update,jy=jaw.position.y;
m.update=function(t,dt,p){
  p=p||{};base.call(this,t,dt,p);
  const sc_=p.scare?1:0,calm=p.calm||0;
  const k=Math.floor(t*1.7),h=Math.sin(k*91.7)*43758.5,f=h-Math.floor(h),tic=!calm&&f>.72&&(t*1.7-k)<.18?1:0;
  head.rotation.z+=tic*(f-.86)*1.8;head.rotation.y+=tic*Math.sin(t*70)*.09;
  const k2=Math.floor(t*2.3),a=Math.sin(k2*12.9)*3758.5,b=Math.sin(k2*78.2)*1758.3,free=sc_||calm?0:1;
  eye.rotation.y=(a-Math.floor(a)-.5)*.7*free;eye.rotation.x=(b-Math.floor(b)-.5)*.4*free;
  pupil.scale.setScalar(sc_?.42:calm?1.5:.9+Math.sin(t*3)*.12);iris.scale.setScalar(sc_?.9:1);
  if(sc_){jaw.rotation.x=1.0+Math.sin(t*39)*.16;jaw.position.y=jy-.07;jaw.rotation.z=Math.sin(t*23)*.09}
  else{jaw.position.y=jy;jaw.rotation.z=tic*.08}
  drool.forEach((d,i)=>{const open=Math.min(1,Math.max(0,jaw.rotation.x)),len=.03+open*.14+(Math.sin(t*(1.3+i*.37)+i*2)+1)*.025;d.scale.y=len;d.position.y=-.2-len*.5;d.visible=!calm});
  throat.visible=true;
};
m.parts.hat.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.multiplyScalar(.55)}});
m.update(0,0,{});
})();
