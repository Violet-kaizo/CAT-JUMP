/* ---------- Queijinho: rato mecânico de ventilação ---------- */
function buildQueijinho(){
  const g=new THREE.Group();
  const B=pivot(0,0,0);g.add(B);                       /* tudo dentro de B: B treme no susto */
  const fur=mat(0xffffff,{map:TEX.mouse,roughness:.85}),furL=mat(0xe2deef,{map:TEX.mouse,roughness:.85}),furD=mat(0x8a8499,{map:TEX.mouse,roughness:.9});
  const pink=mat(0xf2a0b8,{roughness:.55}),steel=MAT.steel,joint=MAT.joint,tooth=mat(0xf4efdc,{roughness:.35});
  const rust=mat(0xffffff,{map:TEX.rust,roughness:.45,metalness:.75});
  const redW=mat(0xd83a3a,{roughness:.5}),blueW=mat(0x3a6fc2,{roughness:.5});
  const eyeM=emi(0xff3b3b,2.2),ledG=emi(0x40ff70,1.6),ledR=emi(0xff3030,1.6);
  const lidM=mat(0x8a8499,{map:TEX.mouse,roughness:.9,side:THREE.DoubleSide});
  const checkM=mat(0xffffff,{map:TEX.check,roughness:.9});

  /* tronco */
  const torso=cyl(.15,.13,.8,fur,16);torso.rotation.x=Math.PI/2;torso.position.set(0,.34,0);B.add(torso);
  const belly=cyl(.152,.132,.5,furL,16);belly.rotation.x=Math.PI/2;belly.position.set(0,.325,.02);belly.scale.set(.82,1,.82);B.add(belly);
  for(let i=0;i<4;i++){const rib=M(new THREE.TorusGeometry(.16,.012,6,18),steel);rib.position.set(0,.34,-.28+i*.16);B.add(NS(rib))}
  /* costas abertas: coluna, fios e bateria */
  B.add(at(box(.14,.025,.42,MAT.black),0,.476,-.04));
  for(let i=0;i<7;i++)B.add(at(NS(faceRot(cyl(.035,.035,.022,steel,8),'z')),0,.492,-.22+i*.065));
  B.add(at(NS(box(.016,.016,.44,steel)),0,.482,-.04));
  cable(B,[[.05,.48,.16],[.07,.5,.02],[.05,.48,-.18]],.01,redW);
  cable(B,[[-.05,.48,.16],[-.07,.5,.0],[-.05,.48,-.2]],.01,blueW);
  B.add(at(box(.1,.055,.12,mat(0x2a2f38,{roughness:.5,metalness:.5})),0,.52,-.27));
  const batt=NS(sph(.014,ledG,6,5));B.add(at(batt,0,.552,-.25));
  B.add(at(NS(sph(.012,ledR,6,5)),.03,.552,-.3));
  const wire=M(new THREE.TorusGeometry(.13,.009,6,14,Math.PI),redW);wire.position.set(0,.46,.2);wire.rotation.y=Math.PI/2;B.add(NS(wire));
  /* lenço xadrez no pescoço */
  const collar=M(new THREE.TorusGeometry(.075,.04,8,16),checkM,false);collar.position.set(0,.5,.47);collar.rotation.x=Math.PI/2-.8;B.add(collar);
  const knot=cone(.07,.15,checkM,8);knot.rotation.x=2.4;B.add(at(knot,0,.44,.58));

  /* braços com garras */
  const armS=[];
  for(const sx of [-1,1]){
    const ap=pivot(sx*.15,.38,.36);B.add(ap);
    ap.add(sph(.055,joint,10,8));
    bolt(ap,sx*.05,0,0,.012,'x');
    limb(ap,[0,0,0],[sx*.07,-.1,.24],.04,fur,9);
    ap.add(at(NS(sph(.045,joint,8,6)),sx*.07,-.1,.24));
    piston(ap,[sx*.03,.0,.03],[sx*.09,-.1,.22],.012);
    limb(ap,[sx*.07,-.1,.24],[sx*.08,-.34,.46],.034,fur,9);
    ap.add(at(box(.02,.1,.04,rust),sx*.11,-.2,.34));
    const hand=pivot(sx*.08,-.34,.46);ap.add(hand);
    hand.add(at(box(.09,.03,.1,furD),0,-.01,.03));
    const fing=[];
    for(let k=-1;k<=1;k++){
      const f=pivot(k*.035,-.01,.06);hand.add(f);
      NS(limb(f,[0,0,0],[k*.005,-.012,.08],.011,steel,6));
      const f2=pivot(k*.005,-.012,.08);f.add(f2);
      NS(limb(f2,[0,0,0],[k*.006,-.012,.075],.009,steel,6));
      const cl=cone(.011,.05,mat(0xd83a3a,{roughness:.4,metalness:.6}),5);cl.rotation.x=Math.PI/2+.4;f2.add(NS(at(cl,k*.006,-.02,.1)));
      fing.push(f,f2);
    }
    armS.push({ap,hand,sx,fing});
  }
  /* pernas traseiras com mola no tornozelo */
  const legsQ=[];
  for(const sx of [-1,1]){
    const hp=pivot(sx*.14,.3,-.34);B.add(hp);legsQ.push({hp,sx});
    hp.add(sph(.055,joint,8,6));
    limb(hp,[0,0,0],[sx*.1,.14,-.24],.048,fur,9);
    hp.add(at(NS(sph(.04,joint,8,6)),sx*.1,.14,-.24));
    piston(hp,[sx*.02,.04,-.04],[sx*.1,.1,-.2],.014);
    limb(hp,[sx*.1,.14,-.24],[sx*.14,-.28,-.14],.04,fur,9);
    for(let k=0;k<5;k++)ring(hp,.035,.008,steel,sx*.136,-.1-k*.025,-.17+k*.008,'y');
    hp.add(at(box(.1,.03,.2,furD),sx*.14,-.29,-.07));
    for(let k=-1;k<=1;k++){const tc=cone(.012,.05,steel,5);tc.rotation.x=Math.PI/2;hp.add(at(NS(tc),sx*.14+k*.03,-.29,.07))}
  }
  limb(B,[0,.4,.38],[0,.58,.56],.05,joint,8);
  ring(B,.055,.012,steel,0,.47,.47,'y');

  /* cabeça */
  const head=pivot(0,.66,.62);B.add(head);
  const sk=sph(.21,fur,18,14);sk.scale.set(1,.95,1.1);head.add(sk);
  const snout=cone(.11,.3,fur,12);snout.rotation.x=Math.PI/2;snout.position.set(0,-.04,.3);head.add(snout);
  head.add(at(sph(.04,pink,8,6),0,-.04,.46));
  head.add(at(NS(box(.1,.012,.012,MAT.black)),0,.12,.14));    /* costura da testa */
  for(let k=-2;k<=2;k++)head.add(at(NS(box(.008,.04,.008,MAT.black)),k*.02,.12,.14));
  /* mandíbula articulada */
  const jaw=pivot(0,-.1,.12);head.add(jaw);
  const lj=sph(.1,furD,10,8);lj.scale.set(1,.45,1.3);jaw.add(at(lj,0,-.03,.15));
  jaw.add(at(NS(box(.05,.012,.14,mat(0x5a1a20,{roughness:.7}))),0,.0,.15));
  for(const sx of [-1,1])jaw.add(at(NS(cone(.008,.03,tooth,4)),sx*.025,.012,.24));
  head.add(at(NS(box(.1,.012,.18,mat(0x5a1a20,{roughness:.7}))),0,-.092,.25));
  for(const sx of [-1,1])head.add(at(box(.028,.07,.016,tooth),sx*.016,-.13,.3));
  const lids=[],glows=[],eyes=[];
  for(const sx of [-1,1]){
    const eR=sx<0?.065:.055;
    head.add(at(NS(sph(eR+.02,MAT.black,10,8)),sx*.09,.04,.17));
    const ep=pivot(sx*.09,.045,.185);head.add(ep);
    ep.add(sph(eR,eyeM,10,8));ep.add(at(NS(sph(.018,MAT.black,6,6)),0,0,.055));
    if(sx<0)ep.add(at(NS(box(.004,.07,.004,tooth)),0,0,.062));
    eyes.push(ep);
    ring(head,eR+.005,.012,joint,sx*.09,.045,.18);
    const lp=pivot(sx*.09,.045,.185);head.add(lp);
    lp.add(NS(M(new THREE.SphereGeometry(eR+.012,12,8,0,TAU,0,Math.PI/2),lidM,false)));
    lp.rotation.z=-sx*.4;lids.push(lp);
    const gs=glowSprite(0xff3b3b,.45,.9);gs.position.set(0,0,.055);ep.add(gs);glows.push(gs);
    for(let k=0;k<3;k++){const w=cyl(.004,.003,.36,steel,4);w.rotation.z=Math.PI/2+sx*(k-1)*.18;w.position.set(sx*.2,-.07+k*.03,.32);head.add(NS(w))}
  }
  /* orelhas: esquerda emendada, direita com aro de metal */
  const ears=[];
  for(const sx of [-1,1]){
    const ep=pivot(sx*.17,.15,-.03);head.add(ep);
    const ear=cyl(.2,.2,.03,fur,22);ear.rotation.x=Math.PI/2;ear.position.set(sx*.03,.05,0);ep.add(ear);
    const inner=cyl(.13,.13,.036,pink,18);inner.rotation.x=Math.PI/2;inner.position.set(sx*.03,.05,.014);ep.add(inner);
    if(sx<0){ring(ep,.2,.012,steel,-.03*-1,.05,.02,'z');for(let k=0;k<3;k++)ep.add(at(NS(box(.01,.09,.01,steel)),sx*.03+(k-1)*.07,.05,.02))}
    else{for(let k=0;k<4;k++)ep.add(at(NS(box(.04,.008,.008,MAT.black)),.07+k*.02,.12+k*.01,.02));ep.add(at(NS(box(.004,.12,.012,MAT.black)),.1,.1,.02))}
    ears.push({ep,sx});
  }
  /* chapéu de queijo */
  const hat=pivot(.05,.2,0);hat.rotation.z=-.3;head.add(hat);
  hat.add(at(cone(.15,.3,mat(0xffffff,{map:TEX.cheese,roughness:.5}),16),0,.15,0));
  ring(hat,.145,.012,MAT.black,0,.01,0,'y');
  [[0,.08,.11],[.056,.17,.032],[-.1,.05,-.075]].forEach(h=>hat.add(at(NS(sph(.03,MAT.black,6,6)),h[0],h[1],h[2])));
  hat.add(at(NS(sph(.03,redW,6,6)),0,.31,0));

  /* cauda: contas com ponta de metal */
  const tailB=[];
  for(let i=0;i<9;i++){const s=sph(.032-i*.0018,mat(0xd9d4e6,{roughness:.5}),8,6);s.position.set(0,.3,-.42-i*.09);B.add(NS(s));tailB.push(s)}
  const tip=cone(.016,.07,steel,5);tip.rotation.x=-Math.PI/2;B.add(at(NS(tip),0,.3,-1.27));
  finishModel(g);
  const gaze=makeGaze(),st={crouch:0,reach:0,hiss:0,leap:0,walk:0,ph:0,hy:0,hx:0,lean:0};
  return{
    group:g,head,glows,eyeM,
    update(t,dt,p){
      const fl=p.flinch||0,sc=p.scare||0;
      st.crouch=dmp(st.crouch,dv(p.crouch,0),8,dt);
      st.reach=dmp(st.reach,Math.max(dv(p.reach,0),p.claw?.3:0),10,dt);
      st.hiss=dmp(st.hiss,Math.max(p.hiss||0,sc?1:0),12,dt);
      st.leap=dmp(st.leap,dv(p.leap,0),16,dt);
      st.walk=dmp(st.walk,dv(p.walk,0),6,dt);
      const w=st.walk;st.ph+=dt*(4.5+w*7)*w;const ph=st.ph;
      /* corpo: ondula ao engatinhar, encolhe ao espiar, arqueia ao chiar, estica no salto */
      B.position.y=Math.abs(Math.sin(ph))*.04*w-st.crouch*.1+st.hiss*.03+Math.abs(Math.sin(t*37))*.02*fl;
      B.position.x=Math.sin(t*61)*.012*fl;
      B.rotation.x=st.crouch*.2-st.hiss*.32-st.leap*.5+Math.sin(ph*2)*.03*w;
      B.rotation.y=Math.sin(ph)*.08*w+Math.sin(t*1.3)*.02;
      B.rotation.z=Math.sin(t*53)*.05*fl+Math.sin(ph)*.05*w;
      /* olhos lideram a cabeça; micro-sacadas e trava no jogador */
      const scan=dv(p.scan,0);
      st.hy=dmp(st.hy,scan,7,dt);st.hx=dmp(st.hx,dv(p.tilt,0)-st.hiss*.3-fl*.6+st.crouch*.1,9,dt);
      head.rotation.y=st.hy+Math.sin(t*5)*.015+Math.sin(t*40)*.07*fl+Math.sin(ph*2)*.07*w+(sc?Math.sin(t*33)*.08:0);
      head.rotation.x=st.hx+Math.sin(t*2.3)*.03+Math.abs(Math.sin(ph))*.12*w;
      head.rotation.z=Math.sin(t*1.1)*.04+Math.sin(ph)*.06*w;
      const ge=gaze.step(t,dt,dv(p.lock,0),fl),lead=clamp((scan-st.hy)*1.2,-.5,.5);
      eyes.forEach((e,i)=>{e.rotation.y=ge[i].x*.6+lead;e.rotation.x=ge[i].y*.6});
      const blink=Math.max(0,Math.sin(t*.8+2)-.985)*66;
      lids.forEach(l=>{l.rotation.x=-.6+Math.min(1,blink+fl*1.1+st.crouch*.15)*2.05-st.hiss*.35});
      jaw.rotation.x=Math.max(st.hiss,fl*.9,st.leap*.8)*.7+Math.sin(t*(fl>0?36:st.hiss>.3?26:8))*.03*(st.hiss+fl>0?4:1)+Math.max(0,Math.sin(t*17))*.05*w;
      ears.forEach(e=>{
        const tw=Math.max(0,Math.sin(t*(1.9+e.sx*.3)+e.sx)-.93)*14;
        e.ep.rotation.y=-e.sx*(.2+fl*1.0+st.hiss*.9+tw*.25-st.leap*.45);
        e.ep.rotation.z=e.sx*(Math.sin(t*3+e.sx)*.02+fl*.4+tw*.15)-e.sx*st.hiss*.2;
      });
      /* braços: passo alternado, alcance, chiado, salto */
      for(const a of armS){
        const side=a.sx>0?0:Math.PI;
        a.ap.rotation.x=Math.sin(ph+side)*.75*w+Math.sin(t*2+(a.sx>0?1:0))*.04-st.reach*1.1-st.hiss*.9-st.leap*1.5-fl*.9+(p.claw?Math.sin(t*14+a.sx)*.12:0);
        a.ap.rotation.z=a.sx*(st.hiss*.5+st.reach*.12+st.leap*.2);
        a.hand.rotation.x=-.2*Math.sin(ph+side)*w;
        a.fing.forEach((f,i)=>{f.rotation.x=-(.1+st.reach*.45+st.hiss*.4+(p.claw?Math.sin(t*14+i)*.2:0))+Math.sin(ph+i)*.08*w-fl*.6});
      }
      /* pernas traseiras: impulsionam o engatinhar e o salto */
      for(const l of legsQ){
        const side=l.sx>0?Math.PI:0;
        l.hp.rotation.x=Math.sin(ph+side)*.6*w+st.leap*.9-st.crouch*.25+st.hiss*.12;
        l.hp.rotation.z=l.sx*(.04+st.crouch*.2);
      }
      tailB.forEach((s,i)=>{
        const sw=1+w*2+st.hiss*2.5;
        s.position.y=.3+Math.sin(t*3+i*.6)*.06*(i+1)*.35*sw+st.leap*.04*i;
        s.position.x=Math.sin(t*2.2+i*.5+ph)*.03*(i+1)*.3*sw+Math.sin(t*50+i)*.02*fl;
      });
      hat.rotation.z=-.3+Math.sin(t*44)*.08*fl+Math.sin(ph*2)*.05*w;
      ledG.emissiveIntensity=Math.sin(t*5)>0?1.8:.3;ledR.emissiveIntensity=Math.sin(t*9)>.3?1.8:.2;
      eyeM.emissiveIntensity=2.2*(.7+Math.sin(t*19)*.08+Math.sin(t*3.1)*.2)+fl*(1+Math.random()*4)+st.hiss*1.5;
      glows.forEach(gs=>gs.scale.setScalar(.45+st.hiss*.2+fl*.2));
      glitchApply(g,p.glitch||0,t);
    }
  };
}
