/* ---------- luzes ---------- */
const ambLight=new THREE.AmbientLight(0x1b2240,.3);scene.add(ambLight);
const officeLamp=new THREE.PointLight(0xff3a28,.28,9,1.6);officeLamp.position.set(0,2.7,0);scene.add(officeLamp);
const deskLight=new THREE.PointLight(0xffa860,0,2.6,1.4);deskLight.position.set(0,.55,-.1);scene.add(deskLight);
const jumpLight=new THREE.PointLight(0xfff0d8,0,7,1.2);scene.add(jumpLight);
const flashSpot=new THREE.SpotLight(0xfff1cf,0,16,.34,.55,1.3);
flashSpot.castShadow=true;flashSpot.shadow.mapSize.set(LOW?512:1024,LOW?512:1024);flashSpot.shadow.camera.near=.25;flashSpot.shadow.camera.far=16;flashSpot.shadow.bias=-.0006;
scene.add(flashSpot);scene.add(flashSpot.target);
const hallLight=new THREE.PointLight(0xc9e6cf,1.25,10,1.4);hallLight.position.set(-6.4,2.55,-1.0);scene.add(hallLight);
const salaoLight=new THREE.PointLight(0xffe0b0,1.5,18,1.3);salaoLight.position.set(-60,3.2,1.5);scene.add(salaoLight);
const palcoLight=new THREE.PointLight(0xff5599,1,10,1.3);palcoLight.position.set(-60,2.8,-3);scene.add(palcoLight);
const cozLight=new THREE.PointLight(0xdff4e8,1.3,13,1.3);cozLight.position.set(-60,2.8,30);scene.add(cozLight);

