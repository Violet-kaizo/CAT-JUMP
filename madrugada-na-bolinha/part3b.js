/* ---------- corredor (junto à porta do escritório) ---------- */
roomBox(-6.6,-1.0,6.8,2.4,3,{noEast:true});
scene.add(at(box(.3,.03,1.3,mat(0x2a2623,{roughness:.9})),-3.1,.015,-1.0));
const hallTube=box(1.4,.05,.22,emi(0xd7f5e0,1.1));hallTube.position.set(-6.4,2.96,-1.0);hallTube.castShadow=false;scene.add(hallTube);
(function(){
  const sign=box(.5,.2,.05,emi(0x35e08a,1.4));sign.position.set(-9.97,2.45,-1.0);sign.castShadow=false;scene.add(sign);
  const gs=glowSprite(0x35e08a,1.4,.5);gs.position.set(-9.8,2.45,-1.0);scene.add(gs);
  const bucket=cyl(.2,.16,.38,mat(0xd8b52a,{roughness:.5}),14);bucket.position.set(-9.2,.19,-1.9);scene.add(bucket);
  const stick=cyl(.015,.015,1.5,MAT.metal,6);stick.position.set(-9.3,.9,-1.95);stick.rotation.z=.2;scene.add(stick);
  for(const s of [-1,1]){const w=box(.3,.62,.02,mat(0xe6c619,{roughness:.5}));w.position.set(-5.0,.31,-.45+s*.0);w.rotation.z=s*.2;w.position.x=-5.0+s*.06;scene.add(w)}
  posterMesh(posterTex(256,160,(g,w,h)=>{
    g.fillStyle='#e9d9a0';g.fillRect(0,0,w,h);g.fillStyle='#a31d1d';g.font='bold 44px sans-serif';g.textAlign='center';
    g.fillText('NÃO',128,60);g.fillText('CORRA',128,112);g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=8;g.strokeRect(0,0,w,h);
  }),.7,.44,-5.4,1.55,-2.19,0);
  posterMesh(crayon((g)=>{
    blobFill(g,'#ffd23f',128,120,50,50);blobFill(g,'#e33',100,110,8,8);blobFill(g,'#e33',156,110,8,8);
    scribble(g,'#222',[[96,140],[128,160],[160,140]],5);scribble(g,'#2a8fd6',[[20,260],[236,260]],8);
  }),.5,.62,-8.0,1.4,0.19,Math.PI);
})();

/* ---------- salão e palco ---------- */
roomBox(-60,0,14,10,3.6);
(function(){
  const stageWood=mat(0x7a2e2a,{roughness:.6});
  scene.add(at(box(10,.5,3,stageWood),-60,.25,-3.5));
  scene.add(at(box(10.1,.06,.1,mat(0xe0b040,{roughness:.4,metalness:.5})),-60,.52,-2.0));
  const back=posterMesh(posterTex(512,160,(g,w,h)=>{
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1a1f4a');gr.addColorStop(1,'#3a2a6a');g.fillStyle=gr;g.fillRect(0,0,w,h);
    const r=mulberry(9);for(let i=0;i<46;i++){g.fillStyle='rgba(255,220,120,'+(.5+r()*.5)+')';g.beginPath();g.arc(r()*w,r()*h,1+r()*3,0,TAU);g.fill()}
    g.fillStyle='#ffd36a';g.font='bold 36px sans-serif';g.textAlign='center';g.fillText('SHOW DAS ESTRELAS',w/2,92);
  }),10,3.1,-60,2.05,-4.88,0);
  const red=mat(0x8f1c28,{roughness:.9});
  scene.add(at(box(1.1,3.3,.3,red),-65.3,1.75,-4.2));
  scene.add(at(box(1.1,3.3,.3,red),-54.7,1.75,-4.2));
  scene.add(at(box(11.4,.5,.3,mat(0x6a1420,{roughness:.9})),-60,3.35,-4.2));
  scene.add(at(box(10,.08,.08,MAT.metal),-60,3.3,-2.6));
  for(let i=0;i<4;i++){const c=cone(.12,.3,MAT.black,10);c.position.set(-63+i*2,3.15,-2.6);c.rotation.x=Math.PI*.9;scene.add(c)}
  const hats=[0xe8493b,0xf7c948,0x3a8fd6,0x4fbf8a];
  [[-64,1.2],[-56,1.2],[-62,3.4],[-58,3.4]].forEach((p,i)=>{
    const t=new THREE.Group();t.position.set(p[0],0,p[1]);scene.add(t);
    t.add(at(cyl(.75,.75,.06,mat(0xf0ead8,{roughness:.6}),22),0,.76,0));
    t.add(at(cyl(.08,.14,.74,MAT.metal,10),0,.37,0));
    t.add(at(cyl(.4,.4,.03,MAT.metal,16),0,.02,0));
    t.add(at(cone(.11,.3,mat(hats[i],{roughness:.5}),12),.22,.94,.1));
    t.add(at(cyl(.06,.05,.1,mat(0xdddddd),10),-.25,.84,-.1));
    for(let k=0;k<3;k++){const a=k*TAU/3+i;t.add(at(box(.42,.06,.42,mat(0x3a2a44,{roughness:.7})),Math.cos(a)*1.05,.45,Math.sin(a)*1.05))}
  });
  const bcol=[0xe8493b,0xf7c948,0x3a8fd6,0x7a5ac8];
  [[-66.2,4.0],[-53.8,4.2]].forEach((p,j)=>{
    for(let i=0;i<4;i++){
      const b=sph(.28,mat(bcol[(i+j)%4],{roughness:.3}),16,12);b.scale.y=1.2;b.position.set(p[0]+(i%2?.3:-.2),2.3+i*.18,p[1]+i*.05);scene.add(b);
      scene.add(at(cyl(.004,.004,2.2,MAT.black,4),p[0]+(i%2?.3:-.2),1.2,p[1]+i*.05));
    }
  });
  posterMesh(posterTex(512,100,(g,w,h)=>{
    g.fillStyle='#e8493b';g.fillRect(0,0,w,h);g.fillStyle='#fff6d2';g.font='bold 44px sans-serif';g.textAlign='center';g.fillText('FELIZ ANIVERSÁRIO',w/2,64);
    g.strokeStyle='#ffd23f';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);
  }),5,.98,-53.02,2.4,0,-Math.PI/2);
})();

