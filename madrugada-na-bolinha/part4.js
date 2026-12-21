/* ---------- texturas gastas dos animatrônicos ---------- */
TEX.scales=canvasTex(256,256,(g,w,h)=>{
  const r=mulberry(21);
  g.fillStyle='#24602f';g.fillRect(0,0,w,h);
  const s=24;
  for(let y=-1;y<h/(s*.75)+1;y++)for(let x=-1;x<w/s+1;x++){
    const px=x*s+(y&1?s/2:0),py=y*s*.75;
    g.fillStyle='hsl('+(125+r()*16)+','+(36+r()*14)+'%,'+(26+r()*13)+'%)';
    g.beginPath();g.moveTo(px-s/2,py-s*.1);g.quadraticCurveTo(px-s/2,py+s*.62,px,py+s*.62);g.quadraticCurveTo(px+s/2,py+s*.62,px+s/2,py-s*.1);g.quadraticCurveTo(px,py-s*.4,px-s/2,py-s*.1);g.fill();
    g.strokeStyle='rgba(6,28,12,.6)';g.lineWidth=1.5;g.stroke();
    g.fillStyle='rgba(190,230,150,.12)';g.fillRect(px-s*.2,py+s*.05,s*.4,2);
  }
  for(let i=0;i<14;i++){g.fillStyle='rgba(176,160,110,'+(.05+r()*.1)+')';g.beginPath();g.ellipse(r()*w,r()*h,6+r()*20,4+r()*12,r()*3,0,TAU);g.fill()}
  g.strokeStyle='rgba(215,225,190,.35)';g.lineWidth=1;
  for(let i=0;i<22;i++){const x=r()*w,y=r()*h,a=r()*TAU,l=8+r()*24;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  for(let i=0;i<8;i++){g.fillStyle='rgba(10,8,4,'+(.12+r()*.12)+')';g.beginPath();g.ellipse(r()*w,r()*h,10+r()*26,8+r()*14,r()*3,0,TAU);g.fill()}
  speckle(g,w,h,600,.25);
},2,2);
TEX.bellyP=canvasTex(128,128,(g,w,h)=>{
  const r=mulberry(33);
  g.fillStyle='#cdd79e';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=14){
    const gr=g.createLinearGradient(0,y,0,y+14);gr.addColorStop(0,'rgba(255,255,230,.25)');gr.addColorStop(1,'rgba(70,80,30,.35)');
    g.fillStyle=gr;g.fillRect(0,y,w,14);
    g.fillStyle='rgba(60,60,20,.5)';g.fillRect(0,y+13,w,1.5);
  }
  for(let i=0;i<7;i++){g.fillStyle='rgba(90,60,20,'+(.12+r()*.15)+')';g.beginPath();g.ellipse(r()*w,r()*h,5+r()*14,4+r()*9,r()*3,0,TAU);g.fill()}
  speckle(g,w,h,300,.3);
},1,1);
TEX.apron=canvasTex(128,128,(g,w,h)=>{
  const r=mulberry(7);
  g.fillStyle='#ece5d0';g.fillRect(0,0,w,h);
  g.fillStyle='rgba(190,40,40,.82)';
  for(let y=0;y<8;y++)for(let x=0;x<8;x++)if((x+y)&1)g.fillRect(x*16,y*16,16,16);
  for(let i=0;i<9;i++){g.fillStyle='rgba(70,40,10,'+(.18+r()*.25)+')';g.beginPath();g.ellipse(r()*w,r()*h,4+r()*16,3+r()*10,r()*3,0,TAU);g.fill()}
  const gr=g.createLinearGradient(0,h*.55,0,h);gr.addColorStop(0,'rgba(20,10,0,0)');gr.addColorStop(1,'rgba(20,10,0,.5)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='#17110d';for(let i=0;i<3;i++){g.beginPath();g.moveTo(10+i*40,h-6);g.lineTo(18+i*40,h-30-r()*10);g.lineTo(26+i*40,h-6);g.fill()}
  g.strokeStyle='rgba(30,20,10,.5)';g.lineWidth=1;g.setLineDash([3,3]);g.strokeRect(4,4,w-8,h-8);
  speckle(g,w,h,300,.25);
},1,1);
TEX.badge=canvasTex(64,24,(g,w,h)=>{
  g.fillStyle='#f2efe4';g.fillRect(0,0,w,h);g.fillStyle='#c23a3a';g.fillRect(0,0,w,5);
  g.fillStyle='#222';g.font='bold 12px sans-serif';g.textAlign='center';g.fillText('JORJÃO',w/2,19);
},1,1);
TEX.hat=canvasTex(128,128,(g,w,h)=>{
  const r=mulberry(9);
  g.fillStyle='#ece9df';g.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=w/12){const gr=g.createLinearGradient(x,0,x+w/12,0);gr.addColorStop(0,'rgba(80,70,50,.35)');gr.addColorStop(.35,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(80,70,50,.18)');g.fillStyle=gr;g.fillRect(x,0,w/12,h)}
  for(let i=0;i<8;i++){g.fillStyle='rgba(110,80,30,'+(.1+r()*.2)+')';g.beginPath();g.ellipse(r()*w,r()*h,4+r()*14,3+r()*9,r()*3,0,TAU);g.fill()}
  speckle(g,w,h,200,.2);
},1,1);
TEX.rust=canvasTex(128,128,(g,w,h)=>{
  const r=mulberry(13);
  g.fillStyle='#5d636e';g.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){g.strokeStyle='rgba('+(r()<.5?'210,220,235':'20,24,30')+','+(.1+r()*.2)+')';g.lineWidth=1;const y=r()*h;g.beginPath();g.moveTo(0,y);g.lineTo(w,y+r()*8-4);g.stroke()}
  for(let i=0;i<10;i++){g.fillStyle='rgba(150,70,25,'+(.18+r()*.3)+')';g.beginPath();g.ellipse(r()*w,r()*h,5+r()*16,3+r()*10,r()*3,0,TAU);g.fill()}
  speckle(g,w,h,300,.3);
},1,1);
TEX.mouse=canvasTex(256,256,(g,w,h)=>{
  const r=mulberry(41);
  g.fillStyle='#a8a2bd';g.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){
    const x=r()*w,y=r()*h,a=1.2+r()*.6,l=4+r()*6;
    g.strokeStyle='hsla(255,'+(8+r()*10)+'%,'+(48+r()*34)+'%,.4)';g.lineWidth=1;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();
  }
  for(let i=0;i<9;i++){g.fillStyle='rgba(60,50,40,'+(.12+r()*.2)+')';g.beginPath();g.ellipse(r()*w,r()*h,10+r()*28,6+r()*16,r()*3,0,TAU);g.fill()}
  g.fillStyle='#2b2f38';g.beginPath();g.moveTo(150,70);g.lineTo(196,64);g.lineTo(206,98);g.lineTo(160,106);g.fill();
  g.strokeStyle='rgba(20,18,24,.8)';g.lineWidth=2;g.beginPath();g.moveTo(20,200);g.lineTo(120,190);g.stroke();
  g.lineWidth=1.5;for(let x=24;x<120;x+=10){g.beginPath();g.moveTo(x,190+(x-20)*-.1-4);g.lineTo(x+2,190+(x-20)*-.1+6);g.stroke()}
  speckle(g,w,h,500,.25);
},1,1);
TEX.cheese=canvasTex(128,128,(g,w,h)=>{
  const r=mulberry(17);
  g.fillStyle='#f1c33c';g.fillRect(0,0,w,h);
  for(let i=0;i<9;i++){
    const x=r()*w,y=r()*h,rr=5+r()*10;
    g.fillStyle='#b9861a';g.beginPath();g.arc(x,y,rr,0,TAU);g.fill();
    g.fillStyle='#8a5d10';g.beginPath();g.arc(x+1,y+2,rr*.72,0,TAU);g.fill();
    g.strokeStyle='rgba(255,236,150,.8)';g.lineWidth=1.5;g.beginPath();g.arc(x,y,rr,Math.PI*.9,Math.PI*1.6);g.stroke();
  }
  for(let i=0;i<5;i++){g.fillStyle='rgba(90,50,10,'+(.12+r()*.15)+')';g.beginPath();g.ellipse(r()*w,r()*h,6+r()*14,4+r()*8,r()*3,0,TAU);g.fill()}
  speckle(g,w,h,200,.25);
},1,1);