/* ---------- construção de salas ---------- */
function wallMat(len,h,y0){
  const t=TEX.wall.clone();t.needsUpdate=true;
  t.repeat.set(len/3,(h||3)/3);t.offset.set(0,(y0||0)/3);
  return mat(0xffffff,{map:t,roughness:.92});
}
function wallPiece(x,y,z,w,h,d,len,y0){
  const b=box(w,h,d,wallMat(len,h,y0));b.position.set(x,y,z);b.castShadow=false;scene.add(b);return b;
}
function roomBox(cx,cz,w,d,h,o){
  o=o||{};
  const fl=plane(w,d,mat(0xffffff,{map:floorTexFor(w,d),roughness:.62}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,0,cz);scene.add(fl);
  const ce=plane(w,d,mat(o.ceil||0x2b2823,{roughness:.95}));ce.rotation.x=Math.PI/2;ce.position.set(cx,h,cz);scene.add(ce);
  const t=.2;
  wallPiece(cx,h/2,cz-d/2-t/2,w+t*2,h,t,w,0);
  wallPiece(cx,h/2,cz+d/2+t/2,w+t*2,h,t,w,0);
  if(!o.noWest)wallPiece(cx-w/2-t/2,h/2,cz,t,h,d,d,0);
  if(!o.noEast)wallPiece(cx+w/2+t/2,h/2,cz,t,h,d,d,0);
}
function posterMesh(tex,w,h,x,y,z,ry){
  const p=plane(w,h,mat(0xffffff,{map:tex,roughness:.85}));p.position.set(x,y,z);p.rotation.y=ry||0;scene.add(p);return p;
}
function crayon(draw){
  return posterTex(256,320,(g,w,h)=>{
    g.fillStyle='#f4efe2';g.fillRect(0,0,w,h);draw(g,w,h);
    g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=6;g.strokeRect(0,0,w,h);
  });
}
function scribble(g,col,pts,wd){
  g.strokeStyle=col;g.lineWidth=wd||7;g.lineCap='round';g.lineJoin='round';g.beginPath();
  pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
}
function blobFill(g,col,x,y,rx,ry){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}

/* ---------- escritório: casca, porta e ventilação ---------- */
roomBox(0,0,6,5,3,{noEast:true,noWest:true});
// parede leste com a abertura da ventilação (z de -1.15 a -0.25, y de 1.7 a 2.45)
wallPiece(3.1,1.5,-1.875,.2,3,1.45,1.45,0);
wallPiece(3.1,1.5,1.175,.2,3,2.85,2.85,0);
wallPiece(3.1,.85,-.7,.2,1.7,.9,.9,0);
wallPiece(3.1,2.725,-.7,.2,.55,.9,.9,2.45);
// parede oeste com a porta (z de -1.55 a -0.45, altura 2.2)
wallPiece(-3.1,1.5,-2.075,.2,3,1.05,1.05,0);
wallPiece(-3.1,1.5,1.075,.2,3,3.05,3.05,0);
wallPiece(-3.1,2.6,-1.0,.2,.8,1.1,1.1,2.2);

const doorWood=mat(0x8a6a4a,{map:TEX.wood,roughness:.7});
const doorPivot=pivot(-3.04,0,-1.55);scene.add(doorPivot);
[[.06,1.2,1.1,0,.6,.55],[.06,.35,1.1,0,2.025,.55],[.06,.65,.14,0,1.525,.07],[.06,.65,.14,0,1.525,1.03]].forEach(a=>{
  doorPivot.add(at(box(a[0],a[1],a[2],doorWood),a[3],a[4],a[5]));
});
(function(){
  const glass=plane(.82,.65,new THREE.MeshStandardMaterial({color:0x9fd4ff,transparent:true,opacity:.2,roughness:.08,metalness:.1,side:THREE.DoubleSide}));
  glass.rotation.y=Math.PI/2;glass.position.set(0,1.525,.55);doorPivot.add(glass);
  doorPivot.add(at(sph(.045,MAT.steel,10,8),.07,1.0,1.0));
  doorPivot.add(at(sph(.045,MAT.steel,10,8),-.07,1.0,1.0));
  doorPivot.add(at(box(.07,.3,1.0,MAT.metal),0,.15,.55));
  const fr=mat(0x2a1c12,{roughness:.8});
  scene.add(at(box(.26,2.24,.08,fr),-3.08,1.12,-1.59));
  scene.add(at(box(.26,2.24,.08,fr),-3.08,1.12,-.41));
  scene.add(at(box(.26,.08,1.2,fr),-3.08,2.24,-1.0));
})();

// duto de ventilação por trás da parede leste
const ductM=mat(0x2a2d34,{roughness:.55,metalness:.6,side:THREE.DoubleSide});
(function(){
  const L=2.2,cx=3.2+L/2;
  scene.add(at(box(L,.04,.96,ductM),cx,2.47,-.7));
  scene.add(at(box(L,.04,.96,ductM),cx,1.68,-.7));
  scene.add(at(box(L,.8,.04,ductM),cx,2.075,-1.17));
  scene.add(at(box(L,.8,.04,ductM),cx,2.075,-.23));
  scene.add(at(box(.04,.8,.96,MAT.black),5.4,2.075,-.7));
  const tr=MAT.metal;
  scene.add(at(box(.08,.06,1.0,tr),2.97,2.48,-.7));
  scene.add(at(box(.08,.06,1.0,tr),2.97,1.67,-.7));
  scene.add(at(box(.08,.84,.06,tr),2.97,2.075,-1.2));
  scene.add(at(box(.08,.84,.06,tr),2.97,2.075,-.2));
})();
const ventGrate=pivot(2.985,2.45,-.7);scene.add(ventGrate);
(function(){
  const gm=mat(0x8a8f99,{roughness:.4,metalness:.8});
  ventGrate.add(at(box(.03,.05,.94,gm),0,-.025,0));
  ventGrate.add(at(box(.03,.05,.94,gm),0,-.725,0));
  ventGrate.add(at(box(.03,.75,.05,gm),0,-.375,-.45));
  ventGrate.add(at(box(.03,.75,.05,gm),0,-.375,.45));
  for(let i=1;i<=6;i++){const s=box(.02,.04,.86,gm);s.position.set(0,-.1*i,0);s.rotation.z=.5;ventGrate.add(s)}
})();
const VENT_POINT={x:3.1,y:2.08,z:-.7};

/* ---------- escritório: mesa e objetos ---------- */
(function(){
  const rug=plane(3.2,2.4,mat(0x3a1c22,{roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.01,.1);scene.add(rug);
  scene.add(at(box(2.6,.07,1.0,MAT.wood),0,.78,-.4));
  scene.add(at(box(.06,.75,1.0,MAT.wood),-1.27,.375,-.4));
  scene.add(at(box(.06,.75,1.0,MAT.wood),1.27,.375,-.4));
  scene.add(at(box(2.5,.6,.04,MAT.wood),0,.45,-.88));
  scene.add(at(box(2.5,.04,.96,MAT.dark),0,.2,-.4));
  const cab=box(.5,.5,.8,mat(0x3a2a1c,{roughness:.8}));cab.position.set(.95,.5,-.4);scene.add(cab);
})();
const monitorMat=new THREE.MeshStandardMaterial({
  color:0x061008,roughness:.3,
  map:canvasTex(128,96,(g,w,h)=>{
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#123424');gr.addColorStop(1,'#07140f');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.fillStyle='rgba(120,255,190,.85)';g.font='bold 12px monospace';g.fillText('CAM 1  PALCO',8,18);g.fillText('REC',8,h-10);
    for(let y=0;y<h;y+=3){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,y,w,1)}
  }),
  emissive:0x2a7a56,emissiveIntensity:.5
});
monitorMat.emissiveMap=monitorMat.map;
const crt=new THREE.Group();crt.position.set(-.35,.815,-.55);crt.rotation.y=.12;scene.add(crt);
(function(){
  const plastic=mat(0x9d9a8c,{roughness:.55});
  crt.add(at(cyl(.12,.15,.05,MAT.metal,20),0,.025,0));
  crt.add(at(box(.62,.48,.46,plastic),0,.31,-.05));
  crt.add(at(box(.66,.52,.04,plastic),0,.31,.2));
  crt.add(at(plane(.52,.38,monitorMat),0,.32,.222));
  crt.add(at(box(.12,.03,.01,mat(0x2c2c2c)),.24,.07,.225));
})();
const kbTex=canvasTex(128,48,(g,w,h)=>{
  g.fillStyle='#bdb8a8';g.fillRect(0,0,w,h);g.fillStyle='#8c8878';
  for(let y=0;y<4;y++)for(let x=0;x<14;x++)g.fillRect(4+x*8.6,5+y*10,7,8);
});
scene.add(at(box(.46,.03,.16,mat(0xffffff,{map:kbTex,roughness:.7})),-.3,.83,-.2));
const fanHead=pivot(.78,1.2,-.55);scene.add(fanHead);
const fanBlades=new THREE.Group();fanHead.add(fanBlades);
(function(){
  scene.add(at(cyl(.1,.12,.03,MAT.metal,16),.78,.83,-.55));
  scene.add(at(cyl(.018,.018,.34,MAT.metal,8),.78,1.0,-.55));
  const ring=M(new THREE.TorusGeometry(.14,.01,6,24),MAT.metal);ring.position.z=.02;fanHead.add(ring);
  for(let i=0;i<4;i++){const b=box(.13,.035,.006,mat(0x8fb6d0,{roughness:.4}));b.position.set(.07,0,0);const p=pivot(0,0,0);p.rotation.z=i*Math.PI/2;p.add(b);fanBlades.add(p)}
  fanBlades.add(sph(.03,MAT.metal,8,6));
})();
(function(){
  const phone=mat(0x1b1b20,{roughness:.5});
  scene.add(at(box(.2,.05,.14,phone),.12,.835,-.25));
  const h=box(.22,.035,.05,phone);h.position.set(.12,.875,-.25);scene.add(h);
  const pizzaTex=canvasTex(128,128,(g,w,h)=>{
    g.fillStyle='#c9b48a';g.fillRect(0,0,w,h);g.fillStyle='#b8282a';g.font='bold 15px sans-serif';g.textAlign='center';
    g.fillText('PIZZARIA',64,56);g.fillText('BOLINHA',64,76);blobFill(g,'#b8282a',64,100,10,10);
  });
  const pb=box(.34,.05,.34,mat(0xffffff,{map:pizzaTex,roughness:.8}));pb.position.set(.92,.845,-.22);pb.rotation.y=.35;scene.add(pb);
  scene.add(at(cyl(.045,.035,.11,mat(0xd8d2c0,{roughness:.4}),14),-.88,.87,-.32));
  const note=box(.14,.004,.18,mat(0xf2ecb0));note.position.set(-.7,.82,-.12);note.rotation.y=-.3;scene.add(note);
})();

/* ---------- escritório: paredes decoradas, relógio, lanterna ---------- */
(function(){
  const logo=posterTex(384,264,(g,w,h)=>{
    g.fillStyle='#8f1f24';g.fillRect(0,0,w,h);
    blobFill(g,'#e8a23a',110,132,78,78);blobFill(g,'#d94a2b',110,132,66,66);blobFill(g,'#f4d36a',110,132,56,56);
    [[84,110],[130,100],[110,150],[78,156],[142,142]].forEach(p=>blobFill(g,'#a8232a',p[0],p[1],11,11));
    g.fillStyle='#1a1a1a';g.beginPath();g.arc(96,128,5,0,TAU);g.arc(126,128,5,0,TAU);g.fill();
    g.strokeStyle='#1a1a1a';g.lineWidth=4;g.beginPath();g.arc(110,138,16,.2,Math.PI-.2);g.stroke();
    g.fillStyle='#fbe9b8';g.textAlign='left';g.font='bold 40px sans-serif';g.fillText('PIZZARIA',208,108);g.fillText('BOLINHA',208,152);
    g.font='16px sans-serif';g.fillText('Aqui todo dia é festa!',208,184);
    g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=10;g.strokeRect(0,0,w,h);
  });
  posterMesh(logo,1.5,1.03,0,1.72,-2.49,0);
  posterMesh(crayon((g)=>{
    blobFill(g,'#3fae4a',128,170,86,68);
    scribble(g,'#222',[[60,150],[100,140],[130,150],[160,140],[200,150]],5);
    g.fillStyle='#fff';[70,100,130,160,190].forEach(x=>{g.beginPath();g.moveTo(x,170);g.lineTo(x+8,196);g.lineTo(x+16,170);g.fill()});
    blobFill(g,'#ffd23f',100,130,12,12);blobFill(g,'#ffd23f',156,130,12,12);
    scribble(g,'#d33',[[40,260],[216,260]],6);g.fillStyle='#333';g.font='22px sans-serif';g.fillText('JORJÃO',78,300);
  }),.6,.75,-2.15,1.68,-2.49,0);
  posterMesh(crayon((g)=>{
    blobFill(g,'#b9b3c9',128,170,62,60);blobFill(g,'#b9b3c9',80,100,38,38);blobFill(g,'#b9b3c9',176,100,38,38);
    blobFill(g,'#f2a0b8',80,100,22,22);blobFill(g,'#f2a0b8',176,100,22,22);
    blobFill(g,'#e33',108,160,8,8);blobFill(g,'#e33',148,160,8,8);
    scribble(g,'#222',[[108,196],[128,208],[148,196]],5);
    g.fillStyle='#333';g.font='22px sans-serif';g.fillText('QUEIJINHO',52,300);
  }),.6,.75,-1.45,1.68,-2.49,0);
  posterMesh(crayon((g)=>{
    blobFill(g,'#2a2a30',128,150,40,40);blobFill(g,'#2a2a30',128,204,50,44);
    for(let i=0;i<4;i++){const y=130+i*16;scribble(g,'#2a2a30',[[96,y],[50,y-26],[24,y+12]],5);scribble(g,'#2a2a30',[[160,y],[206,y-26],[232,y+12]],5)}
    blobFill(g,'#43e0d0',128,150,18,18);blobFill(g,'#111',128,150,9,9);
    g.fillStyle='#333';g.font='22px sans-serif';g.fillText('TEIA',92,300);
  }),.6,.75,1.95,1.48,-2.49,0);
  const note=posterTex(192,256,(g,w,h)=>{
    g.fillStyle='#f6f2cf';g.fillRect(0,0,w,h);g.fillStyle='#222';g.font='bold 18px sans-serif';g.fillText('REGRAS DO TURNO',14,30);
    g.font='14px sans-serif';['Porta fechada, porta salva.','Se a ventilação bater,','esconda-se na mesa.','Câmera quebrada? Reinicie.','Não grite com o Jorjão.'].forEach((t,i)=>g.fillText(t,14,66+i*28));
  });
  posterMesh(note,.46,.6,.95,1.3,-2.49,0);
})();
const clockFace=new THREE.Group();clockFace.position.set(1.55,2.3,-2.47);scene.add(clockFace);
const clockMin=pivot(0,0,.012),clockHr=pivot(0,0,.012);
(function(){
  clockFace.add(M(new THREE.CylinderGeometry(.24,.24,.04,28),mat(0x2a1c12)));
  clockFace.children[0].rotation.x=Math.PI/2;
  const f=M(new THREE.CircleGeometry(.21,28),mat(0xf2eddc,{roughness:.6}));f.position.z=.022;clockFace.add(f);
  for(let i=0;i<12;i++){const t=box(.012,.03,.004,MAT.black);const a=i*TAU/12;t.position.set(Math.sin(a)*.17,Math.cos(a)*.17,.025);t.rotation.z=-a;clockFace.add(t)}
  const mh=box(.012,.16,.004,MAT.black);mh.position.y=.08;clockMin.add(mh);
  const hh=box(.018,.11,.004,MAT.black);hh.position.y=.055;clockHr.add(hh);
  clockFace.add(clockMin);clockFace.add(clockHr);
})();
scene.add(at(box(1.4,.06,.24,mat(0x555960,{roughness:.6})),0,2.96,-.4));
const flashModel=new THREE.Group();camera.add(flashModel);scene.add(camera);
const flashLens=M(new THREE.CylinderGeometry(.052,.04,.03,16),new THREE.MeshStandardMaterial({color:0x222222,emissive:0xfff1cf,emissiveIntensity:0,roughness:.2}),false);
(function(){
  const b=M(new THREE.CylinderGeometry(.036,.03,.2,14),MAT.steel,false);b.rotation.x=Math.PI/2;b.position.z=0;flashModel.add(b);
  const head=M(new THREE.CylinderGeometry(.056,.04,.07,16),MAT.steel,false);head.rotation.x=Math.PI/2;head.position.z=-.12;flashModel.add(head);
  flashLens.rotation.x=Math.PI/2;flashLens.position.z=-.158;flashModel.add(flashLens);
  flashModel.position.set(.26,-.2,-.42);flashModel.rotation.set(.08,.18,0);
})();
