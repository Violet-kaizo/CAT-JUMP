/* ---------- Retalho: raposa costureira com rosto desmontável ---------- */
TEX.skull=canvasTex(128,128,(g,w,h)=>{
  const r=mulberry(61);
  g.fillStyle='#9aa3ad';g.fillRect(0,0,w,h);
  for(let i=0;i<40;i++){g.strokeStyle='rgba(20,30,40,'+(.1+r()*.25)+')';g.beginPath();g.moveTo(r()*w,r()*h);g.lineTo(r()*w,r()*h);g.stroke()}
  for(let i=0;i<10;i++){g.fillStyle='rgba(90,50,20,'+(.12+r()*.2)+')';g.beginPath();g.ellipse(r()*w,r()*h,5+r()*14,3+r()*8,r()*3,0,TAU);g.fill()}
  speckle(g,w,h,250,.3);
},1,1);
function buildRetalho(){
  const g=new THREE.Group();
  const fur=mat(0xffffff,{map:TEX.foxfur,roughness:.9,side:THREE.DoubleSide}),furP=mat(0xffffff,{map:TEX.foxfur,roughness:.9});
  const cream=mat(0xe6dcc4,{roughness:.9}),steel=MAT.steel,joint=MAT.joint,blk=MAT.black,tooth=MAT.tooth;
  const skullM=mat(0xffffff,{map:TEX.skull,roughness:.35,metalness:.8});
  const cyanM=emi(0x4be8ff,2),buttonM=mat(0x0c0c10,{roughness:.2,metalness:.4}),thread=mat(0xe0e0d0,{roughness:.7});
  const gaze=makeGaze(),S={det:0,det2:0,crouch:0,lean:0,hx:0,hy:0,jaw:0,reach:0,sc:0};
  const body=pivot(0,.95,0);g.add(body);
  A(body,sph(.17,furP,12,10),0,0,0).scale.set(1.1,.8,.9);
  const torso=pivot(0,.1,0);body.add(torso);
  const tr=cyl(.15,.19,.55,furP,14);A(torso,tr,0,.28,0);
  A(torso,box(.34,.5,.012,cream),0,.28,.185);
  for(let k=0;k<5;k++)A(torso,NS(box(.2,.01,.02,thread)),0,.08+k*.11,.19);
  for(let k=0;k<7;k++){const s=NS(box(.01,.07,.012,blk));s.rotation.z=k%2?.7:-.7;A(torso,s,0,.1+k*.07,.196)}
  /* cinto de bobinas e agulhas */
  A(torso,NS(cyl(.2,.2,.05,MAT.joint,14)),0,.03,0);
  for(const s of [-1,1])for(let k=0;k<3;k++){
    const sp=cyl(.028,.028,.06,mat(0xd04040+k*0x203000,{roughness:.6}),8);A(torso,NS(sp),s*(.1+k*.045),.02,.17);
    A(torso,NS(cyl(.004,.004,.14,steel,4)),s*(.1+k*.045),-.05,.19);
  }
  /* fita métrica no pescoço */
  const neck=pivot(0,.58,0);torso.add(neck);
  const tapeM=mat(0xffffff,{map:TEX.tape,roughness:.7});
  const tp=NS(M(new THREE.TorusGeometry(.13,.02,6,18),tapeM,false));tp.rotation.x=Math.PI/2;A(neck,tp,0,.02,0);
  const tp2=NS(M(new THREE.TorusGeometry(.012,.0,3,3),tapeM,false));
  const tapeTail=pivot(.08,0,.12);neck.add(tapeTail);A(tapeTail,NS(box(.04,.34,.004,tapeM)),0,-.17,0);
  A(neck,cyl(.05,.06,.14,joint,8),0,.06,0);
  const head=pivot(0,.14,0);neck.add(head);
  /* crânio de metal sob o rosto */
  const sk=sph(.2,skullM,16,12);sk.scale.set(.88,1,1.05);A(head,sk,0,.16,0);
  const snM=sph(.1,skullM,10,8);snM.scale.set(.8,.7,1.5);A(head,snM,0,.08,.22);
  const jaw=pivot(0,.0,.1);head.add(jaw);
  A(jaw,box(.13,.04,.26,skullM),0,-.02,.1);
  for(let k=0;k<6;k++){A(jaw,NS(cone(.009,.04,tooth,4)),-.05+k*.02,.02,.2+(k%2)*.02)}
  for(let k=0;k<6;k++){const t=NS(cone(.009,.04,tooth,4));t.rotation.x=Math.PI;A(head,t,-.05+k*.02,.04,.3)}
  const eyes=[],eglow=[];
  for(const s of [-1,1]){
    A(head,NS(sph(.065,blk,10,8)),s*.095,.2,.17);
    const ep=pivot(s*.095,.2,.19);head.add(ep);A(ep,sph(.05,cyanM,10,8),0,0,0);A(ep,NS(sph(.018,blk,6,5)),0,0,.045);eyes.push(ep);
    const gs=glowSprite(0x4be8ff,.55,0);gs.position.set(s*.095,.2,.27);head.add(gs);eglow.push(gs);
    const ear=cone(.07,.3,skullM,4);ear.rotation.z=-s*.28;A(head,ear,s*.12,.4,-.02);
  }
  /* rosto de pano (a máscara) */
  const mask=pivot(0,.15,.0);head.add(mask);
  const mh=M(new THREE.SphereGeometry(.225,18,12,0,Math.PI,0,Math.PI),fur,false);mh.scale.set(.9,1.03,1.12);mh.rotation.y=0;A(mask,mh,0,.0,.0);
  const msn=sph(.11,furP,10,8);msn.scale.set(.85,.75,1.7);A(mask,msn,0,-.05,.28);
  A(mask,NS(sph(.032,blk,6,5)),0,-.02,.5);
  A(mask,NS(box(.13,.08,.012,cream)),0,-.1,.4).rotation.x=.3;
  for(let k=0;k<9;k++){const st=NS(box(.008,.045,.006,blk));st.rotation.z=(k%2?.4:-.4);A(mask,st,-.075+k*.019,-.12+Math.abs(k-4)*.0045,.455)}
  for(const s of [-1,1]){
    A(mask,NS(sph(.06,buttonM,8,6)),s*.095,.06,.2).scale.set(1,1,.5);
    A(mask,NS(sph(.014,MAT.white,5,4)),s*.095+.012,.075,.24);
    const ear=cone(.085,.34,furP,4);ear.rotation.z=-s*.2;A(mask,ear,s*.13,.31,-.05);
    const ei=cone(.05,.22,cream,4);ei.rotation.z=-s*.2;A(mask,ei,s*.128,.29,-.025);
    A(mask,NS(box(.1,.012,.02,thread)),s*.12,.17,.2).rotation.z=s*.35;
    for(let k=0;k<3;k++){const wh=NS(cyl(.003,.002,.2,steel,3));wh.rotation.z=Math.PI/2+s*(k-1)*.18;A(mask,wh,s*.22,-.07+k*.025,.38)}
  }
  /* braços: dedos de agulha e tesoura */
  const arms=[];
  for(const s of [-1,1]){
    const sh=pivot(s*.23,.5,0);torso.add(sh);A(sh,sph(.07,joint,8,6),0,0,0);
    A(sh,NS(box(.12,.02,.12,cream)),0,.0,0);
    const up=cyl(.045,.04,.34,furP,8);A(sh,up,0,-.17,0);
    const el=pivot(0,-.34,0);sh.add(el);A(el,sph(.05,joint,8,6),0,0,0);
    const fo=cyl(.04,.032,.34,furP,8);A(el,fo,0,-.17,0);
    A(el,NS(box(.07,.12,.07,cream)),0,-.1,0);
    const hd=pivot(0,-.34,0);el.add(hd);A(hd,box(.07,.08,.04,skullM),0,-.03,0);
    const nd=[];
    for(let i=0;i<4;i++){
      const f1=pivot((i-1.5)*.02,-.07,0);hd.add(f1);
      A(f1,cyl(.006,.004,.16+(i%2)*.04,steel,5),0,-.09,0);
      A(f1,NS(sph(.008,steel,5,4)),0,-.18-(i%2)*.04,0);
      nd.push(f1);
    }
    arms.push({sh,el,hd,nd,s});
  }
  /* pernas */
  const legs=[];
  for(const s of [-1,1]){
    const hp=pivot(s*.09,-.04,0);body.add(hp);A(hp,sph(.07,joint,8,6),0,0,0);
    const th=cyl(.06,.05,.42,furP,10);A(hp,th,0,-.21,0);
    const kn=pivot(0,-.42,0);hp.add(kn);A(kn,sph(.05,joint,8,6),0,0,0);
    const sn=cyl(.04,.03,.4,furP,8);A(kn,sn,0,-.2,0);
    const pis=cyl(.012,.012,.3,steel,5);A(kn,NS(pis),0,-.2,-.05);
    const ft=pivot(0,-.4,0);kn.add(ft);A(ft,box(.08,.05,.22,furP),0,-.02,.07);
    for(let k=-1;k<=1;k++)A(ft,NS(cone(.01,.05,blk,4)),k*.025,-.02,.2).rotation.x=Math.PI/2;
    legs.push({hp,kn,ft,s});
  }
  /* cauda de retalhos */
  const tail=[];let tp0=body;
  for(let i=0;i<4;i++){
    const sg=pivot(0,i?-.0:-.0,i?-.2:-.12);tp0.add(sg);
    const tm=sph(.1-i*.015,i%2?furP:fur,8,6);tm.scale.set(.8,.8,1.5);A(sg,tm,0,0,-.1);
    if(i===3)A(sg,NS(sph(.07,cream,6,5)),0,0,-.26);
    tail.push(sg);tp0=sg;
  }
  finishModel(g);
  g.userData={arms,legs,head,eyes,mask};
  return{
    group:g,head,eyeM:cyanM,
    update(t,dt,p){
      const sc=p.scare||0,fl=p.flinch||0,det=dv(p.faceDetach,0);
      S.det=dmp(S.det,det,det>S.det?9:5,dt);
      S.crouch=dmp(S.crouch,sc?.1:dv(p.crouch,0),8,dt);S.lean=dmp(S.lean,dv(p.lean,0)+(sc?.5:0),8,dt);
      S.reach=dmp(S.reach,sc?1:dv(p.reach,0),9,dt);S.jaw=dmp(S.jaw,Math.max(sc?1:0,dv(p.jaw,0),S.det*.35,fl*.5),12,dt);
      const walk=dv(p.walk,0),wp=t*7;
      const c=S.crouch,bob=Math.abs(Math.sin(wp))*.04*walk;
      body.position.y=.95-c*.3+bob+Math.sin(t*1.7)*.008;
      body.rotation.x=S.lean+c*.3-fl*.25;body.rotation.z=Math.sin(wp)*.04*walk+Math.sin(t*47)*.03*fl;
      torso.rotation.x=.08+c*.25;
      S.hx=dmp(S.hx,dv(p.headX,0)+(sc?Math.sin(t*37)*.1:0)-fl*.4,10,dt);
      S.hy=dmp(S.hy,dv(p.headY,0)+Math.sin(t*.7)*.08+(S.det>.4?Math.sin(t*3)*.1:0)+(fl?Math.sin(t*44)*.2*fl:0),10,dt);
      head.rotation.x=S.hx-c*.2;head.rotation.y=S.hy;head.rotation.z=Math.sin(t*.55)*.05+(p.tilt||0)+(sc?Math.sin(t*29)*.08:0);
      jaw.rotation.x=S.jaw*.7+Math.sin(t*(S.det>.5?26:5))*.03*(S.det>.5?1:0);
      /* máscara: solta, flutua e gira até a lente */
      const d=S.det,ease=d*d*(3-2*d);
      mask.position.set(Math.sin(t*2.2)*.03*ease,.15+ease*(.1+Math.sin(t*2.6)*.03),ease*(.5+Math.sin(t*1.9)*.05));
      mask.rotation.set(-.2*ease+Math.sin(t*1.5)*.08*ease,Math.sin(t*1.1)*.3*ease,Math.sin(t*2.3)*.12*ease);
      mask.scale.setScalar(1+ease*.12);
      const ge=gaze.step(t,dt,dv(p.lock,0),fl);
      eyes.forEach((e,i)=>{e.rotation.y=ge[i].x;e.rotation.x=ge[i].y});
      eglow.forEach(s=>{const k=(.15+ease*.85+(sc?.5:0)+fl*.6)*(.8+Math.sin(t*17)*.1);s.material.opacity=Math.min(1,k);s.scale.setScalar(.35+ease*.5+fl*.3)});
      cyanM.emissiveIntensity=1.2+ease*2+(sc?2:0)+fl*3*Math.random();
      for(const a of arms){
        const up=-.15-S.reach*1.2-Math.sin(wp+a.s*1.7)*.35*walk;
        a.sh.rotation.x=up+Math.sin(t*1.3+a.s)*.03-fl*.4;a.sh.rotation.z=a.s*(.06+S.reach*.1+c*.1);
        a.el.rotation.x=-.5-S.reach*.35+Math.sin(t*2+a.s)*.05;
        a.hd.rotation.x=-.3;
        a.nd.forEach((n,i)=>{n.rotation.x=-.15-S.reach*.5+Math.sin(t*(sc?32:5)+i*1.3)*(sc?.35:.08)});
      }
      for(const l of legs){
        const ph=Math.sin(wp+(l.s>0?0:Math.PI))*.6*walk;
        l.hp.rotation.x=ph-c*.9;l.kn.rotation.x=Math.max(0,-ph)*1.2+c*1.7;l.ft.rotation.x=-l.hp.rotation.x*.5-l.kn.rotation.x*.3;
      }
      tail.forEach((sg,i)=>{sg.rotation.y=Math.sin(t*1.8+i*.7)*.3+walk*Math.sin(wp*.5)*.15;sg.rotation.x=.18+Math.sin(t*1.3+i)*.07});
      tapeTail.rotation.x=Math.sin(t*2.4)*.1+walk*.2;tapeTail.rotation.z=Math.sin(t*1.7)*.08;
    }
  };
}

