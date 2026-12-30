/* ---------- Bolinhão: urso-fornalha, o chefão da noite 4 ---------- */
TEX.bossfur=canvasTex(256,256,(g,w,h)=>{
  const r=mulberry(101);
  g.fillStyle='#b9ad92';g.fillRect(0,0,w,h);
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(10,8,6,.55)');gr.addColorStop(.5,'rgba(10,8,6,.1)');gr.addColorStop(1,'rgba(10,8,6,.6)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){const x=r()*w,y=r()*h,s=26+r()*34;g.fillStyle='hsl('+(18+r()*20)+',34%,'+(28+r()*26)+'%)';g.fillRect(x,y,s,s*.8);g.strokeStyle='rgba(240,228,196,.75)';g.lineWidth=2;g.setLineDash([5,4]);g.strokeRect(x+3,y+3,s-6,s*.8-6);g.setLineDash([])}
  for(let i=0;i<4;i++){const x=r()*w,y=r()*h,s=8+r()*20,q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,'rgba(96,12,14,.8)');q.addColorStop(1,'rgba(96,12,14,0)');g.fillStyle=q;g.fillRect(x-s,y-s,s*2,s*2)}
  for(let i=0;i<1600;i++){const x=r()*w,y=r()*h,a=1.4+r()*.3,l=4+r()*8;g.strokeStyle='rgba('+(r()<.5?'20,14,10':'235,225,200')+','+(.12+r()*.2)+')';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  for(let i=0;i<7;i++){g.strokeStyle='rgba(30,20,15,.8)';g.lineWidth=2;const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*60-30,y+30+r()*30);g.stroke();
    for(let k=0;k<5;k++){g.beginPath();g.moveTo(x+k*6-12,y+k*6);g.lineTo(x+k*6-8,y+k*6+8);g.stroke()}}
  speckle(g,w,h,500,.3);
},2,2);
TEX.furnace=canvasTex(64,64,(g,w,h)=>{
  const gr=g.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);gr.addColorStop(0,'#fff4c0');gr.addColorStop(.35,'#ff9a20');gr.addColorStop(.75,'#c4180c');gr.addColorStop(1,'#300402');
  g.fillStyle=gr;g.fillRect(0,0,w,h);
},1,1);
function buildBolinhao(){
  const g=new THREE.Group();
  const fur=mat(0xffffff,{map:TEX.bossfur,roughness:.95}),furD=mat(0x7e7460,{map:TEX.bossfur,roughness:.95});
  const furDS=mat(0xffffff,{map:TEX.bossfur,roughness:.95,side:THREE.DoubleSide});
  const steel=MAT.steel,joint=MAT.joint,blk=MAT.black,rust=mat(0xffffff,{map:TEX.rust,roughness:.5,metalness:.75});
  const tooth=mat(0xe8dcc0,{roughness:.35}),bone=mat(0xd8cfb6,{roughness:.5});
  const furnM=mat(0xffffff,{map:TEX.furnace,emissive:0xff5a14,emissiveMap:TEX.furnace,emissiveIntensity:1.6,roughness:.6});
  const eyeM=emi(0xff8a1c,2.4),eye2M=emi(0xff3b1c,2.4),coreM=emi(0xff5a1a,2.2);
  const gaze=makeGaze(),S={maw:0,furn:.3,reach:0,stag:0,slam:0,hx:0,hy:0,lean:0,roar:0,crouch:0};
  const hip=pivot(0,1.3,0);g.add(hip);
  const pel=sph(.4,fur,14,10);pel.scale.set(1.1,.9,.95);A(hip,pel,0,0,0);
  const spine=pivot(0,.15,0);hip.add(spine);
  const tor=sph(.62,fur,18,14);tor.scale.set(1.05,1.0,.9);A(spine,tor,0,.55,.05);
  const hump=sph(.5,furD,14,10);hump.scale.set(1.2,.8,.9);A(spine,hump,0,1.0,-.15);
  /* costelas expostas e escotilha com núcleo */
  for(let k=0;k<4;k++)for(const s of [-1,1]){
    const rb=NS(M(new THREE.TorusGeometry(.5-k*.04,.028,5,14,Math.PI*.8),bone,false));rb.rotation.set(0,s>0?Math.PI*.1:Math.PI*.9,0);rb.rotation.z=0;A(spine,rb,0,.28+k*.12,.12);
  }
  const hatch=pivot(0,.55,.52);spine.add(hatch);
  A(hatch,box(.46,.5,.07,joint),0,0,0);
  const core=NS(sph(.13,coreM,12,10));A(hatch,core,0,0,.05);
  const coreG=glowSprite(0xff6a22,.9,.8);coreG.position.set(0,0,.14);hatch.add(coreG);
  for(const s of [-1,1]){const dr=box(.2,.46,.03,rust);A(hatch,dr,s*.1,0,.06);dr.userData.s=s}
  for(let k=0;k<4;k++){const bar=NS(box(.4,.02,.02,steel));A(hatch,bar,0,-.15+k*.1,.09)}
  cable(spine,[[-.2,.1,.5],[-.35,-.1,.55],[-.28,-.35,.5]],.018,blk);
  cable(spine,[[.25,.2,.5],[.4,0,.56],[.3,-.3,.5]],.018,MAT.joint);
  /* pescoço e cabeça */
  const neck=pivot(0,1.15,.2);spine.add(neck);
  const head=pivot(0,.0,.12);neck.add(head);head.scale.setScalar(1.3);
  const sk=sph(.34,fur,16,12);sk.scale.set(1.1,1,1.05);A(head,sk,0,.12,0);
  const sn=sph(.2,furD,12,10);sn.scale.set(.95,.8,1.5);A(head,sn,0,.0,.34);
  A(head,NS(sph(.06,blk,8,6)),0,.08,.62).scale.set(1.2,.8,.8);
  A(head,NS(box(.3,.06,.08,bone)),0,-.08,.44);
  /* dentes superiores (agulhas) */
  for(let k=0;k<9;k++){const t=NS(cone(.012,.1+(k%2)*.05,tooth,4));t.rotation.x=Math.PI;A(head,t,-.14+k*.035,-.12,.44+Math.abs(k-4)*-.01)}
  /* mandíbula dividida em duas metades, abre para os lados */
  const furn=NS(sph(.19,furnM,12,10));furn.scale.set(1.1,.9,1.3);A(head,furn,0,-.1,.22);
  const furG=glowSprite(0xff7a20,1.2,.0);furG.position.set(0,-.1,.4);head.add(furG);
  const halves=[];
  for(const s of [-1,1]){
    const hj=pivot(s*.27,-.05,.0);head.add(hj);
    const half=M(new THREE.SphereGeometry(.24,12,10,0,Math.PI,Math.PI*.36,Math.PI*.5),furDS,true);
    half.scale.set(.6,.65,1.35);A(hj,half,-s*.2,-.1,.28);
    A(hj,box(.04,.06,.58,bone),-s*.03,-.14,.32);
    for(let k=0;k<8;k++){const t=NS(cone(.011,.09+(k%3)*.03,tooth,4));A(hj,t,-s*.06,-.1,.1+k*.062)}
    for(let k=0;k<6;k++){const t=NS(cone(.009,.07,tooth,4));t.rotation.z=-s*.5;A(hj,t,-s*.11,-.08,.14+k*.075)}
    A(hj,NS(sph(.04,joint,6,5)),0,0,0);bolt(hj,0,.04,0,.02,'y');
    halves.push({hj,s});
  }
  /* olhos independentes; o direito tem a lente rachada */
  const eyes=[],eglow=[],lids=[];
  for(const s of [-1,1]){
    A(head,NS(sph(.1,blk,10,8)),s*.17,.22,.28);
    const ep=pivot(s*.17,.22,.3);head.add(ep);
    A(ep,sph(.075,s<0?eyeM:eye2M,12,10),0,0,0).scale.set(1,1,.7);
    A(ep,NS(sph(.03,blk,6,5)),0,0,.06);
    if(s>0){for(let k=0;k<4;k++){const c=NS(box(.1,.006,.006,blk));c.rotation.z=k*.8;A(ep,c,0,0,.07)}}
    eyes.push(ep);
    const gs=glowSprite(s<0?0xff8a1c:0xff3b1c,.6,.7);gs.position.set(s*.17,.22,.4);head.add(gs);eglow.push(gs);
    const lp=pivot(s*.17,.22,.3);head.add(lp);
    lp.add(NS(M(new THREE.SphereGeometry(.082,12,8,0,TAU,0,Math.PI/2),furD,false)));lids.push(lp);
    A(head,NS(box(.2,.05,.06,furD)),s*.17,.33,.3).rotation.z=s*.3;
  }
  /* orelhas: uma redonda, outra rasgada; coroa de festa em tiras */
  A(head,sph(.12,fur,10,8),-.26,.43,-.03).scale.set(1,1,.5);
  const ear2=M(new THREE.SphereGeometry(.12,10,8,0,TAU,0,Math.PI*.6),fur,true);ear2.scale.set(1,1,.5);A(head,ear2,.26,.43,-.03).rotation.z=-.5;
  for(let k=0;k<3;k++){const st=NS(box(.012,.1,.01,furD));st.rotation.z=.4*k-.4;A(head,st,.3+k*.015,.38-k*.04,-.02)}
  const crown=pivot(.0,.47,-.03);head.add(crown);crown.rotation.set(.1,0,-.2);
  for(let k=0;k<7;k++){const a=k/7*TAU,sp=NS(cone(.04,.14+(k%3)*.05,mat(k%2?0xc23a3a:0xe8c34a,{roughness:.5,metalness:.4}),4));sp.position.set(Math.cos(a)*.17,.07,Math.sin(a)*.17);sp.rotation.z=-Math.cos(a)*.25;sp.rotation.x=Math.sin(a)*.25;crown.add(sp)}
  A(crown,NS(cyl(.18,.19,.05,mat(0xe8c34a,{roughness:.4,metalness:.5}),14)),0,0,0);
  /* braços longos */
  const arms=[];
  for(const s of [-1,1]){
    const sh=pivot(s*.78,1.0,-.05);spine.add(sh);
    A(sh,sph(.3,fur,12,10),0,0,0);A(sh,NS(sph(.12,joint,8,6)),s*.2,0,0);
    const up=cyl(.2,.17,.75,fur,12);A(sh,up,0,-.4,0);
    for(let k=0;k<3;k++)ring(sh,.19,.012,steel,0,-.2-k*.2,0,'y');
    const el=pivot(0,-.78,0);sh.add(el);A(el,sph(.17,joint,10,8),0,0,0);
    const fo=cyl(.17,.15,.7,furD,12);A(el,fo,0,-.36,0);
    piston(el,[s*.13,-.05,-.12],[s*.13,-.6,-.1],.02);
    const hd=pivot(0,-.74,0);el.add(hd);
    const palm=sph(.17,furD,10,8);palm.scale.set(1,1.1,.8);A(hd,palm,0,-.1,0);
    const cls=[];
    for(let i=0;i<4;i++){
      const f1=pivot((i-1.5)*.07,-.2,.0);hd.add(f1);
      A(f1,cyl(.028,.022,.18,furD,6),0,-.09,0);
      const f2=pivot(0,-.18,0);f1.add(f2);
      const cl=cone(.022,.26,bone,5);cl.rotation.x=Math.PI;A(f2,cl,0,-.13,0);
      cls.push({f1,f2});
    }
    arms.push({sh,el,hd,cls,s});
  }
  /* pernas */
  const legs=[];
  for(const s of [-1,1]){
    const hp=pivot(s*.32,-.1,0);hip.add(hp);
    A(hp,sph(.24,fur,12,10),0,0,0);
    const th=cyl(.22,.18,.65,fur,12);A(hp,th,0,-.32,0);
    const kn=pivot(0,-.65,0);hp.add(kn);A(kn,sph(.18,joint,10,8),0,0,0);
    const sn=cyl(.17,.15,.6,furD,12);A(kn,sn,0,-.3,0);
    piston(kn,[0,-.05,-.18],[0,-.5,-.14],.025);
    const ft=pivot(0,-.6,0);kn.add(ft);
    A(ft,box(.28,.12,.5,furD),0,-.06,.14);
    for(let k=-1;k<=1;k++){const c=NS(cone(.025,.14,bone,5));c.rotation.x=Math.PI/2;A(ft,c,k*.08,-.06,.44)}
    legs.push({hp,kn,ft,s});
  }
  /* fios e fumaça de aço nas costas */
  const stacks=[];
  for(let k=0;k<3;k++){const st=cyl(.04,.05,.35,rust,8);A(spine,st,-.25+k*.25,1.35,-.35).rotation.x=-.3;stacks.push(st)}
  finishModel(g);
  g.userData={arms,legs,head,halves,eyes,hatch};
  return{
    kind:'bolinhao',parts:{hip,spine,head,arms,legs,crown,stacks,eglow,eye2M},
    group:g,head,eyeM,coreM,furnM,furG,coreG,
    update(t,dt,p){
      const sc=p.scare||0,fl=p.flinch||0,roar=p.roar||0,walk=dv(p.walk,0);
      S.maw=dmp(S.maw,sc?1:dv(p.maw,0),sc?16:9,dt);
      S.furn=dmp(S.furn,sc?1.4:dv(p.furnace,.3),6,dt);
      S.reach=dmp(S.reach,sc?1:dv(p.reach,0),8,dt);
      S.stag=dmp(S.stag,dv(p.stagger,0),7,dt);
      S.slam=dmp(S.slam,dv(p.slam,0),12,dt);
      S.roar=dmp(S.roar,sc?1:roar,8,dt);
      S.crouch=dmp(S.crouch,dv(p.crouch,0),7,dt);
      const wp=t*3.2,bob=Math.abs(Math.sin(wp))*.1*walk;
      hip.position.y=1.3-S.crouch*.35+bob-S.stag*.1+Math.sin(t*1.1)*.015+(S.roar*.08);
      hip.rotation.x=.12+S.crouch*.3-S.stag*.35-S.roar*.3+S.slam*.35+(sc?.2:0);
      hip.rotation.z=Math.sin(wp)*.05*walk+Math.sin(t*37)*.04*fl+Math.sin(t*20)*.015*(S.roar);
      spine.rotation.x=-.2+S.roar*-.15;
      S.hx=dmp(S.hx,dv(p.headX,0)-S.roar*.55+S.stag*.4+(sc?Math.sin(t*33)*.1:0)-fl*.35,9,dt);
      S.hy=dmp(S.hy,dv(p.headY,0)+Math.sin(t*.5)*.1+(S.roar>.3?Math.sin(t*24)*.06:0)+Math.sin(t*41)*.2*fl,9,dt);
      head.rotation.x=S.hx-.1;head.rotation.y=S.hy;head.rotation.z=S.stag*Math.sin(t*3)*.2+(p.tilt||0)+Math.sin(t*.7)*.05;
      /* mandíbula partida: metades batem e abrem para os lados */
      const chat=S.maw>.2?Math.sin(t*(sc?30:14))*.06:0;
      halves.forEach(h=>{h.hj.rotation.y=h.s*(.1+S.maw*1.0+chat);h.hj.rotation.z=h.s*S.maw*.2});
      furG.material.opacity=Math.min(1,S.maw*S.furn*.9);furG.scale.setScalar(.8+S.maw*1.6);
      furnM.emissiveIntensity=S.furn*(1.2+Math.sin(t*9)*.25+Math.random()*.3*S.maw);
      coreM.emissiveIntensity=1.4+S.furn*1.6+Math.sin(t*5)*.4+fl*4*Math.random();
      coreG.material.opacity=Math.min(1,.4+S.furn*.4+fl*.4);coreG.scale.setScalar(.9+S.furn*.4+Math.sin(t*5)*.08);
      const ge=gaze.step(t,dt,dv(p.lock,0),fl);
      eyes.forEach((e,i)=>{e.rotation.y=ge[i].x;e.rotation.x=ge[i].y});
      const blink=Math.max(0,Math.sin(t*.6)-.99)*100,eo=dv(p.eyes,1);
      lids.forEach((l,i)=>{l.rotation.x=-.3-(1-eo)*1.4+Math.min(1,blink+fl)*1.8});
      eyeM.emissiveIntensity=2.4*eo*(.85+Math.sin(t*11)*.1)+fl*3*Math.random();
      eye2M.emissiveIntensity=(2+Math.sin(t*23)*1.2*(Math.random()<.2?1:.2))*eo;
      eglow.forEach((s,i)=>{s.material.opacity=.7*eo*(i?(.7+Math.random()*.3):1);s.scale.setScalar(.5+S.furn*.2)});
      hatch.children.forEach(c=>{if(c.userData&&c.userData.s)c.position.x=c.userData.s*(.1+S.maw*.08+fl*.1)});
      for(const a of arms){
        const ph=Math.sin(wp+(a.s>0?0:Math.PI))*.5*walk;
        const rx=-.05+ph-S.reach*1.55+S.stag*.5-S.roar*.9-S.slam*(-2.2);
        a.sh.rotation.x=rx;a.sh.rotation.z=a.s*(.22+S.roar*.9+S.stag*.2+S.reach*.05);
        a.el.rotation.x=-.3-S.reach*.5-S.roar*.5-S.stag*.4;
        a.hd.rotation.x=-.15;
        a.cls.forEach((c,i)=>{c.f1.rotation.x=-.2-S.reach*.6-S.roar*.4+Math.sin(t*(sc?34:4)+i)*(sc?.3:.05);c.f2.rotation.x=-.3-S.reach*.5});
      }
      for(const l of legs){
        const ph=Math.sin(wp+(l.s>0?Math.PI:0));
        l.hp.rotation.x=ph*.55*walk-S.crouch*.7+S.stag*.2;l.kn.rotation.x=Math.max(0,-ph)*.9*walk+S.crouch*1.2;l.ft.rotation.x=-l.hp.rotation.x*.6-l.kn.rotation.x*.4;
        l.hp.rotation.z=l.s*(.08+S.roar*.1);
      }
      stacks.forEach((s,i)=>{s.rotation.z=Math.sin(t*2+i)*.03});
    }
  };
}
