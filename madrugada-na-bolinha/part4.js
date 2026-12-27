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

/* ---------- superfícies lisas e peças afiladas ---------- */
const sz=(o,x,y,z)=>(o.scale.set(x,y,z),o);
/* secs: [z, meiaLargura, topo, base, quadratura] em z crescente */
function loftG(secs,seg,sub){
  seg=seg||24;sub=sub||3;
  const S=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  const q=secs.map(s=>[s[0],s[1],s[2],s[3],s[4]||2]);
  for(let i=0;i<q.length-1;i++){const a=q[Math.max(0,i-1)],b=q[i],c=q[i+1],d=q[Math.min(q.length-1,i+2)];
    for(let k=0;k<sub;k++)S.push(b.map((v,j)=>cr(a[j],b[j],c[j],d[j],k/sub)))}
  S.push(q[q.length-1]);
  const n=S.length,R=seg+1,P=[],U=[],I=[];
  for(let i=0;i<n;i++){const[z,w,top,bot,sq]=S[i],cy=(top+bot)/2,h=Math.max(.001,(top-bot)/2),e=2/sq;
    for(let k=0;k<=seg;k++){const a=k/seg*TAU,c=Math.cos(a),s=Math.sin(a);
      P.push(Math.sign(c)*Math.pow(Math.abs(c),e)*Math.max(.001,w),cy+Math.sign(s)*Math.pow(Math.abs(s),e)*h,z);U.push(k/seg*2,i/(n-1)*2)}}
  for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=i*R+k,b=a+1,c=a+R,d=c+1;I.push(a,b,c,b,d,c)}
  const cap0=I.length;
  [[0,-1],[n-1,1]].forEach(([i,dir])=>{const c=P.length/3;P.push(0,(S[i][2]+S[i][3])/2,S[i][0]);U.push(.5,.5);
    for(let k=0;k<seg;k++){const a=i*R+k;if(dir<0)I.push(c,a+1,a);else I.push(c,a,a+1)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const N=g.attributes.normal,v=new THREE.Vector3(),u=new THREE.Vector3();
  for(let i=0;i<n;i++){const a=i*R,b=a+seg;v.fromBufferAttribute(N,a).add(u.fromBufferAttribute(N,b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}
  /* tampas com vértices e UV planos próprios (senão a textura faz um redemoinho na ponta) */
  const nn=Array.from(N.array),dup=new Map();
  for(let j=cap0;j<I.length;j++){const o=I[j];if(o>=n*R)continue;
    if(!dup.has(o)){const i=Math.floor(o/R);dup.set(o,P.length/3);P.push(P[o*3],P[o*3+1],P[o*3+2]);nn.push(nn[o*3],nn[o*3+1],nn[o*3+2]);U.push(.5+P[o*3]*2,.5+(P[o*3+1]-(S[i][2]+S[i][3])/2)*2)}
    I[j]=dup.get(o)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  return g;
}
const loft=(secs,m,seg,sub)=>M(loftG(secs,seg,sub),m);
/* em pé: secs = [y, meiaLargura, frente, costas, quadratura] em y crescente */
function loftY(secs,m,seg,sub){const o=M(loftG(secs.map(s=>[s[0],s[1],s[3],-s[2],s[4]]),seg,sub),m);o.rotation.x=-Math.PI/2;return o}
/* tubo curvo que afina de r0 até r1 */
function taper(pts,r0,r1,m,seg,rad){
  const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])));seg=seg||10;rad=rad||7;
  const F=c.computeFrenetFrames(seg,false),P=[],U=[],I=[],v=new THREE.Vector3(),R=rad+1;
  for(let i=0;i<=seg;i++){const u=i/seg,p=c.getPointAt(u),r=r0+(r1-r0)*u;
    for(let k=0;k<=rad;k++){const a=k/rad*TAU;v.copy(F.normals[i]).multiplyScalar(Math.cos(a)*r).addScaledVector(F.binormals[i],Math.sin(a)*r).add(p);P.push(v.x,v.y,v.z);U.push(k/rad,u*2)}}
  for(let i=0;i<seg;i++)for(let k=0;k<rad;k++){const a=i*R+k,b=a+1,d=a+R,e=d+1;I.push(a,b,d,b,e,d)}
  [[0,-1,0],[seg,1,1]].forEach(([i,dir,u])=>{const p=c.getPointAt(u),n=P.length/3;P.push(p.x,p.y,p.z);U.push(.5,u);
    for(let k=0;k<rad;k++){const a=i*R+k;if(dir<0)I.push(n,a+1,a);else I.push(n,a,a+1)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  return M(g,m);
}
/* espinho ou dente: base em p, apontando para dir */
function spike(p,dir,r,len,m,seg){
  const o=cone(r,len,m,seg||5),d=new THREE.Vector3(dir[0],dir[1],dir[2]).normalize();
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);o.position.set(p[0]+d.x*len/2,p[1]+d.y*len/2,p[2]+d.z*len/2);return NS(o);
}
/* junta as peças paradas de cada articulação que usam o mesmo material (menos desenhos por quadro) */
function fuse(root){
  const groups=new Map();
  root.children.slice().forEach(c=>{
    if(c.children.length)fuse(c);
    else if(c.isMesh&&c.visible&&!c.userData.keep&&!Array.isArray(c.material)){const k=c.material.uuid+(c.userData.ns?'n':'');(groups.get(k)||groups.set(k,[]).get(k)).push(c)}
  });
  groups.forEach(list=>{
    if(list.length<2)return;const P=[],N=[],U=[];
    list.forEach(o=>{o.updateMatrix();const c=o.geometry.clone(),g=c.index?c.toNonIndexed():c;g.applyMatrix4(o.matrix);
      const p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv&&g.attributes.uv.array;
      for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(let i=0;i<p.length/3*2;i++)U.push(u?u[i]:0)});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    const w=new THREE.Mesh(g,list[0].material);w.userData.ns=list[0].userData.ns;list.forEach(o=>root.remove(o));root.add(w);
  });
}

/* ---------- Jorjão: jacaré cozinheiro, segura a porta ---------- */
function buildJorjao(){
  const g=new THREE.Group();
  const skin=mat(0xffffff,{map:TEX.scales,roughness:.55}),skinD=mat(0x8fa58c,{map:TEX.scales,roughness:.65});
  const belly=mat(0xffffff,{map:TEX.bellyP,roughness:.6});
  const rust=mat(0xffffff,{map:TEX.rust,roughness:.45,metalness:.75});
  const steel=MAT.steel,joint=MAT.joint;
  const tooth=mat(0xe6dcb8,{roughness:.3}),claw=mat(0x2a2218,{roughness:.35,metalness:.2});
  const gum=mat(0x4e151c,{roughness:.35}),maw=mat(0x24070b,{roughness:.8}),pinkM=mat(0x74262f,{roughness:.4});
  const redW=mat(0xc23a3a,{roughness:.5}),blueW=mat(0x3a6fc2,{roughness:.5});
  const eyeM=emi(0xffb100,1.3),ledM=emi(0xff3030,1.8),grnM=emi(0x40ff70,1.4);
  const lidM=mat(0x8fa58c,{map:TEX.scales,roughness:.7,side:THREE.DoubleSide});
  const apM=mat(0xffffff,{map:TEX.apron,roughness:.95,side:THREE.DoubleSide});
  const rnd=mulberry(77);
  /* placa óssea do dorso */
  const scute=(p,x,y,z,dir,s,m)=>{const o=spike([x,y,z],dir,.045*s,.11*s,m||skinD,4);o.scale.x=.55;p.add(o)};

  /* pernas */
  const legs=[];
  for(const sx of [-1,1]){
    const hip=pivot(sx*.26,.95,0);g.add(hip);
    hip.add(sph(.16,joint,14,10));
    ring(hip,.17,.022,steel,sx*.13,0,0,'x');bolt(hip,sx*.19,.06,.06,.025,'x');
    hip.add(loftY([[-.5,.1,.1,.1],[-.36,.145,.16,.14],[-.16,.19,.2,.18],[-.02,.17,.16,.16],[.08,.09,.08,.08]],skin,18));
    piston(hip,[0,-.08,-.19],[0,-.5,-.14],.028);
    for(let i=0;i<3;i++)scute(hip,sx*.17,-.12-i*.11,.0,[sx,.35,0],.8);
    const knee=pivot(0,-.52,0);hip.add(knee);
    knee.add(sph(.12,joint,12,10));
    knee.add(at(faceRot(cyl(.08,.08,.04,steel,12),'z'),0,0,.115));bolt(knee,0,0,.14,.02,'z');
    knee.add(loftY([[-.46,.075,.08,.08],[-.34,.09,.09,.1],[-.16,.14,.13,.15],[-.05,.11,.1,.11],[.03,.06,.05,.05]],skin,16));
    knee.add(at(box(.09,.2,.025,rust),sx*-.03,-.22,.13));
    ring(knee,.095,.018,steel,0,-.4,0,'y');
    knee.add(loft([[-.12,.07,-.36,-.44],[0,.14,-.33,-.45,2.4],[.18,.15,-.37,-.45,2.6],[.3,.12,-.39,-.45,2.4]],skinD,16));
    for(let i=-1;i<=1;i++){
      knee.add(taper([[i*.07,-.41,.24],[i*.1,-.4,.36],[i*.11,-.415,.45]],.05,.028,skinD,6,8));
      knee.add(taper([[i*.11,-.41,.45],[i*.12,-.4,.52],[i*.125,-.455,.56]],.028,.002,claw,6,6));
    }
    knee.add(taper([[sx*.05,-.4,-.08],[sx*.07,-.42,-.17],[sx*.08,-.455,-.2]],.035,.004,claw,5,6));
    legs.push({hip,knee});
  }
  g.add(loftY([[.74,.14,.14,.14],[.86,.36,.3,.3,2.2],[1.02,.42,.36,.34,2.2],[1.12,.3,.26,.26]],skinD,22));

  /* tronco numa articulação no quadril (para recuar com o susto) */
  const up=pivot(0,.95,0);g.add(up);
  const U=pivot(0,-.95,0);up.add(U);
  const torso=loftY([[.9,.3,.28,.26],[1.14,.43,.42,.36,2.2],[1.4,.46,.41,.37,2.2],[1.63,.54,.36,.42,2.4],[1.83,.51,.28,.37,2.4],[1.97,.3,.19,.23],[2.03,.15,.12,.13]],skin,30);torso.userData.keep=1;U.add(torso);
  U.add(loftY([[.98,.2,.41,-.2],[1.2,.3,.455,-.2,2.4],[1.45,.31,.45,-.2,2.4],[1.7,.28,.385,-.16,2.4],[1.9,.16,.27,-.1]],belly,20));
  /* avental curvo, sujo, com alças */
  const arc=(rt,rb,h,y,a)=>{const o=M(new THREE.CylinderGeometry(rt,rb,h,18,1,true,-a,a*2),apM);o.position.y=y;return o};
  U.add(arc(.465,.53,.62,1.02,1.15));
  U.add(arc(.472,.472,.34,1.49,.6));
  for(const sx of [-1,1]){
    U.add(taper([[sx*.25,1.64,.41],[sx*.31,1.86,.29],[sx*.29,2.0,.02],[sx*.22,1.88,-.3],[sx*.3,1.34,-.39]],.019,.019,apM,18,5));
    U.add(taper([[sx*.42,1.3,.2],[sx*.47,1.3,-.08],[sx*.2,1.3,-.38],[0,1.3,-.4]],.016,.016,apM,12,5));
    U.add(at(sph(.028,steel,8,6),sx*.25,1.645,.425));
  }
  U.add(at(box(.22,.15,.02,mat(0xc9c0a6,{roughness:.9})),.12,.92,.505));
  U.add(at(box(.14,.06,.012,mat(0xffffff,{map:TEX.badge,roughness:.6})),.05,1.52,.478));
  for(const k of [-1,0,1])U.add(taper([[.12+k*.05,.98,.52],[.13+k*.055,1.07,.525]],.012,.008,steel,3,5));
  /* painel aberto no peito, deixando ver o esqueleto */
  const hatch=pivot(-.3,1.66,.37);hatch.rotation.y=-.6;U.add(hatch);
  [.14,-.14].forEach(y=>hatch.add(at(box(.26,.035,.05,steel),0,y,0)));
  [.13,-.13].forEach(x=>hatch.add(at(box(.035,.28,.05,steel),x,0,0)));
  hatch.add(at(box(.23,.26,.05,MAT.black),0,0,-.012));
  for(let k=-1;k<=1;k++)hatch.add(at(NS(box(.18,.018,.022,steel)),.02,k*.07,.02));
  const hg=gear(hatch,-.05,.05,.03,.052,10,rust,'z');
  const hg2=gear(hatch,-.008,-.045,.032,.036,8,steel,'z');
  cable(hatch,[[.08,.11,.035],[.09,.02,.04],[.06,-.09,.035]],.01,redW);
  cable(hatch,[[.05,.12,.03],[.11,.03,.03],[.09,-.11,.03]],.008,blueW);
  hatch.add(at(NS(sph(.013,grnM,6,5)),-.085,-.095,.035));
  const hdoor=pivot(-.13,0,.03);hdoor.rotation.y=-1.1;hatch.add(hdoor);
  hdoor.add(at(box(.25,.28,.018,rust),.125,0,0));bolt(hdoor,.21,.1,.012,.012,'z');
  /* duas fileiras de placas ósseas nas costas */
  [[1.93,.22],[1.8,.34],[1.65,.41],[1.5,.39],[1.35,.37],[1.2,.36],[1.05,.34]].forEach((s,i)=>{
    for(const sx of [-1,1])scute(U,sx*(.085+(i<3?.02:0)),s[0],-s[1]+.02,[sx*.2,.45,-1],1.35-i*.07);
    if(i>0&&i<5)for(const sx of [-1,1])scute(U,sx*.27,s[0]-.05,-s[1]+.07,[sx*.6,.3,-1],.8);
  });
  /* pescoço: couro, anéis e cabos */
  U.add(loftY([[1.9,.23,.2,.22],[2.05,.19,.18,.19],[2.2,.2,.19,.18]],skinD,18));
  U.add(loftY([[1.88,.1,.245,-.12],[2.0,.14,.265,-.1],[2.14,.11,.22,-.1]],belly,14));
  ring(U,.212,.018,steel,0,2.04,.0,'y');
  [-1,0,1].forEach(k=>cable(U,[[k*.1,1.92,-.2],[k*.12,2.06,-.24],[k*.08,2.2,-.18]],.013,k?redW:blueW));

  /* braços */
  const arms=[];
  for(const sx of [-1,1]){
    const sh=pivot(sx*.62,1.75,0);U.add(sh);
    sh.add(sph(.155,joint,14,10));
    sh.add(at(faceRot(cyl(.09,.09,.05,steel,12),'x'),sx*.135,0,0));bolt(sh,sx*.17,0,0,.022,'x');
    const pad=loftY([[-.14,.1,.1,.1],[-.02,.19,.18,.18],[.1,.15,.14,.14],[.18,.04,.04,.04]],skinD,16);pad.position.x=sx*.02;sh.add(pad);
    for(let i=0;i<3;i++)scute(sh,sx*.13,.09,-.08+i*.08,[sx*.6,1,0],.95);
    sh.add(loftY([[-.56,.085,.085,.085],[-.42,.11,.11,.11],[-.24,.135,.145,.13],[-.1,.11,.11,.11]],skin,16));
    piston(sh,[0,-.1,-.13],[0,-.55,-.1],.022);
    const el=pivot(0,-.58,0);sh.add(el);
    el.add(sph(.1,joint,12,10));ring(el,.095,.016,steel,0,0,0,'y');
    el.add(loftY([[-.53,.07,.07,.07],[-.4,.105,.1,.105],[-.2,.14,.125,.14],[-.07,.095,.09,.095],[0,.05,.05,.05]],skin,16));
    for(let i=0;i<4;i++)scute(el,sx*.02,-.13-i*.09,-.11,[sx*.3,.5,-1],.85-i*.1);
    cable(el,[[-sx*.09,-.06,-.04],[-sx*.14,-.28,-.03],[-sx*.07,-.5,-.02]],.012,sx<0?redW:blueW);
    const hand=pivot(0,-.57,0);el.add(hand);
    ring(hand,.075,.016,steel,0,.035,0,'y');
    hand.add(loftY([[-.14,.11,.05,.05,2.6],[-.06,.12,.075,.07,2.4],[.02,.07,.06,.06]],skinD,16));
    const fingers=[];
    for(let i=0;i<4;i++){
      const x=-.08+i*.053;
      const f1=pivot(x,-.12,.02);hand.add(f1);
      f1.add(taper([[0,.01,0],[x*.12,-.11,.012]],.028,.022,skinD,3,7));
      const f2=pivot(x*.12,-.11,.012);f1.add(f2);
      f2.add(sph(.024,joint,7,6));
      f2.add(taper([[0,0,0],[0,-.085,.008]],.021,.016,skinD,3,7));
      f2.add(taper([[0,-.08,.008],[0,-.14,.02],[0,-.17,.065]],.017,.001,claw,7,6));
      fingers.push({f1,f2});
    }
    let spat=null;
    if(sx>0){   /* cutelo enferrujado */
      spat=pivot(0,-.06,.07);hand.add(spat);
      spat.add(taper([[0,.1,.04],[0,-.18,.04]],.024,.028,claw,4,8));
      spat.add(at(box(.016,.3,.2,rust),0,-.34,.1));
      spat.add(at(box(.008,.3,.025,steel),0,-.34,.205));
      spat.add(at(faceRot(NS(cyl(.022,.022,.02,MAT.black,10)),'x'),0,-.24,.14));
      spat.add(at(box(.019,.09,.06,gum),0,-.44,.17));
      spat.rotation.x=-1.0;
    }
    arms.push({sh,el,hand,sx,fingers,spat});
  }

  /* ---------- cabeça ---------- */
  const head=pivot(0,2.22,.08);U.add(head);
  /* [z, largura, topo, base, quadratura] */
  const UP=[[-.25,.1,.12,-.07,2],[-.14,.25,.22,-.1,2.2],[.04,.29,.23,-.1,2.4],[.2,.26,.19,-.095,2.6],[.36,.165,.09,-.09,2.8],[.55,.128,.052,-.085,3],[.72,.145,.058,-.085,2.8],[.84,.17,.082,-.082,2.6],[.93,.135,.078,-.07,2.4],[.985,.05,.04,-.04,2]];
  const LO=[[-.06,.09,.0,-.08,2],[.06,.25,.008,-.14,2.4],[.2,.235,-.006,-.125,2.6],[.34,.15,-.008,-.105,2.8],[.5,.11,-.008,-.092,3],[.66,.118,-.006,-.092,2.8],[.76,.14,-.004,-.092,2.6],[.83,.1,-.008,-.078,2.2],[.865,.04,-.02,-.055,2]];
  const at_=(S,z,j)=>{let i=0;while(i<S.length-2&&z>S[i+1][0])i++;return lerp(S[i][j],S[i+1][j],clamp((z-S[i][0])/(S[i+1][0]-S[i][0]),0,1))};
  head.add(loft(UP,skin,30,4));
  head.add(loft([[.02,.2,-.085,-.108,3],[.3,.15,-.085,-.104,3],[.6,.1,-.082,-.1,3],[.88,.11,-.074,-.092,3]],maw,14,2));
  /* narinas no calombo da ponta */
  for(const sx of [-1,1]){
    const nb=sph(.046,skinD,12,8);nb.scale.set(1,.7,1.2);head.add(at(nb,sx*.055,.082,.88));
    head.add(at(NS(sph(.02,MAT.black,8,6)),sx*.058,.112,.895));
    ring(head,.028,.009,skinD,sx*.058,.11,.895,'y');
  }
  /* calombos do focinho */
  for(let i=0;i<22;i++){
    const z=.3+rnd()*.5,x=(rnd()-.5)*1.5*at_(UP,z,1),b=NS(sph(.014+rnd()*.016,skinD,6,5));
    b.scale.set(1,.55,1.4);head.add(at(b,x,at_(UP,z,2)-Math.pow(Math.abs(x)/at_(UP,z,1),3)*.05,z));
  }
  for(const sx of [-1,1])for(let i=0;i<4;i++)scute(head,sx*(.035+i*.004),at_(UP,.34+i*.1,2)-.012,.34+i*.1,[0,1,-.7],.55);
  for(const sx of [-1,1])for(let i=0;i<3;i++)scute(head,sx*(.07+i*.05),.2-i*.035,-.14-i*.01,[sx*.3,1,-.6],1.1-i*.12);
  /* gengivas e dentes à mostra, encaixados como os de um jacaré */
  const lip=(S,j,dy,z0,z1,n,inset)=>{const pts=[];for(let i=0;i<=n;i++){const z=lerp(z0,z1,i/n);pts.push([at_(S,z,1)-inset,at_(S,z,j)+dy,z])}return pts};
  for(const sx of [-1,1])head.add(taper(lip(UP,3,.02,.14,.94,10,.012).map(p=>[p[0]*sx,p[1],p[2]]),.014,.011,gum,28,6));
  for(let i=0,z=.18;z<.95;i++,z+=.052){
    const big=(i%4===1)||(i%4===2&&z>.7),l=(big?.1:.055)+rnd()*.018,r=big?.024:.016;
    for(const sx of [-1,1])head.add(spike([sx*(at_(UP,z,1)-.01),at_(UP,z,3)+.028,z],[sx*(.16+rnd()*.14),-1,(rnd()-.5)*.25],r,l,tooth,6));
  }
  [-.085,-.03,.03,.085].forEach((x,i)=>head.add(spike([x,-.045,.955-Math.abs(x)*.35],[x*1.2,-1,.28],.018,i%3?.085:.11,tooth,6)));
  /* mandíbula */
  const jaw=pivot(0,-.11,.1);head.add(jaw);
  const LJ=LO.map(s=>[s[0],s[1],s[2],s[3],s[4]]);
  jaw.add(loft(LJ,skinD,28,4));
  jaw.add(loft([[.06,.19,.022,-.02,3],[.3,.12,.012,-.02,3],[.6,.085,.01,-.02,3],[.8,.09,.01,-.02,3]],maw,14,2));
  jaw.add(loft([[.05,.07,.04,.0],[.22,.085,.062,.004],[.38,.055,.038,.004],[.5,.04,.028,.004],[.57,.012,.016,.004]],pinkM,14,3));
  jaw.add(taper([[0,.062,.1],[0,.066,.3],[0,.04,.55]],.008,.003,gum,8,5));
  for(const sx of [-1,1])jaw.add(taper(lip(LJ,2,.004,.1,.82,9,.012).map(p=>[p[0]*sx,p[1],p[2]]),.013,.01,gum,24,6));
  for(let i=0,z=.14;z<.83;i++,z+=.056){
    const big=(i%5===3),l=(big?.105:.045)+rnd()*.018,r=big?.022:.014;
    for(const sx of [-1,1])jaw.add(spike([sx*(at_(LJ,z,1)-.008),at_(LJ,z,2)-.016,z+.014],[sx*(.14+rnd()*.14),1,(rnd()-.5)*.25],r,l,tooth,6));
  }
  [-.06,0,.06].forEach(x=>jaw.add(spike([x,-.012,.845-Math.abs(x)*.3],[x,1,.25],.014,.06,tooth,5)));
  for(const sx of [-1,1])for(let i=0;i<4;i++)jaw.add(spike([sx*.04*(i%2+1),-.085,.3+i*.13],[sx*.2,-1,0],.022,.035,skinD,5));
  /* goela e articulação */
  head.add(at(NS(sph(.11,maw,12,8)),0,-.12,.1));
  for(const sx of [-1,1]){
    head.add(at(faceRot(cyl(.062,.062,.025,steel,14),'x'),sx*.29,-.09,.1));bolt(head,sx*.306,-.09,.1,.018,'x');
    piston(head,[sx*.29,-.09,.1],[sx*.23,-.14,.27],.014);
  }
  /* bochecha rasgada com engrenagens e LED */
  head.add(at(box(.02,.11,.19,rust),.268,.04,.19));
  head.add(at(box(.012,.075,.15,MAT.black),.279,.04,.19));
  const cg=gear(head,.289,.05,.16,.033,8,steel,'x');
  cable(head,[[.285,.07,.22],[.3,.03,.25],[.26,-.02,.3]],.008,redW);
  head.add(at(NS(sph(.012,ledM,6,5)),.29,.015,.24));
  /* olhos saltados com pupila de réptil e arco da sobrancelha */
  const glows=[],lids=[],eyesJ=[];
  for(const sx of [-1,1]){
    const tur=sph(.118,skin,16,12);tur.scale.set(1,.92,1.02);head.add(at(tur,sx*.17,.215,.165));
    head.add(at(NS(sph(.092,MAT.black,12,9)),sx*.17,.232,.212));
    const ep=pivot(sx*.17,.24,.262);head.add(ep);ep.add(sph(.072,eyeM,16,12));eyesJ.push(ep);
    ep.add(sz(at(NS(sph(.03,maw,8,8)),0,0,.048),.55,1.7,.75));
    ep.add(sz(at(NS(sph(.024,MAT.black,8,8)),0,0,.063),.32,2.15,.55));
    const lp=pivot(sx*.17,.24,.262);head.add(lp);
    lp.add(NS(M(new THREE.SphereGeometry(.087,16,8,0,TAU,0,Math.PI/2),lidM,false)));
    lp.rotation.z=-sx*.36;lids.push(lp);
    head.add(taper([[sx*.055,.285,.27],[sx*.13,.345,.285],[sx*.23,.36,.22],[sx*.3,.29,.1]],.034,.02,skinD,12,7));
    for(let i=0;i<3;i++)scute(head,sx*(.13+i*.07),.37-i*.022,.25-i*.06,[sx*.4,1,-.5],.7);
    const gs=glowSprite(0xffa200,.34,.55);gs.position.set(0,0,.075);ep.add(gs);glows.push(gs);
  }
  /* toque de cozinheiro alto, pregueado, torto e manchado */
  const hatP=pivot(0,.3,-.06);hatP.rotation.z=.09;hatP.rotation.x=-.1;head.add(hatP);
  const hatM=mat(0xffffff,{map:TEX.hat,roughness:.9,side:THREE.DoubleSide});
  const prof=[[.2,0],[.2,.14],[.21,.24],[.28,.33],[.33,.43],[.3,.52],[.2,.57],[.07,.55],[.001,.56]];
  const lg=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),56),LP=lg.attributes.position;
  for(let i=0;i<LP.count;i++){
    const x=LP.getX(i),y=LP.getY(i),z=LP.getZ(i),a=Math.atan2(x,z),f=1+Math.cos(a*14)*.055*clamp(y*5,0,1)+Math.sin(a*3+y*9)*.04;
    LP.setXYZ(i,x*f+y*y*.34,y-Math.max(0,x)*y*.22,z*f);
  }
  lg.computeVertexNormals();hatP.add(M(lg,hatM));
  hatP.add(at(cyl(.212,.216,.075,mat(0xa82f26,{roughness:.6}),24),0,.03,0));
  const nodoa=at(box(.05,.09,.008,gum),.1,.19,.185);nodoa.rotation.y=.45;hatP.add(nodoa);

  /* cauda: achatada dos lados, caída, com crista */
  const tail=pivot(0,.95,-.3);tail.rotation.x=-.32;g.add(tail);
  const segs=[];let parent=tail;
  const TR=[[.22,.24],[.175,.205],[.125,.165],[.08,.125],[.045,.085],[.01,.025]];
  for(let i=0;i<5;i++){
    const p=pivot(0,0,i?-.4:0);if(i>2)p.rotation.x=.12;parent.add(p);
    const[w0,h0]=TR[i],[w1,h1]=TR[i+1];
    p.add(loft([[-.44,w1*.9,h1*.9,-h1*.8],[-.3,(w0+w1*2)/3,(h0+h1*2)/3,-(h0+h1*2)/3*.85],[-.08,w0,h0,-h0*.85],[.03,w0*.85,h0*.85,-h0*.75]],i%2?skin:skinD,18));
    for(let k=0;k<3;k++){
      const u=(k+.5)/3,h=lerp(h0,h1,u),w=lerp(w0,w1,u),z=-.4*u;
      for(const sx of [-1,1])scute(p,sx*w*.35,h*.88,z,[sx*.35,1,-.7],1.5-i*.18);
    }
    if(i<3)ring(p,w1*1.02,.012,steel,0,0,-.4,'z').scale.y=h1/w1*.9;
    segs.push(p);parent=p;
  }
  fuse(g);finishModel(g);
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
      torso.scale.y=1+Math.sin(t*1.6)*.016;
      up.rotation.x=.05*grip-.26*fl+Math.sin(t*1.2)*.01;
      up.rotation.z=Math.sin(t*47)*.035*fl;
      /* cabeça: varre o corredor, segue o jogador pela fresta, balança no passo e se debate no susto */
      sj.hy=dmp(sj.hy,Math.sin(t*.7)*.18*(1-grip)*(1-fl)+dv(p.look,0)*grip,8,dt);
      sj.hx=dmp(sj.hx,.08*grip+Math.sin(t*1.1)*.02-.55*fl+(sc?dv(p.pitch,.1):0),10,dt);
      head.rotation.y=sj.hy+Math.sin(t*3)*.01+Math.sin(t*38)*.05*fl+(sc?Math.sin(t*31)*.16:0)+Math.sin(t*5.2*.5)*.05*sj.walk;
      head.rotation.x=sj.hx+Math.abs(Math.sin(t*5.2))*.05*sj.walk;
      head.rotation.z=Math.sin(t*.9)*.03+(sc?Math.sin(t*27)*.1:0);
      jaw.rotation.x=Math.max(jawO*.75,fl*.8,sc?dv(p.gape,.95):0)+Math.sin(t*6.5)*.025+(grip>0?.12+Math.sin(t*9)*.04:0)+fl*Math.sin(t*34)*.12+Math.max(0,Math.sin(t*14))*.05*sj.walk+(sc?Math.sin(t*30)*.09:0);
      const gj=gazeJ.step(t,dt,Math.max(grip,dv(p.lock,0)),fl);
      eyesJ.forEach((e,i)=>{e.rotation.y=gj[i].x*.7-sj.hy*.4;e.rotation.x=gj[i].y*.7});
      const blink=Math.max(0,Math.sin(t*.9+1.2)-.985)*66;
      lids.forEach(l=>{l.rotation.x=-.45+Math.min(1,blink+fl*1.05)*1.95});
      glows.forEach(gl=>gl.material.opacity=.55*(1-Math.min(1,fl*.4)));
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
      hg.rotation.y=t*(.8+fl*5);hg2.rotation.y=-t*(1.3+fl*7);cg.rotation.y=t*(1.1+fl*6);
      hdoor.rotation.y=-1.0+Math.sin(t*1.1)*.03-fl*.2;
      ledM.emissiveIntensity=(Math.sin(t*3)>.5?1.8:.2)+fl*2;
      grnM.emissiveIntensity=1+Math.sin(t*7)*.5;
      const fk=.65+Math.sin(t*23)*.05+Math.sin(t*3.7)*.15;
      eyeM.emissiveIntensity=(sc?.8:1.25)*fk+fl*(1.6+Math.random()*2.5)+(sc?.2:0);
      glitchApply(g,p.glitch||0,t);
    }
  };
}