/* ---------- ferramentas de modelagem ---------- */
function limb(parent,a,b,r,m,seg){
  const A=new THREE.Vector3(a[0],a[1],a[2]),B=new THREE.Vector3(b[0],b[1],b[2]);
  const d=B.clone().sub(A),len=d.length();
  const c=cyl(r,r*.88,len,m,seg||8);
  c.position.copy(A).addScaledVector(d,.5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
  parent.add(c);return c;
}
const NS=o=>{o.userData.ns=1;return o};            /* detalhe pequeno: não projeta sombra */
function finishModel(g){g.traverse(o=>{if(o.isMesh){o.castShadow=!(o.userData&&o.userData.ns);o.receiveShadow=true}})}
function faceRot(o,face){if(face==='z')o.rotation.x=Math.PI/2;else if(face==='x')o.rotation.z=Math.PI/2;return o}
function bolt(p,x,y,z,r,face){if(LOW)return null;const b=NS(faceRot(cyl(r,r,r*.8,MAT.steel,6),face||'z'));b.position.set(x,y,z);p.add(b);return b}
function ring(p,R,tube,m,x,y,z,face){const t=NS(M(new THREE.TorusGeometry(R,tube,6,16),m,false));t.position.set(x,y,z);if(face==='x')t.rotation.y=Math.PI/2;else if(face==='y')t.rotation.x=Math.PI/2;p.add(t);return t}
function piston(p,a,b,r){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];NS(limb(p,a,m,r*1.6,MAT.joint,7));NS(limb(p,m,b,r*.8,MAT.steel,6))}
function cable(p,pts,r,m){for(let i=0;i<pts.length-1;i++)NS(limb(p,pts[i],pts[i+1],r,m,5));if(!LOW)for(let i=1;i<pts.length-1;i++)p.add(at(NS(sph(r*1.1,m,5,4)),pts[i][0],pts[i][1],pts[i][2]))}
function gear(p,x,y,z,R,teeth,m,face){
  const gp=pivot(x,y,z);gp.add(NS(cyl(R,R,R*.35,m,14)));
  for(let i=0;i<teeth;i++){const a=i/teeth*TAU,t=NS(box(R*.34,R*.35,R*.3,m));t.position.set(Math.cos(a)*R,0,Math.sin(a)*R);t.rotation.y=-a;gp.add(t)}
  faceRot(gp,face||'z');p.add(gp);return gp;
}