/* ---------- cozinha ---------- */
roomBox(-60,30,8,8,3.2);
(function(){
  const steel=mat(0x9aa3a8,{roughness:.35,metalness:.8});
  scene.add(at(box(4,.9,.8,mat(0x5d666b,{roughness:.5,metalness:.5})),-60,.45,26.45));
  scene.add(at(box(4.1,.05,.85,steel),-60,.92,26.45));
  scene.add(at(box(1.4,.9,.8,mat(0x2a2d33,{roughness:.5,metalness:.6})),-62.7,.45,26.45));
  for(let i=0;i<4;i++)scene.add(at(cyl(.12,.12,.03,MAT.black,14),-63.05+(i%2)*.7,.93,26.3+(i>>1)*.3));
  scene.add(at(box(1.6,.5,.9,steel),-62.7,2.3,26.5));
  scene.add(at(box(1.1,2.1,.9,steel),-56.8,1.05,26.55));
  scene.add(at(box(.05,.8,.05,MAT.black),-56.3,1.2,26.05));
  scene.add(at(box(2.6,.9,1.2,mat(0x5d666b,{roughness:.5,metalness:.5})),-60,.45,30.6));
  scene.add(at(box(2.7,.05,1.3,steel),-60,.92,30.6));
  scene.add(at(box(1.0,1.6,1.8,mat(0x3a3d44,{roughness:.5,metalness:.6})),-56.6,.8,31.5));
  const door=plane(.7,.7,emi(0xff7a2a,1.3));door.rotation.y=-Math.PI/2;door.position.set(-56.09,.9,31.5);scene.add(door);
  scene.add(at(box(3,.04,.04,MAT.metal),-60,2.5,27.2));
  for(let i=0;i<5;i++){
    const p=new THREE.Group();p.position.set(-61.2+i*.6,2.2,27.2);scene.add(p);
    p.add(at(cyl(.15,.12,.2,mat(0x6a7278,{roughness:.4,metalness:.8}),14),0,0,0));
    p.add(at(box(.18,.02,.02,MAT.black),.2,.05,0));
    p.add(at(cyl(.01,.01,.3,MAT.metal,5),0,.25,0));
  }
  scene.add(at(cyl(.28,.24,.7,mat(0x7d8a92,{roughness:.4,metalness:.7}),16),-63.2,.35,33.2));
  scene.add(at(box(.9,.9,.9,mat(0xb18b52,{roughness:.9})),-57.4,.45,33.3));
})();

/* ---------- câmeras de segurança ---------- */
const CAMS=[
  {name:'CAM 1 · PALCO',short:'PALCO',pos:[-60,3.1,3.9],look:[-60,1.2,-4.0],ceil:3.6},
  {name:'CAM 2 · SALÃO',short:'SALÃO',pos:[-66.5,3.2,-4.5],look:[-58,.9,2.0],ceil:3.6},
  {name:'CAM 3 · COZINHA',short:'COZINHA',pos:[-56.6,3.0,33.5],look:[-61,.9,28.4],ceil:3.2},
  {name:'CAM 4 · CORREDOR',short:'CORREDOR',pos:[-9.8,2.55,-1.0],look:[-3.4,1.1,-1.0],ceil:3.0}
];
CAMS.forEach(c=>{
  const dx=c.look[0]-c.pos[0],dy=c.look[1]-c.pos[1],dz=c.look[2]-c.pos[2],l=Math.hypot(dx,dy,dz);
  c.dir=[dx/l,dy/l,dz/l];
  c.lens=[c.pos[0]+c.dir[0]*1.25,c.pos[1]-.35,c.pos[2]+c.dir[2]*1.25];
  const body=box(.22,.16,.36,MAT.metal);body.position.set(c.pos[0],c.pos[1]+.05,c.pos[2]);
  body.lookAt(c.look[0],c.look[1],c.look[2]);scene.add(body);
});
function placeMonCam(i,t){
  const c=CAMS[i];
  monCam.position.set(c.pos[0],c.pos[1],c.pos[2]);
  monCam.lookAt(c.look[0]+Math.sin(t*.3)*.5,c.look[1],c.look[2]+Math.cos(t*.3)*.3);
}
