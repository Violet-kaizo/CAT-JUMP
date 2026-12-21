/* ---------- Teia: aranha de cabos com lente no lugar do olho ---------- */
function buildTeia(){
  const g=new THREE.Group();
  const shell=mat(0x1f232d,{roughness:.4,metalness:.5});
  const body=sph(.22,shell,18,14);body.scale.set(1,.85,1.1);g.add(body);
  const abd=sph(.3,mat(0xffffff,{map:TEX.stripe,roughness:.5}),18,14);abd.scale.set(1,.9,1.15);abd.position.set(0,.03,-.4);g.add(abd);
  const rim=cyl(.15,.15,.07,MAT.steel,22);rim.rotation.x=Math.PI/2;rim.position.set(0,.02,.2);g.add(rim);
  const lens=cyl(.1,.1,.08,mat(0x05060a,{roughness:.05,metalness:.9}),22);lens.rotation.x=Math.PI/2;lens.position.set(0,.02,.235);g.add(lens);
  const irisM=emi(0x43e0d0,1.8);
  const iris=M(new THREE.TorusGeometry(.075,.01,8,24),irisM,false);iris.position.set(0,.02,.28);g.add(iris);
  const pupil=sph(.028,mat(0x6ff7ea,{roughness:.1,metalness:.5}),10,8);pupil.position.set(0,.02,.272);g.add(pupil);
  const eyeM=emi(0xff3b3b,2);
  [[.12,.14,.16],[-.12,.14,.16],[.07,.2,.14],[-.07,.2,.14]].forEach(e=>g.add(at(sph(.022,eyeM,8,6),e[0],e[1],e[2])));
  g.add(at(cone(.1,.22,mat(0xff6fa5,{roughness:.5}),14),0,.3,.02));
  g.add(at(sph(.03,mat(0xfff6d2),8,6),0,.43,.02));
  const legs=[];
  for(const sx of [-1,1]){
    for(let i=0;i<4;i++){
      const lp=pivot(sx*.17,.02,.14-i*.13);
      lp.rotation.y=(sx>0?0:Math.PI)+(sx>0?-1:1)*(.62-i*.34);
      g.add(lp);
      lp.add(at(cyl(.035,.035,.06,MAT.joint,8),0,0,0));
      limb(lp,[0,0,0],[.28,.3,0],.024,MAT.steel);
      lp.add(at(sph(.033,MAT.joint,8,6),.28,.3,0));
      limb(lp,[.28,.3,0],[.6,-.1,0],.02,mat(0x2c3340,{roughness:.4,metalness:.6}));
      lp.add(at(sph(.026,MAT.joint,8,6),.6,-.1,0));
      limb(lp,[.6,-.1,0],[.72,-.5,0],.014,MAT.steel);
      legs.push({lp,sx,i,base:lp.rotation.y});
    }
  }
  const thread=M(new THREE.CylinderGeometry(.006,.006,1,5),mat(0xdedede,{roughness:.6}),false);
  scene.add(thread);
  const glow=glowSprite(0x43e0d0,.6,.55);glow.position.set(0,.02,.3);g.add(glow);
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  g.visible=false;thread.visible=false;
  return{
    group:g,thread,irisM,eyeM,
    update(t,dt,p){
      const scr=p.scratch||0;
      legs.forEach(l=>{
        const front=l.i===0;
        l.lp.rotation.z=Math.sin(t*2.4+l.i*1.2+(l.sx>0?0:1.7))*.1+(front?scr*(Math.sin(t*16+l.sx)*.35+.4):0);
        l.lp.rotation.y=l.base+Math.sin(t*1.9+l.i)*.05*(l.sx>0?1:-1);
      });
      irisM.emissiveIntensity=1.8*(.75+Math.sin(t*4)*.2)+scr*1.2;
      eyeM.emissiveIntensity=2*(.7+Math.sin(t*17)*.1);
      g.position.y=(p.baseY||0)+Math.sin(t*1.6)*.05;
    }
  };
}

/* ---------- registro dos animatrônicos e posições ---------- */
const JORJAO=buildJorjao(), QUEIJO=buildQueijinho(), TEIA=buildTeia();
scene.add(JORJAO.group);scene.add(QUEIJO.group);scene.add(TEIA.group);
const J_NODES=[
  {p:[-60,.5,-3.7],ry:0,room:'palco'},
  {p:[-58.2,0,1.2],ry:Math.PI/2+.3,room:'salão'},
  {p:[-60.6,0,29.2],ry:-.6,room:'cozinha'},
  {p:[-9.2,0,-1.0],ry:Math.PI/2,room:'corredor'},
  {p:[-6.2,0,-1.0],ry:Math.PI/2,room:'corredor'},
  {p:[-3.95,0,-0.95],ry:Math.PI/2,room:'porta'}
];
const Q_DUCT={x:3.78,y:1.72,z:-.7,ry:-Math.PI/2};
function placeJorjao(n){
  const nd=J_NODES[n];
  JORJAO.group.position.set(nd.p[0],nd.p[1],nd.p[2]);
  JORJAO.group.rotation.y=nd.ry;
}
function placeTeia(i){
  if(i<0){TEIA.group.visible=false;TEIA.thread.visible=false;return}
  const c=CAMS[i];
  TEIA.group.position.set(c.lens[0],c.lens[1],c.lens[2]);
  TEIA.group.lookAt(c.pos[0],c.pos[1],c.pos[2]);
  TEIA.group.visible=true;
  const top=c.lens[1]+.3,len=Math.max(.2,c.ceil-top);
  TEIA.thread.scale.set(1,len,1);
  TEIA.thread.position.set(c.lens[0],top+len/2,c.lens[2]);
  TEIA.thread.visible=true;
}