/* ---------- Jorjão: jacaré de touca de cozinheiro, segura a porta ---------- */
function buildJorjao(){
  const g=new THREE.Group();
  const skin=mat(0xffffff,{map:TEX.scales,roughness:.6}),skinD=mat(0xaabfa6,{map:TEX.scales,roughness:.7});
  const belly=mat(0xffffff,{map:TEX.bellyP,roughness:.65});
  const rust=mat(0xffffff,{map:TEX.rust,roughness:.45,metalness:.75});
  const steel=MAT.steel,joint=MAT.joint,tooth=MAT.tooth;
  const pinkM=mat(0xc9545f,{roughness:.5}),redW=mat(0xc23a3a,{roughness:.5}),blueW=mat(0x3a6fc2,{roughness:.5});
  const eyeM=emi(0xffd23f,2),ledM=emi(0xff3030,1.8),grnM=emi(0x40ff70,1.4);
  const lidM=mat(0xaabfa6,{map:TEX.scales,roughness:.7,side:THREE.DoubleSide});
  const rnd=mulberry(77);

  /* corpo inferior: pernas */
  const legs=[];
  for(const sx of [-1,1]){
    const hip=pivot(sx*.26,.95,0);g.add(hip);
    hip.add(sph(.19,joint,14,10));
    ring(hip,.17,.022,steel,sx*.13,0,0,'x');
    bolt(hip,sx*.19,.06,.06,.025,'x');bolt(hip,sx*.19,-.06,-.06,.025,'x');
    hip.add(at(cyl(.17,.2,.5,skin,14),0,-.27,0));
    piston(hip,[0,-.08,-.2],[0,-.5,-.15],.03);
    const knee=pivot(0,-.52,0);hip.add(knee);
    knee.add(sph(.15,joint,12,10));
    knee.add(at(faceRot(cyl(.09,.09,.04,steel,12),'z'),0,0,.15));
    bolt(knee,0,.05,.175,.016,'z');bolt(knee,0,-.05,.175,.016,'z');
    knee.add(at(cyl(.15,.12,.45,skin,14),0,-.235,0));
    knee.add(at(box(.1,.24,.03,rust),sx*-.03,-.2,.135));
    NS(limb(knee,[-.03,-.1,.1],[-.03,-.34,.1],.012,steel,5));
    ring(knee,.125,.02,steel,0,-.46,0,'y');
    knee.add(at(sph(.1,joint,10,8),0,-.46,0));
    knee.add(at(box(.3,.1,.5,skinD),0,-.4,.12));
    for(let i=0;i<3;i++){
      knee.add(at(faceRot(cyl(.04,.045,.16,skinD,8),'z'),-.09+i*.09,-.42,.42));
      const cl=cone(.032,.1,tooth,6);cl.rotation.x=Math.PI/2+.3;knee.add(at(cl,-.09+i*.09,-.43,.54));
    }
    legs.push({hip,knee});
  }
  const pel=sph(.4,skinD,16,12);pel.position.set(0,.95,0);pel.scale.set(1.05,.7,.8);g.add(pel);

  /* tronco inteiro numa articulação no quadril (para recuar com o susto) */
  const up=pivot(0,.95,0);g.add(up);
  const U=pivot(0,-.95,0);up.add(U);
  const torso=sph(.55,skin,22,16);torso.position.set(0,1.35,0);torso.scale.set(.95,1.15,.8);U.add(torso);
  const bel=sph(.5,belly,16,12);bel.position.set(0,1.28,.3);bel.scale.set(.78,1.0,.3);U.add(bel);
  /* avental: saia aberta em leque, babador, alças, bolso e crachá */
  const apM=mat(0xffffff,{map:TEX.apron,roughness:.95,side:THREE.DoubleSide});
  [[0,.34,.49,0],[-.3,.2,.43,-.45],[.3,.2,.43,.45]].forEach(a=>{
    const p=box(a[1]*2.2,.6,.03,apM);p.position.set(a[0],1.02,a[2]);p.rotation.y=a[3];p.rotation.x=-.06;U.add(p);
  });
  U.add(at(box(.36,.34,.03,apM),.06,1.52,.46));
  U.add(at(box(.22,.15,.025,mat(0xd7cfb8,{roughness:.9})),.12,.92,.52));
  U.add(at(box(.14,.06,.012,mat(0xffffff,{map:TEX.badge,roughness:.6})),.02,1.5,.485));
  for(const sx of [-1,1]){const st=box(.04,.5,.02,apM);st.position.set(sx*.14+.06,1.78,.28);st.rotation.x=-.75;st.rotation.z=-sx*.12;U.add(st)}
  /* painel aberto no peito, deixando ver o esqueleto */
  const hatch=pivot(-.31,1.62,.31);hatch.rotation.y=-.55;U.add(hatch);
  hatch.add(at(box(.3,.04,.05,steel),0,.17,0));hatch.add(at(box(.3,.04,.05,steel),0,-.17,0));
  hatch.add(at(box(.04,.3,.05,steel),-.15,0,0));hatch.add(at(box(.04,.3,.05,steel),.15,0,0));
  hatch.add(at(box(.26,.3,.06,MAT.black),0,0,-.012));
  hatch.add(at(NS(cyl(.012,.012,.3,steel,6)),.03,0,.012));
  for(let k=-1;k<=1;k++)hatch.add(at(NS(box(.2,.02,.025,steel)),.03,k*.08,.02));
  const hg=gear(hatch,-.06,.06,.03,.058,9,rust,'z');
  const hg2=gear(hatch,-.01,-.05,.032,.04,7,steel,'z');
  cable(hatch,[[.09,.13,.035],[.1,.02,.04],[.07,-.1,.035]],.01,redW);
  cable(hatch,[[.06,.14,.03],[.12,.04,.03],[.1,-.12,.03]],.008,blueW);
  hatch.add(at(NS(sph(.014,grnM,6,5)),-.1,-.11,.035));
  const hdoor=pivot(-.15,0,.03);hdoor.rotation.y=-1.0;hatch.add(hdoor);
  hdoor.add(at(box(.28,.32,.02,rust),.14,0,0));
  hdoor.add(at(box(.1,.05,.005,mat(0xd8b028,{roughness:.6})),.14,.08,.012));
  bolt(hdoor,.24,.12,.012,.014,'z');
  /* espinhos dorsais */
  [[1.88,-.30],[1.62,-.40],[1.36,-.43],[1.1,-.4]].forEach((s,i)=>{
    const c=cone(.07-i*.008,.22-i*.02,skinD,6);c.rotation.x=-1.3-i*.05;U.add(at(c,0,s[0],s[1]));
  });
  /* pescoço mecânico */
  U.add(at(cyl(.2,.24,.22,joint,12),0,2.0,.04));
  ring(U,.22,.02,steel,0,2.06,.04,'y');ring(U,.23,.02,steel,0,1.94,.04,'y');
  [-1,0,1].forEach(k=>cable(U,[[k*.1,1.92,-.02],[k*.12,2.06,-.06],[k*.08,2.2,-.02]],.012,k?redW:blueW));

  /* braços */
  const arms=[];
  for(const sx of [-1,1]){
    const sh=pivot(sx*.62,1.75,0);U.add(sh);
    sh.add(sph(.18,joint,14,10));
    sh.add(at(faceRot(cyl(.1,.1,.05,steel,12),'x'),sx*.14,0,0));
    bolt(sh,sx*.17,.05,.05,.017,'x');bolt(sh,sx*.17,-.05,-.05,.017,'x');
    sh.add(at(cyl(.125,.105,.55,skin,14),0,-.3,0));
    sh.add(at(box(.02,.22,.1,rust),sx*.115,-.32,.03));
    piston(sh,[0,-.1,-.12],[0,-.55,-.1],.024);
    const el=pivot(0,-.58,0);sh.add(el);
    el.add(sph(.125,joint,12,10));ring(el,.11,.018,steel,0,0,0,'y');
    el.add(at(cyl(.1,.085,.5,skin,14),0,-.28,0));
    el.add(at(box(.06,.2,.02,rust),-sx*.01,-.26,.088));
    cable(el,[[0,-.06,-.09],[.02,-.28,-.1],[0,-.5,-.08]],.012,sx<0?redW:blueW);
    const hand=pivot(0,-.57,0);el.add(hand);
    hand.add(at(box(.22,.15,.14,skinD),0,-.04,0));
    ring(hand,.09,.016,steel,0,.04,0,'y');
    bolt(hand,-.06,-.04,.075,.014,'z');bolt(hand,.06,-.04,.075,.014,'z');
    const fingers=[];
    for(let i=0;i<4;i++){
      const f1=pivot(-.075+i*.05,-.11,.03);hand.add(f1);
      f1.add(at(faceRot(cyl(.02,.017,.1,skinD,6),'y'),0,-.05,0));
      const f2=pivot(0,-.1,0);f1.add(f2);
      f2.add(at(sph(.02,joint,6,5),0,0,0));
      f2.add(at(cyl(.017,.013,.09,skinD,6),0,-.045,0));
      const fc=cone(.017,.07,tooth,5);fc.rotation.x=Math.PI;f2.add(at(fc,0,-.12,0));
      fingers.push({f1,f2});
    }
    let spat=null;
    if(sx>0){
      spat=pivot(0,-.06,.07);hand.add(spat);
      spat.add(at(cyl(.014,.014,.46,MAT.joint,6),0,-.15,.04));
      spat.add(at(box(.14,.1,.012,steel),0,-.43,.04));
      spat.rotation.x=-1.0;
    }
    arms.push({sh,el,hand,sx,fingers,spat});
  }

  /* cabeça */
  const head=pivot(0,2.22,.08);U.add(head);
  const cran=sph(.3,skin,18,14);cran.scale.set(1,.85,1.1);head.add(cran);
  head.add(at(box(.36,.17,.34,skin),0,-.03,.36));
  head.add(at(box(.3,.15,.32,skin),0,-.04,.63));
  const nose=sph(.15,skin,14,10);nose.scale.set(1,.72,1);head.add(at(nose,0,-.03,.8));
  for(const sx of [-1,1]){
    head.add(at(NS(sph(.024,MAT.black,6,6)),sx*.06,.03,.93));
    head.add(at(NS(sph(.018,skinD,6,5)),sx*.16,.06,.4));
    head.add(at(NS(sph(.018,skinD,6,5)),sx*.12,.055,.62));
  }
  for(let i=0;i<4;i++){const rb=NS(sph(.034-i*.004,skinD,6,5));rb.scale.set(1,.6,1.3);head.add(at(rb,0,.08,.36+i*.14))}
  head.add(at(NS(box(.012,.012,.2,MAT.black)),.1,.07,.52));
  head.add(at(NS(box(.012,.1,.012,MAT.black)),.1,.04,.52));
  head.add(at(NS(box(.012,.1,.012,MAT.black)),.14,.04,.5));
  /* mandíbula */
  head.add(at(box(.26,.03,.5,mat(0x5a1a20,{roughness:.7})),0,-.115,.45));
  const jaw=pivot(0,-.11,.1);head.add(jaw);
  jaw.add(at(box(.32,.09,.6,skinD),0,-.05,.32));
  const jf=sph(.16,skinD,12,8);jf.scale.set(1,.55,1);jaw.add(at(jf,0,-.05,.64));
  const tg=NS(sph(.09,pinkM,10,6));tg.scale.set(1,.28,2.3);jaw.add(at(tg,0,0,.36));
  for(let i=0;i<8;i++){
    for(const sx of [-1,1]){
      const hgt=.05+rnd()*.06,broken=rnd()<.12;
      const tu=cone(.022,broken?.03:hgt,tooth,5);tu.position.set(sx*(.16-i*.006),-.145,.18+i*.08);tu.rotation.z=Math.PI+(rnd()-.5)*.25;head.add(NS(tu));
      const tl=cone(.02,.04+rnd()*.05,tooth,5);tl.position.set(sx*(.145-i*.005),.01,.2+i*.075);tl.rotation.z=(rnd()-.5)*.25;jaw.add(NS(tl));
    }
  }
  for(const sx of [-1,1]){
    head.add(at(faceRot(cyl(.055,.055,.025,steel,12),'x'),sx*.305,-.1,.12));
    bolt(head,sx*.32,-.1,.12,.014,'x');
    head.add(at(box(.025,.13,.1,steel),sx*.305,.0,.24));
    bolt(head,sx*.32,.03,.22,.011,'x');bolt(head,sx*.32,-.03,.27,.011,'x');
  }
  /* bochecha rasgada com placa metálica e LED */
  head.add(at(box(.02,.12,.2,rust),.29,.07,.3));
  head.add(at(NS(sph(.014,ledM,6,5)),.3,.1,.36));
  /* olhos */
  const glows=[],lids=[],eyesJ=[];
  for(const sx of [-1,1]){
    head.add(at(sph(.11,skin,12,10),sx*.17,.22,.18));
    head.add(at(NS(sph(.098,MAT.black,10,8)),sx*.17,.225,.22));
    const ep=pivot(sx*.17,.24,.27);head.add(ep);ep.add(sph(.075,eyeM,12,10));ep.add(at(NS(box(.014,.11,.012,MAT.black)),0,0,.073));eyesJ.push(ep);
    ring(head,.083,.016,MAT.joint,sx*.17,.24,.255);
    const lp=pivot(sx*.17,.24,.27);head.add(lp);
    const lid=NS(M(new THREE.SphereGeometry(.088,14,8,0,TAU,0,Math.PI/2),lidM,false));lp.add(lid);
    lp.rotation.z=-sx*.32;lids.push(lp);
    const brow=box(.16,.04,.13,skinD);brow.position.set(sx*.17,.34,.2);brow.rotation.z=-sx*.35;head.add(brow);
    const gs=glowSprite(0xffd23f,.6,.8);gs.position.set(0,0,.07);ep.add(gs);glows.push(gs);
  }
  /* touca de cozinheiro amassada */
  const hatP=pivot(0,.34,0);hatP.rotation.z=.07;hatP.rotation.x=-.05;head.add(hatP);
  hatP.add(at(cyl(.255,.255,.07,mat(0xe8493b,{roughness:.6}),20),0,-.03,0));
  hatP.add(at(cyl(.25,.235,.3,mat(0xffffff,{map:TEX.hat,roughness:.9}),24),0,.15,0));
  const puff=sph(.3,mat(0xffffff,{map:TEX.hat,roughness:.9}),18,12);puff.scale.set(1.05,.58,1.05);hatP.add(at(puff,0,.42,0));
  const puff2=sph(.19,mat(0xf4f1e6,{roughness:.9}),12,8);puff2.scale.set(1,.7,1);hatP.add(at(puff2,.13,.6,.06));
  const puff3=sph(.15,mat(0xf4f1e6,{roughness:.9}),12,8);puff3.scale.set(1,.7,1);hatP.add(at(puff3,-.12,.57,-.08));

  /* cauda */
  const tail=pivot(0,.95,-.3);g.add(tail);
  const segs=[];let parent=tail;
  [[.2,.17],[.17,.14],[.14,.1],[.1,.06],[.06,.03]].forEach((r,i)=>{
    const p=pivot(0,0,i?-.4:0);parent.add(p);
    const s=cyl(r[1],r[0],.4,i%2?skin:skinD,12);s.rotation.x=Math.PI/2;s.position.z=-.2;p.add(s);
    const sp=cone(.05+(4-i)*.006,.14,MAT.furDark,5);sp.position.set(0,r[0]+.035,-.2);p.add(NS(sp));
    if(i<4){const rg=ring(p,r[1]+.005,.014,steel,0,0,-.4,'z');rg.scale.set(1,1,1)}
    if(i===4){const tp=cone(.03,.16,steel,6);tp.rotation.x=-Math.PI/2;p.add(at(tp,0,0,-.46))}
    segs.push(p);parent=p;
  });
  finishModel(g);
  g.userData={legs,arms,head,jaw,torso,tail:segs,glows,eyeM,lids};
  const gazeJ=makeGaze(),sj={hy:0,hx:0,jw:0,walk:0};
  return{
    group:g,head,eyeM,
    update(t,dt,p){
      const walk=p.walk||0,jawO=p.jaw||0,grip=p.grip||0,fl=p.flinch||0,sc=p.scare||0;
      sj.walk=dmp(sj.walk,walk,7,dt);
      const sw=Math.sin(t*5.2)*.55*walk;
      legs[0].hip.rotation.x=sw;legs[1].hip.rotation.x=-sw;
      legs[0].knee.rotation.x=Math.max(0,-sw)*.9;legs[1].knee.rotation.x=Math.max(0,sw)*.9;
      g.position.y=(p.baseY||0)+Math.abs(Math.sin(t*5.2))*.06*walk;
      torso.scale.y=1.15+Math.sin(t*1.6)*.012;
      up.rotation.x=.05*grip-.26*fl+Math.sin(t*1.2)*.01;
      up.rotation.z=Math.sin(t*47)*.035*fl;
      /* cabeça: varre o corredor, segue o jogador pela fresta, balança no passo e se debate no susto */
      sj.hy=dmp(sj.hy,Math.sin(t*.7)*.18*(1-grip)*(1-fl)+dv(p.look,0)*grip,8,dt);
      sj.hx=dmp(sj.hx,.08*grip+Math.sin(t*1.1)*.02-.55*fl+(sc?.15:0),10,dt);
      head.rotation.y=sj.hy+Math.sin(t*3)*.01+Math.sin(t*38)*.05*fl+(sc?Math.sin(t*31)*.16:0)+Math.sin(t*5.2*.5)*.05*sj.walk;
      head.rotation.x=sj.hx+Math.abs(Math.sin(t*5.2))*.05*sj.walk;
      head.rotation.z=Math.sin(t*.9)*.03+(sc?Math.sin(t*27)*.1:0);
      jaw.rotation.x=Math.max(jawO*.75,fl*.8,sc?.95:0)+Math.sin(t*6.5)*.025+(grip>0?.12+Math.sin(t*9)*.04:0)+fl*Math.sin(t*34)*.12+Math.max(0,Math.sin(t*14))*.05*sj.walk+(sc?Math.sin(t*30)*.09:0);
      const gj=gazeJ.step(t,dt,Math.max(grip,dv(p.lock,0)),fl);
      eyesJ.forEach((e,i)=>{e.rotation.y=gj[i].x*.7-sj.hy*.4;e.rotation.x=gj[i].y*.7});
      const blink=Math.max(0,Math.sin(t*.9+1.2)-.985)*66;
      lids.forEach(l=>{l.rotation.x=-.45+Math.min(1,blink+fl*1.05)*1.95});
      glows.forEach(gl=>gl.material.opacity=.8*(1-Math.min(1,fl*.4)));
      for(const a of arms){
        const gripArm=a.sx<0?grip:0,face=a.sx>0?fl:fl*.35;
        a.sh.rotation.x=lerp(Math.sin(t*5.2+(a.sx>0?Math.PI:0))*.5*walk+Math.sin(t*1.3)*.03,-1.42,gripArm)+(p.reach?-.5*p.reach*(a.sx<0?1:.6):0)+(a.sx>0?-2.1*face:-.5*face);
        a.sh.rotation.z=lerp(a.sx*.05,0,gripArm)-a.sx*.5*face;
        a.el.rotation.x=lerp(-.15*walk,-.25,gripArm)+(p.reach?-.4*p.reach:0)-(a.sx>0?1.5:.4)*face;
        a.hand.rotation.x=gripArm*.3;
        const curl=.25+gripArm*.9+face*.8+(p.reach?.2:0);
        a.fingers.forEach((f,i)=>{f.f1.rotation.x=-curl*.5;f.f2.rotation.x=-curl*.9});
        if(a.spat)a.spat.rotation.x=-1.0+Math.sin(t*1.7)*.04-face*.4;
      }
      hatP.rotation.z=.07+Math.sin(t*41)*.03*fl;
      segs.forEach((s,i)=>{s.rotation.y=Math.sin(t*1.3+i*.7)*.14+Math.sin(t*30+i)*.12*fl});
      hg.rotation.y=t*(.8+fl*5);hg2.rotation.y=-t*(1.3+fl*7);
      hdoor.rotation.y=-1.0+Math.sin(t*1.1)*.03-fl*.2;
      ledM.emissiveIntensity=(Math.sin(t*3)>.5?1.8:.2)+fl*2;
      grnM.emissiveIntensity=1+Math.sin(t*7)*.5;
      const fk=.65+Math.sin(t*23)*.05+Math.sin(t*3.7)*.15;
      eyeM.emissiveIntensity=2*fk+fl*(2+Math.random()*3)+(sc?2:0);
      glitchApply(g,p.glitch||0,t);
    }
  };
}
