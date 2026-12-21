/* ---------- ferramenta de membros ---------- */
function limb(parent,a,b,r,m){
  const A=new THREE.Vector3(a[0],a[1],a[2]),B=new THREE.Vector3(b[0],b[1],b[2]);
  const d=B.clone().sub(A),len=d.length();
  const c=cyl(r,r*.88,len,m,8);
  c.position.copy(A).addScaledVector(d,.5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
  parent.add(c);return c;
}

/* ---------- Jorjão: jacaré de touca de cozinheiro, segura a porta ---------- */
function buildJorjao(){
  const g=new THREE.Group();
  const skin=MAT.fur,dark=MAT.furDark,belly=MAT.belly;
  const eyeM=emi(0xffd23f,2);
  const legs=[];
  for(const sx of [-1,1]){
    const hip=pivot(sx*.26,.95,0);g.add(hip);
    hip.add(at(cyl(.17,.2,.5,skin,14),0,-.25,0));
    const knee=pivot(0,-.5,0);hip.add(knee);
    knee.add(at(sph(.15,MAT.joint,12,10),0,0,0));
    knee.add(at(cyl(.15,.13,.45,skin,14),0,-.225,0));
    knee.add(at(box(.3,.1,.5,dark),0,-.4,.1));
    for(let i=0;i<3;i++)knee.add(at(cone(.03,.08,MAT.tooth,6),-.09+i*.09,-.4,.36));
    legs.push({hip,knee});
  }
  g.add(at(sph(.4,dark,16,12),0,.95,0)).scale.set(1.05,.7,.8);
  const torso=sph(.55,skin,20,16);torso.position.set(0,1.35,0);torso.scale.set(.95,1.15,.8);g.add(torso);
  const bel=sph(.5,belly,16,12);bel.position.set(0,1.3,.3);bel.scale.set(.78,1.0,.3);g.add(bel);
  g.add(at(box(.62,.8,.03,mat(0xffffff,{map:TEX.check,roughness:.9})),0,1.2,.47));
  g.add(at(cyl(.2,.24,.2,MAT.joint,12),0,2.0,.04));
  const arms=[];
  for(const sx of [-1,1]){
    const sh=pivot(sx*.62,1.75,0);g.add(sh);
    sh.add(at(sph(.17,MAT.joint,12,10),0,0,0));
    sh.add(at(cyl(.12,.1,.55,skin,12),0,-.3,0));
    const el=pivot(0,-.58,0);sh.add(el);
    el.add(at(sph(.12,MAT.joint,10,8),0,0,0));
    el.add(at(cyl(.1,.085,.5,skin,12),0,-.27,0));
    const hand=pivot(0,-.56,0);el.add(hand);
    hand.add(at(box(.22,.16,.14,dark),0,-.04,0));
    for(let i=0;i<3;i++){const c=cone(.034,.22,MAT.tooth,6);c.position.set(-.07+i*.07,-.18,.03);c.rotation.z=Math.PI;hand.add(c)}
    arms.push({sh,el,hand,sx});
  }
  const head=pivot(0,2.22,.08);g.add(head);
  const cran=sph(.3,skin,18,14);cran.scale.set(1,.85,1.1);head.add(cran);
  head.add(at(box(.34,.16,.55,skin),0,-.04,.42));
  const front=sph(.18,skin,14,10);front.scale.set(1,.9,1);head.add(at(front,0,-.04,.72));
  for(const sx of [-1,1])head.add(at(sph(.022,MAT.black,6,6),sx*.07,.03,.88));
  const jaw=pivot(0,-.11,.1);head.add(jaw);
  jaw.add(at(box(.32,.09,.6,dark),0,-.05,.32));
  const jf=sph(.16,dark,12,8);jf.scale.set(1,.55,1);jaw.add(at(jf,0,-.05,.62));
  for(let i=0;i<7;i++){
    for(const sx of [-1,1]){
      const tu=cone(.024,.07,MAT.tooth,5);tu.position.set(sx*.15,-.14,.18+i*.085);tu.rotation.z=Math.PI;head.add(tu);
      const tl=cone(.022,.06,MAT.tooth,5);tl.position.set(sx*.14,.005,.2+i*.08);jaw.add(tl);
    }
  }
  const glows=[];
  for(const sx of [-1,1]){
    head.add(at(sph(.11,skin,12,10),sx*.17,.22,.18));
    head.add(at(sph(.075,eyeM,12,10),sx*.17,.24,.27));
    head.add(at(box(.012,.1,.01),sx*.17,.24,.345));
    const brow=box(.15,.035,.12,dark);brow.position.set(sx*.17,.33,.22);brow.rotation.z=-sx*.4;head.add(brow);
    head.add(at(box(.02,.12,.12,MAT.steel),sx*.3,-.02,.2));
    head.add(at(sph(.012,MAT.black,6,6),sx*.312,.02,.17));
    head.add(at(sph(.012,MAT.black,6,6),sx*.312,-.05,.23));
    const gs=glowSprite(0xffd23f,.6,.8);gs.position.set(sx*.17,.24,.34);head.add(gs);glows.push(gs);
  }
  head.add(at(cyl(.25,.22,.2,MAT.white,18),0,.4,0));
  head.add(at(cyl(.255,.255,.05,mat(0xe8493b,{roughness:.6}),18),0,.32,0));
  const puff=sph(.3,MAT.white,16,12);puff.scale.set(1.05,.62,1.05);head.add(at(puff,0,.64,0));
  const tail=pivot(0,.95,-.3);g.add(tail);
  const segs=[];let parent=tail;
  [[.2,.17],[.17,.14],[.14,.1],[.1,.06],[.06,.03]].forEach((r,i)=>{
    const p=pivot(0,0,i?-.4:0);parent.add(p);
    const s=cyl(r[1],r[0],.4,i%2?skin:dark,12);s.rotation.x=Math.PI/2;s.position.z=-.2;p.add(s);
    const sp=cone(.05,.12,MAT.furDark,5);sp.position.set(0,r[0]+.03,-.2);p.add(sp);
    segs.push(p);parent=p;
  });
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  g.userData={legs,arms,head,jaw,torso,tail:segs,glows,eyeM};
  return{
    group:g,
    update(t,dt,p){
      const walk=p.walk||0,jawO=p.jaw||0,grip=p.grip||0;
      const sw=Math.sin(t*5.2)*.55*walk;
      legs[0].hip.rotation.x=sw;legs[1].hip.rotation.x=-sw;
      legs[0].knee.rotation.x=Math.max(0,-sw)*.9;legs[1].knee.rotation.x=Math.max(0,sw)*.9;
      g.position.y=(p.baseY||0)+Math.abs(Math.sin(t*5.2))*.06*walk;
      torso.scale.y=1.15+Math.sin(t*1.6)*.012;
      head.rotation.y=Math.sin(t*.7)*.18*(1-grip)+Math.sin(t*3)*.01;
      head.rotation.x=.08*grip+Math.sin(t*1.1)*.02;
      jaw.rotation.x=jawO*.75+Math.sin(t*6.5)*.025+(grip>0?.12+Math.sin(t*9)*.04:0);
      for(const a of arms){
        const gripArm=a.sx<0?grip:0;
        a.sh.rotation.x=lerp(Math.sin(t*5.2+(a.sx>0?Math.PI:0))*.5*walk+Math.sin(t*1.3)*.03,-1.42,gripArm)+(p.reach?-.5*p.reach*(a.sx<0?1:.6):0);
        a.sh.rotation.z=lerp(a.sx*.05,0,gripArm);
        a.el.rotation.x=lerp(-.15*walk,-.25,gripArm)+(p.reach?-.4*p.reach:0);
        a.hand.rotation.x=gripArm*.3;
      }
      segs.forEach((s,i)=>{s.rotation.y=Math.sin(t*1.3+i*.7)*.14});
      const fl=.65+Math.sin(t*23)*.05+Math.sin(t*3.7)*.15;
      eyeM.emissiveIntensity=2*fl;
    }
  };
}

/* ---------- Queijinho: rato mecânico de ventilação ---------- */
function buildQueijinho(){
  const g=new THREE.Group();
  const fur=mat(0xb9b3c9,{roughness:.6}),furL=mat(0xd9d4e6,{roughness:.6}),pink=mat(0xf2a0b8,{roughness:.55});
  const eyeM=emi(0xff3b3b,2.2);
  const torso=cyl(.15,.13,.8,fur,14);torso.rotation.x=Math.PI/2;torso.position.set(0,.34,0);g.add(torso);
  const belly=cyl(.152,.132,.5,furL,14);belly.rotation.x=Math.PI/2;belly.position.set(0,.325,.02);belly.scale.set(.82,1,.82);g.add(belly);
  for(let i=0;i<4;i++){const rib=M(new THREE.TorusGeometry(.16,.012,6,18),MAT.steel);rib.position.set(0,.34,-.28+i*.16);g.add(rib)}
  const wire=M(new THREE.TorusGeometry(.13,.009,6,14,Math.PI),mat(0xd83a3a,{roughness:.5}));wire.position.set(0,.46,-.1);wire.rotation.y=Math.PI/2;g.add(wire);
  const armS=[];
  for(const sx of [-1,1]){
    const ap=pivot(sx*.15,.38,.36);g.add(ap);
    ap.add(at(sph(.05,MAT.joint,8,6),0,0,0));
    limb(ap,[0,0,0],[sx*.07,-.1,.24],.04,fur);
    ap.add(at(sph(.04,MAT.joint,8,6),sx*.07,-.1,.24));
    limb(ap,[sx*.07,-.1,.24],[sx*.08,-.34,.46],.034,fur);
    const hand=pivot(sx*.08,-.34,.46);ap.add(hand);
    hand.add(at(box(.09,.03,.1,fur),0,-.01,.03));
    for(let k=-1;k<=1;k++){limb(hand,[k*.035,-.01,.06],[k*.04,-.02,.19],.012,MAT.steel)}
    armS.push({ap,hand,sx});
  }
  for(const sx of [-1,1]){
    const hp=pivot(sx*.14,.3,-.34);g.add(hp);
    hp.add(at(sph(.055,MAT.joint,8,6),0,0,0));
    limb(hp,[0,0,0],[sx*.1,.14,-.24],.048,fur);
    hp.add(at(sph(.04,MAT.joint,8,6),sx*.1,.14,-.24));
    limb(hp,[sx*.1,.14,-.24],[sx*.14,-.28,-.14],.04,fur);
    hp.add(at(box(.1,.03,.2,fur),sx*.14,-.29,-.07));
  }
  limb(g,[0,.4,.38],[0,.58,.56],.05,MAT.joint);
  const head=pivot(0,.66,.62);g.add(head);
  const sk=sph(.21,fur,16,12);sk.scale.set(1,.95,1.1);head.add(sk);
  const snout=cone(.11,.3,fur,12);snout.rotation.x=Math.PI/2;snout.position.set(0,-.04,.3);head.add(snout);
  head.add(at(sph(.035,pink,8,6),0,-.04,.46));
  for(const sx of [-1,1]){
    const ear=cyl(.2,.2,.03,fur,20);ear.rotation.x=Math.PI/2;ear.position.set(sx*.2,.2,-.03);head.add(ear);
    const inner=cyl(.13,.13,.036,pink,16);inner.rotation.x=Math.PI/2;inner.position.set(sx*.2,.2,-.012);head.add(inner);
    head.add(at(sph(.055,eyeM,10,8),sx*.09,.04,.18));
    const brow=box(.11,.022,.03,MAT.black);brow.position.set(sx*.09,.11,.2);brow.rotation.z=-sx*.45;head.add(brow);
    head.add(at(box(.03,.06,.015,MAT.tooth),sx*.018,-.12,.31));
    for(let k=0;k<3;k++){const w=cyl(.004,.003,.34,MAT.black,4);w.rotation.z=Math.PI/2+sx*(k-1)*.18;w.position.set(sx*.2,-.07+k*.03,.32);head.add(w)}
  }
  const glows=[];
  for(const sx of [-1,1]){const gs=glowSprite(0xff3b3b,.45,.9);gs.position.set(sx*.09,.04,.24);head.add(gs);glows.push(gs)}
  const hat=pivot(.05,.2,0);hat.rotation.z=-.3;head.add(hat);
  hat.add(at(cone(.15,.3,mat(0xf2c744,{roughness:.5}),14),0,.15,0));
  [[0,.08,.11],[.056,.17,.032],[-.1,.05,-.075]].forEach(h=>hat.add(at(sph(.03,MAT.black,6,6),h[0],h[1],h[2])));
  const tailB=[];
  for(let i=0;i<9;i++){const s=sph(.032-i*.0018,mat(0xd9d4e6,{roughness:.5}),8,6);s.position.set(0,.3,-.42-i*.09);g.add(s);tailB.push(s)}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  return{
    group:g,head,glows,eyeM,
    update(t,dt,p){
      head.rotation.y=(p.scan||0)+Math.sin(t*5)*.015;
      head.rotation.x=(p.tilt||0)+Math.sin(t*2.3)*.03;
      for(const a of armS){a.ap.rotation.x=Math.sin(t*2+(a.sx>0?1:0))*.05+(p.claw?Math.sin(t*14+a.sx)*.18:0)}
      tailB.forEach((s,i)=>{s.position.y=.3+Math.sin(t*3+i*.6)*.06*(i+1)*.35;s.position.x=Math.sin(t*2.2+i*.5)*.03*(i+1)*.3});
      eyeM.emissiveIntensity=2.2*(.7+Math.sin(t*19)*.08+Math.sin(t*3.1)*.2);
    }
  };
}