/* ---------- Lume: coruja de olhos-lanterna ---------- */
TEX.feather=canvasTex(256,256,(g,w,h)=>{
  const r=mulberry(71);
  g.fillStyle='#4a4f9a';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=14)for(let x=-14;x<w;x+=18){
    const px=x+(y/14&1?9:0);
    g.fillStyle='hsl('+(232+r()*20)+','+(32+r()*20)+'%,'+(36+r()*16)+'%)';
    g.beginPath();g.ellipse(px,y,10,9,0,0,TAU);g.fill();
    g.strokeStyle='rgba(180,190,255,'+(.1+r()*.12)+')';g.beginPath();g.moveTo(px,y-6);g.lineTo(px,y+8);g.stroke();
  }
  for(let i=0;i<8;i++){g.fillStyle='rgba(5,5,15,'+(.2+r()*.2)+')';g.beginPath();g.ellipse(r()*w,r()*h,8+r()*20,5+r()*12,r()*3,0,TAU);g.fill()}
  speckle(g,w,h,300,.3);
},2,2);
function buildLume(){
  const g=new THREE.Group();
  const fea=mat(0xffffff,{map:TEX.feather,roughness:.9}),feaD=mat(0x8f93c8,{map:TEX.feather,roughness:.9});
  const disc=mat(0xc9c2e8,{roughness:.8}),steel=MAT.steel,joint=MAT.joint,blk=MAT.black,beakM=mat(0x3a3a44,{roughness:.3,metalness:.8});
  const eyeM=emi(0xffd94a,3),pupM=mat(0x050508,{roughness:.2});
  const gaze=makeGaze(),S={wings:0,eye:1,sc:0,hx:0,hy:0,beak:0,crouch:0};
  const body=pivot(0,.2,0);g.add(body);
  const bd=sph(.34,fea,16,12);bd.scale.set(.9,1.25,.85);A(body,bd,0,.4,0);
  /* peito mecânico */
  A(body,NS(box(.26,.34,.03,joint)),0,.36,.27).rotation.x=-.12;
  const gears=[gear(body,-.05,.4,.3,.07,8,steel,'z'),gear(body,.07,.3,.3,.05,6,MAT.metal,'z')].filter(Boolean);
  A(body,NS(sph(.02,emi(0xff4a4a,2),6,5)),0,.5,.3);
  for(let r=0;r<6;r++)for(let k=-2;k<=2;k++){const f=NS(sph(.045,r%2?fea:feaD,6,5));f.scale.set(1,1.4,.5);A(body,f,k*.09+(r%2)*.045,.1+r*.1,.25+Math.abs(k)*-.02)}
  const neck=pivot(0,.82,0);body.add(neck);
  const head=pivot(0,.05,0);neck.add(head);
  const sk=sph(.27,fea,16,12);sk.scale.set(1.15,.95,.95);A(head,sk,0,.18,0);
  /* discos faciais */
  const eyes=[],pupils=[],lidsU=[],glows=[];
  for(const s of [-1,1]){
    const dk=cyl(.2,.2,.04,disc,18);dk.rotation.x=Math.PI/2;A(head,dk,s*.14,.2,.21);
    const rim=NS(M(new THREE.TorusGeometry(.2,.022,6,22),feaD,false));A(head,rim,s*.14,.2,.23);
    const ep=pivot(s*.14,.2,.235);head.add(ep);
    A(ep,sph(.145,eyeM,16,12),0,0,0).scale.set(1,1,.6);
    const pu=pivot(0,0,.08);ep.add(pu);const pp=NS(sph(.07,pupM,10,8));pp.scale.set(1,1,.3);A(pu,pp,0,0,0);pupils.push(pu);
    A(pu,NS(sph(.014,MAT.white,5,4)),.02,.025,.026);
    eyes.push(ep);
    const lp=pivot(s*.14,.2,.235);head.add(lp);
    lp.add(NS(M(new THREE.SphereGeometry(.152,14,8,0,TAU,0,Math.PI/2),feaD,false)));lidsU.push(lp);
    const gs=glowSprite(0xffd94a,1.0,.8);gs.position.set(s*.14,.2,.34);head.add(gs);glows.push(gs);
    const tuft=cone(.07,.34,fea,5);tuft.rotation.z=-s*.35;A(head,tuft,s*.2,.48,-.04);
    const tuft2=cone(.04,.2,feaD,4);tuft2.rotation.z=-s*.35;A(head,tuft2,s*.2,.46,-.01);
  }
  const bk=cone(.07,.2,beakM,6);bk.rotation.x=Math.PI*.55;A(head,bk,0,.08,.3);
  const bkL=pivot(0,.04,.25);head.add(bkL);const bl=cone(.05,.14,beakM,6);bl.rotation.x=Math.PI/2;A(bkL,bl,0,0,.06);
  A(head,NS(sph(.02,emi(0xff4a4a,2),5,4)),0,.28,.23);
  /* asas articuladas */
  const wings=[];
  for(const s of [-1,1]){
    const sh=pivot(s*.3,.65,-.02);body.add(sh);A(sh,sph(.09,joint,8,6),0,0,0);
    const feathers=[];
    const upper=pivot(0,0,0);sh.add(upper);
    limb(upper,[0,0,0],[s*.5,0,-.05],.05,fea,8);
    const mid=pivot(s*.5,0,-.05);upper.add(mid);A(mid,NS(sph(.055,joint,8,6)),0,0,0);
    const outer=pivot(0,0,0);mid.add(outer);
    limb(outer,[0,0,0],[s*.55,0,-.1],.04,fea,8);
    for(let i=0;i<7;i++){
      const fp=pivot(0,0,0);
      if(i<4){fp.position.set(s*(.05+i*.12),0,-.03-i*.01);upper.add(fp)}
      else{fp.position.set(s*(.04+(i-4)*.17),0,-.05-(i-4)*.02);outer.add(fp)}
      const fe=box(.17,.012,.7-i*.04,i%2?fea:feaD);fe.position.z=-.36+i*.02;fp.add(fe);
      A(fp,NS(box(.008,.014,.68-i*.04,steel)),0,.01,-.36+i*.02);
      feathers.push(fp);
    }
    wings.push({sh,upper,mid,outer,feathers,s});
  }
  /* patas e garras */
  const feet=[];
  for(const s of [-1,1]){
    const lg=pivot(s*.12,.12,.05);body.add(lg);A(lg,cyl(.025,.02,.2,steel,6),0,-.05,0);
    for(let k=-1;k<=1;k++){const c=NS(cone(.014,.1,beakM,4));c.rotation.x=Math.PI/2+.5;A(lg,c,k*.03,-.16,.07)}
    const c2=NS(cone(.014,.09,beakM,4));c2.rotation.x=-Math.PI/2-.4;A(lg,c2,0,-.16,-.06);
    feet.push(lg);
  }
  /* cauda */
  for(let k=-2;k<=2;k++){const tf=box(.07,.012,.5,k%2?fea:feaD);tf.rotation.y=k*.14;A(body,tf,k*.07,.05,-.45)}
  finishModel(g);
  g.userData={wings,head,eyes,pupils,glows};
  return{
    group:g,head,eyeM,glows,
    update(t,dt,p){
      const sc=p.scare||0,fl=p.flinch||0;
      S.wings=dmp(S.wings,sc?1:dv(p.wings,0),7,dt);S.eye=dmp(S.eye,dv(p.eye,1),6,dt);
      S.beak=dmp(S.beak,Math.max(sc?1:0,dv(p.screech,0),fl*.6),14,dt);S.crouch=dmp(S.crouch,dv(p.crouch,0),6,dt);
      body.position.y=.2-S.crouch*.1+Math.sin(t*1.4)*.01+dv(p.hover,0)*(Math.sin(t*2.6)*.04);
      body.rotation.x=S.crouch*.5+(sc?.35:0)-fl*.25;body.rotation.z=Math.sin(t*47)*.04*fl;
      S.hx=dmp(S.hx,dv(p.headX,0)+(sc?Math.sin(t*35)*.09:0)-fl*.4,9,dt);
      S.hy=dmp(S.hy,dv(p.headY,0)+Math.sin(t*.6)*.1+(fl?Math.sin(t*44)*.25*fl:0),9,dt);
      head.rotation.x=S.hx+S.crouch*.2;head.rotation.y=S.hy;head.rotation.z=Math.sin(t*.8)*.06+(p.tilt||0);
      bkL.rotation.x=S.beak*.5+Math.sin(t*(sc?30:6))*.04*(S.beak>.3?1:0);
      const ge=gaze.step(t,dt,dv(p.lock,0),fl);
      const blink=Math.max(0,Math.sin(t*.7+1)-.985)*66;
      eyes.forEach((e,i)=>{e.rotation.y=ge[i].x*.5;e.rotation.x=ge[i].y*.5});
      pupils.forEach((pu,i)=>{pu.position.x=ge[i].x*.045;pu.position.y=ge[i].y*.045;const k=lerp(1.4,.45,dv(p.focus,.5)+fl*.4);pu.scale.set(k*.7,k,1)});
      lidsU.forEach(l=>{l.rotation.x=-.2-(1-S.eye)*1.5+Math.min(1,blink)*1.6});
      const pulse=.8+Math.sin(t*3)*.1+fl*(Math.random()*1.5)+(sc?1:0);
      eyeM.emissiveIntensity=(3*S.eye)*pulse;
      glows.forEach(gs=>{gs.material.opacity=Math.min(1,.55*S.eye*pulse+.2);gs.scale.setScalar((1.0+.5*(dv(p.glow,0)))*S.eye*(.9+fl*.4))});
      for(const w of wings){
        const o=S.wings,fl2=Math.sin(t*(sc?26:2.2))*(sc?.2:.04);
        w.sh.rotation.z=w.s*(-.15+o*.85)+fl2*w.s*.5;w.sh.rotation.y=w.s*(.3-o*.5);
        w.upper.rotation.z=-w.s*(.9-o*.9);w.mid.rotation.z=w.s*(.5-o*.3)*(1-o)*-1;
        w.outer.rotation.z=w.s*(.4*(1-o))*-1;w.outer.rotation.y=w.s*(.5-o*.45);
        w.feathers.forEach((f,i)=>{f.rotation.y=w.s*(i*.05*o-.06*(1-o)*i)+Math.sin(t*3+i)*.015});
      }
      feet.forEach((f,i)=>{f.rotation.x=-S.crouch*.3+(sc?-.3:0)});
      gears.forEach((q,i)=>{q.rotation.z=t*(i?-1.6:1.1)});
    }
  };
}
