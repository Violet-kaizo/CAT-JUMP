/* ---------- acabamento: escritório, pizzaria e detalhes animados ----------
   Cada sala é montada num grupo e "assada" no fim: uma malha por material,
   para o celular desenhar centenas de peças com poucas chamadas. */
const DT={scare:null};
const detailTick=(function(){
const MC={};
const mc=(c,r,m)=>{const k=c+'_'+r+'_'+(m||0);return MC[k]||(MC[k]=mat(c,{roughness:r===undefined?.8:r,metalness:m||0}))};
const tm=(tex,r,o)=>mat(0xffffff,Object.assign({map:tex,roughness:r===undefined?.85:r},o||{}));
const decalM=tex=>mat(0xffffff,{map:tex,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1});
function put(p,o,x,y,z){o.castShadow=false;o.position.set(x,y,z);p.add(o);return o}
const B=(p,w,h,d,m,x,y,z,ry)=>{const o=put(p,box(w,h,d,m),x,y,z);if(ry)o.rotation.y=ry;return o};
const C=(p,rt,rb,h,m,x,y,z,seg)=>put(p,cyl(rt,rb,h,m,seg||10),x,y,z);
const S_=(p,r,m,x,y,z,ws,hs)=>put(p,sph(r,m,ws||10,hs||8),x,y,z);
const Pl=(p,w,h,m,x,y,z,ry,rx)=>{const o=put(p,plane(w,h,m),x,y,z);o.rotation.set(rx||0,ry||0,0);return o};
const sub=(p,x,y,z,ry)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;p.add(g);return g};
const room=()=>{const g=new THREE.Group();scene.add(g);return g};
function bake(root){
  root.updateMatrixWorld(true);
  const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),m=new THREE.Matrix4(),groups=new Map(),gone=[];
  root.traverse(o=>{
    if(!o.isMesh||o.userData.keep||Array.isArray(o.material))return;
    let g=groups.get(o.material);if(!g)groups.set(o.material,g={P:[],N:[],U:[]});
    const c=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    c.applyMatrix4(m.multiplyMatrices(inv,o.matrixWorld));
    const P=c.attributes.position.array,N=c.attributes.normal.array,U=c.attributes.uv&&c.attributes.uv.array;
    for(let i=0;i<P.length;i++){g.P.push(P[i]);g.N.push(N[i])}
    for(let i=0;i<P.length/3*2;i++)g.U.push(U?U[i]:0);
    gone.push(o);
  });
  gone.forEach(o=>o.parent.remove(o));
  groups.forEach((g,material)=>{
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(g.P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(g.N,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(g.U,2));
    const w=new THREE.Mesh(geo,material);w.receiveShadow=true;w.castShadow=false;root.add(w);
  });
}

/* ----- texturas ----- */
const ceilTex=(base,line)=>canvasTex(256,256,(g,w,h)=>{
  g.fillStyle=base;g.fillRect(0,0,w,h);speckle(g,w,h,1800,.22);
  const s=g.createRadialGradient(180,70,4,180,70,52);s.addColorStop(0,'rgba(70,44,16,.55)');s.addColorStop(.8,'rgba(90,60,22,.28)');s.addColorStop(1,'rgba(90,60,22,0)');g.fillStyle=s;g.fillRect(120,10,130,130);
  g.strokeStyle=line;g.lineWidth=5;for(const v of [0,128,256]){g.beginPath();g.moveTo(v,0);g.lineTo(v,h);g.moveTo(0,v);g.lineTo(w,v);g.stroke()}
});
DT.bake=bake;
function ceiling(p,cx,cz,w,d,h,base,line){
  const t=ceilTex(base,line);t.repeat.set(w/1.5,d/1.5);
  Pl(p,w,d,tm(t,.95),cx,h-.006,cz,0,Math.PI/2);
}
const poolTex=canvasTex(128,128,(g,w,h)=>{const r=g.createRadialGradient(64,64,2,64,64,62);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
const poolM=(c,op)=>new THREE.MeshBasicMaterial({map:poolTex,color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});
function pool(p,w,h,m,x,y,z,ry,rx){const o=Pl(p,w,h,m,x,y,z,ry,rx);o.userData.keep=1;o.receiveShadow=false;return o}
const clawM=decalM(canvasTex(128,128,(g,w,h)=>{
  g.clearRect(0,0,w,h);g.lineCap='round';
  for(let i=0;i<4;i++){const x=24+i*24,q=[[x+14,10+i*4],[x-2,52],[x-14,112-i*5]];
    for(const [c,lw,dx] of [['rgba(10,4,2,.9)',6,2],['rgba(235,220,190,.8)',2.2,0]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(q[0][0]+dx,q[0][1]);g.quadraticCurveTo(q[1][0]+dx,q[1][1],q[2][0]+dx,q[2][1]);g.stroke()}}
}));
const stainM=decalM(canvasTex(128,128,(g,w,h)=>{
  g.clearRect(0,0,w,h);const r=mulberry(23);
  for(let i=0;i<26;i++){const x=34+r()*60,y=24+r()*54,R=6+r()*24,q=g.createRadialGradient(x,y,1,x,y,R);q.addColorStop(0,'rgba(34,20,8,.3)');q.addColorStop(1,'rgba(34,20,8,0)');g.fillStyle=q;g.fillRect(x-R,y-R,R*2,R*2)}
  g.fillStyle='rgba(34,20,8,.28)';for(let i=0;i<5;i++)g.fillRect(36+r()*56,70,1.5+r()*2,14+r()*40);
}));
function sign(w,h,bg,fg,lines,size){
  return tm(posterTex(w,h,(g,W,H)=>{
    g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=fg;g.lineWidth=6;g.strokeRect(7,7,W-14,H-14);
    g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px sans-serif';
    lines.forEach((l,i)=>g.fillText(l,W/2,H/2+(i-(lines.length-1)/2)*size*1.15));speckle(g,W,H,260,.25);
  }),.7);
}
const hazardM=tm(canvasTex(64,256,(g,w,h)=>{g.fillStyle='#d9b21c';g.fillRect(0,0,w,h);g.fillStyle='#17140e';for(let y=-64;y<h;y+=48){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+40);g.lineTo(w,y+64);g.lineTo(0,y+24);g.fill()}speckle(g,w,h,500,.4)}),.8);
const staticTex=canvasTex(96,72,(g,w,h)=>{const r=mulberry(7);for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const v=30+r()*170|0;g.fillStyle='rgb('+v+','+(v+10)+','+v+')';g.fillRect(x,y,2,2)}});
const staticM=new THREE.MeshBasicMaterial({map:staticTex,color:0x8fb8a4});

/* =============== escritório =============== */
const lampM=emi(0xffd9a0,2),lampPools=[poolM(0xffb366,.2),poolM(0xffc080,.11),poolM(0xffa860,.16)];
(function(){
  const g=room();
  const wood=mc(0x55361f,.55),woodD=mc(0x2c1b10,.7),trim=mc(0x7a5434,.45),steel=mc(0x8b9096,.35,.75),black=mc(0x121216,.55,.2),paper=mc(0xe9e4cf,.9),red=mc(0xb02a34,.45),beige=mc(0x9d9a8c,.55);
  /* lambri, rodapé e moldura */
  const run=(x,z,ry,len)=>{
    const h=sub(g,x,0,z,ry);
    B(h,len,.9,.02,wood,0,.5,0);B(h,len,.07,.05,trim,0,.985,.012);B(h,len,.11,.045,woodD,0,.055,.012);B(h,len,.09,.07,woodD,0,2.955,.02);
    const n=Math.max(1,Math.round(len/.55)),s=len/n;
    for(let i=0;i<=n;i++)B(h,.05,.82,.035,trim,-len/2+i*s,.52,.008);
    for(let i=0;i<n;i++){B(h,s-.17,.54,.028,woodD,-len/2+(i+.5)*s,.52,.004);B(h,s-.27,.42,.04,wood,-len/2+(i+.5)*s,.52,.004)}
  };
  run(0,-2.49,0,6);run(-2.99,-2.06,Math.PI/2,.86);run(-2.99,1.06,Math.PI/2,2.86);run(2.99,0,-Math.PI/2,5);
  B(g,.07,.09,1.26,woodD,-2.97,2.955,-1);
  ceiling(g,0,0,6,5,3,'#5b564c','rgba(14,12,10,.85)');
  /* duto aparente com abraçadeiras */
  const duct=mc(0x666b73,.42,.7);
  C(g,.12,.12,6,duct,0,2.77,-2.27,14).rotation.z=Math.PI/2;
  for(let i=0;i<7;i++)C(g,.132,.132,.05,steel,-2.7+i*.9,2.77,-2.27,14).rotation.z=Math.PI/2;
  /* luminária pendurada sobre a mesa */
  C(g,.006,.006,.55,black,0,2.72,-1.05,5);
  put(g,M(new THREE.CylinderGeometry(.07,.25,.17,18,1,true),mat(0x20443a,{roughness:.4,metalness:.6,side:THREE.DoubleSide}),false),0,2.38,-1.05);
  C(g,.075,.075,.05,black,0,2.48,-1.05,12);S_(g,.065,lampM,0,2.33,-1.05).userData.keep=1;
  pool(g,2.4,1.1,lampPools[0],0,.825,-.45,0,-Math.PI/2);
  pool(g,3.4,2.6,lampPools[1],0,1.75,-2.44);
  put(g,glowSprite(0xffc98a,.8,.45),0,2.3,-1.05);
  /* arquivo de aço */
  const arm=mc(0x5c6b63,.45,.55);
  B(g,.52,1.3,.46,arm,-2.66,.65,-2.2);
  [.25,.66,1.07].forEach((y,i)=>{B(g,.47,.37,.02,mc(0x6d7d74,.4,.55),-2.66,y,-1.96);B(g,.16,.025,.025,steel,-2.66,y+.08,-1.945);B(g,.13,.06,.006,paper,-2.66,y-.04,-1.948)});
  B(g,.36,.22,.3,mc(0x9a7442,.9),-2.68,1.41,-2.2,.18);B(g,.12,.04,.31,mc(0xc9b48a,.9),-2.68,1.525,-2.2,.18);
  /* carrinho com monitores chiando */
  const cart=sub(g,2.5,0,-2.08,-.55);
  [[-.3,-.2],[.3,-.2],[-.3,.2],[.3,.2]].forEach(p=>{C(cart,.014,.014,.92,steel,p[0],.48,p[1],6);S_(cart,.035,black,p[0],.035,p[1],8,6)});
  B(cart,.66,.035,.48,black,0,.34,0);B(cart,.66,.035,.48,black,0,.9,0);
  [[.36,.02],[.92,-.04]].forEach((p,i)=>{
    const t=sub(cart,0,p[0],0,p[1]*3);
    B(t,.46,.36,.38,beige,0,.2,-.02);B(t,.5,.4,.03,beige,0,.2,.175);B(t,.4,.29,.008,black,0,.215,.192);
    Pl(t,.37,.26,staticM,0,.215,.198);S_(t,.012,emi(i?0xff3b3b:0x3bff7a,1.6),.18,.035,.195,6,5);
  });
  /* armários dos funcionários */
  const lock=mc(0x4a7078,.5,.45);
  [1.74,2.15].forEach((z,i)=>{
    B(g,.42,1.86,.39,lock,-2.77,.95,z);B(g,.02,1.76,.35,mc(0x5a868e,.45,.45),-2.555,.95,z);B(g,.014,.028,.37,steel,-2.543,1.84,z);B(g,.014,.028,.37,steel,-2.543,.1,z);B(g,.012,.09,.09,i?gold:red,-2.538,1.24,z-.08);
    for(let k=0;k<4;k++){B(g,.012,.018,.22,black,-2.542,1.66-k*.05,z);B(g,.012,.018,.22,black,-2.542,.42-k*.05,z)}
    B(g,.02,.13,.025,steel,-2.535,1.0,z+.12);B(g,.008,.07,.12,paper,-2.54,1.38,z);
    if(i===0){B(g,.3,.12,.34,mc(0x2b2f45,.9),-2.75,1.94,z);B(g,.14,.025,.3,mc(0x2b2f45,.9),-2.56,1.9,z)}
  });
  /* extintor, placa da porta e faixa no chão */
  C(g,.085,.085,.44,red,-2.87,.62,-.19,14);S_(g,.085,red,-2.87,.84,-.19,12,8);C(g,.02,.02,.08,black,-2.87,.95,-.19);B(g,.04,.03,.14,black,-2.86,1.0,-.16);
  Pl(g,.78,.17,sign(384,84,'#d8cfae','#8a1d22',['SOMENTE FUNCIONÁRIOS'],28),-2.975,2.46,-1,Math.PI/2);
  Pl(g,.2,1.14,hazardM,-2.82,.012,-1,0,-Math.PI/2);
  /* mural de cortiça do guarda anterior */
  B(g,.035,.82,1.02,woodD,2.975,1.55,.55);
  Pl(g,.96,.76,tm(posterTex(480,380,(c,w,h)=>{
    c.fillStyle='#a3754a';c.fillRect(0,0,w,h);speckle(c,w,h,2200,.35);const r=mulberry(41);
    const card=(x,y,W,H,a,draw)=>{c.save();c.translate(x,y);c.rotate(a);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=8;c.fillStyle='#efe8d2';c.fillRect(0,0,W,H);c.shadowBlur=0;draw();c.fillStyle='#c0262c';c.beginPath();c.arc(W/2,6,6,0,TAU);c.fill();c.restore()};
    const txt=(t,x,y,f,col)=>{c.fillStyle=col||'#1c1a18';c.font=f;c.textAlign='left';c.fillText(t,x,y)};
    const lines=(x,y,W,n)=>{c.fillStyle='rgba(40,34,28,.55)';for(let i=0;i<n;i++)c.fillRect(x,y+i*9,W*(.7+r()*.3),3)};
    card(20,18,250,170,-.04,()=>{txt('GAZETA DO BAIRRO',12,30,'bold 19px serif');txt('SEGURANÇA SOME',12,62,'bold 25px serif');txt('NO TURNO DA NOITE',12,90,'bold 21px serif');lines(12,104,220,6)});
    card(292,28,160,150,.06,()=>{c.fillStyle='#20242a';c.fillRect(10,18,140,104);c.fillStyle='#3f9a4f';c.beginPath();c.arc(80,82,28,0,TAU);c.fill();c.fillStyle='#ffd23f';c.fillRect(66,70,9,9);c.fillRect(86,70,9,9);txt('ele se mexeu',18,140,'italic 17px cursive')});
    card(36,212,150,140,.07,()=>{c.fillStyle='#2a2430';c.fillRect(10,18,130,94);c.fillStyle='#b9b3c9';c.beginPath();c.arc(74,72,24,0,TAU);c.arc(52,46,13,0,TAU);c.arc(98,46,13,0,TAU);c.fill();txt('duto, 03:10',18,132,'italic 16px cursive')});
    card(214,206,236,146,-.05,()=>{txt('NÃO DURMA.',16,48,'bold 30px sans-serif','#a31d1d');txt('Eles contam',16,84,'20px cursive');txt('as suas piscadas.',16,112,'20px cursive')});
    c.strokeStyle='#b3262c';c.lineWidth=2.5;c.beginPath();c.moveTo(145,24);c.lineTo(372,34);c.lineTo(111,218);c.lineTo(332,212);c.stroke();
  }),.9),2.954,1.55,.55,-Math.PI/2);
  /* prateleira alta com fitas e troféu */
  B(g,.26,.035,1.05,wood,2.86,2.22,.4);
  for(let i=0;i<7;i++)B(g,.19,.2+(i%3)*.012,.055,mc([0x17181d,0x222430,0x3a1d20][i%3],.55),2.86,2.34,-.02+i*.066);
  C(g,.07,.03,.1,mc(0xd8ac38,.3,.8),2.86,2.38,.66,12);C(g,.018,.018,.08,mc(0xd8ac38,.3,.8),2.86,2.3,.66);B(g,.09,.04,.09,woodD,2.86,2.26,.66);
  /* marcas de garra, manchas e etiqueta do duto */
  Pl(g,.55,.55,clawM,2.972,1.32,-.62,-Math.PI/2);Pl(g,.5,.62,clawM,-2.972,1.55,-1.95,Math.PI/2);
  Pl(g,1.1,1.1,stainM,-2.35,2.35,-2.482);Pl(g,.9,1.2,stainM,2.2,2.1,-2.482);Pl(g,1.3,1.3,stainM,2.968,2.2,-1.75,-Math.PI/2);Pl(g,1.2,1.2,stainM,-2.968,2.1,.3,Math.PI/2);
  Pl(g,.58,.13,sign(256,60,'#26282c','#d8c46a',['▲ VENTILAÇÃO ▲'],24),2.974,1.55,-.7,-Math.PI/2);
  /* luminária de mesa */
  C(g,.09,.1,.025,black,-1.1,.83,-.68,16);C(g,.012,.012,.34,steel,-1.13,.99,-.68,6).rotation.z=.18;C(g,.012,.012,.2,steel,-1.09,1.2,-.66,6).rotation.z=-1.0;
  const hd=C(g,.045,.095,.12,mc(0x8f1f24,.35,.4),-.98,1.21,-.63,14);hd.rotation.set(.35,0,.75);
  S_(g,.035,lampM,-.95,1.17,-.61,8,6).userData.keep=1;
  pool(g,.85,.7,lampPools[2],-.82,.821,-.45,0,-Math.PI/2);
  /* coisas na mesa */
  C(g,.048,.037,.15,red,.56,.89,-.1,12);C(g,.05,.05,.012,paper,.56,.97,-.1,12);C(g,.006,.006,.12,mc(0xf2f2f2,.5),.575,1.02,-.1,5).rotation.z=-.25;
  C(g,.12,.11,.012,mc(0xdedede,.35),-.66,.822,-.08,18);
  const sl=C(g,.1,.1,.022,mc(0xe7b24a,.6),-.66,.838,-.08,3);sl.rotation.y=.5;
  [[-.68,-.1],[-.64,-.05],[-.69,-.05]].forEach(p=>C(g,.016,.016,.008,red,p[0],.852,p[1],8));
  B(g,.062,.035,.15,black,.34,.833,-.1,.45);C(g,.006,.006,.09,black,.31,.85,-.19,5).rotation.x=1.45;
  C(g,.038,.034,.09,mc(0x2a4a8a,.45),-1.18,.86,-.2,12);
  [[.01,0,0xf2c744],[-.012,.008,0x2a2d33],[.004,-.012,0xb02a34]].forEach(p=>C(g,.005,.005,.15,mc(p[2],.5),-1.18+p[0],.93,-.2+p[1],5).rotation.z=p[0]*14);
  cable(g,[[-.4,.86,-.83],[-.55,.5,-.95],[-.9,.02,-1.15],[-1.9,.02,-1.45],[-2.45,.02,-2.1]],.012,black);
  cable(g,[[.55,.86,-.62],[.75,.4,-.92],[1.5,.02,-1.2],[2.3,.02,-1.9]],.01,black);
  /* lixeira, caixas de pizza e mochila */
  put(g,M(new THREE.CylinderGeometry(.19,.15,.42,16,1,true),mat(0x4a5058,{roughness:.5,metalness:.6,side:THREE.DoubleSide}),false),-1.78,.21,-1.75);
  const rr=mulberry(4),ball=()=>new THREE.IcosahedronGeometry(.055,0);
  [[-1.78,.36,-1.75],[-1.72,.4,-1.7],[-1.45,.055,-1.6],[-1.95,.055,-1.35],[-1.55,.055,-2.05]].forEach(p=>{put(g,M(ball(),paper,false),p[0],p[1],p[2]).rotation.set(rr()*3,rr()*3,0)});
  for(let i=0;i<5;i++){const y=.035+i*.066,a=(rr()-.5)*.5;B(g,.46,.06,.46,mc(0xc9ac78,.9),1.82,y,-2.0,a);B(g,.2,.062,.2,red,1.82,y,-2.0,a)}
  B(g,.36,.42,.2,mc(0x2e3f63,.85),1.58,.21,-.62,-.3);B(g,.28,.2,.06,mc(0x24314d,.85),1.54,.17,-.5,-.3);
  bake(g);
})();

/* =============== corredor =============== */
const tubeM=emi(0xdcffe8,1.3),corrPool=poolM(0xbfe8cc,.14);
(function(){
  const g=room();
  const frame=mc(0x3a2a1e,.7),door=mc(0x587a74,.55,.25),steel=mc(0x9aa0a8,.3,.8),black=mc(0x14151a,.6,.2);
  ceiling(g,-6.6,-1,6.8,2.4,3,'#6a6a60','rgba(20,22,20,.8)');
  [-8.3,-4.7].forEach(x=>{B(g,1.3,.05,.34,black,x,2.975,-1);B(g,1.14,.04,.09,tubeM,x,2.95,-1.07).userData.keep=1;B(g,1.14,.04,.09,tubeM,x,2.95,-.93).userData.keep=1;pool(g,2.6,2.2,corrPool,x,.05,-1,0,-Math.PI/2)});
  const mkDoor=(x,z,ry,txt)=>{
    const d=sub(g,x,0,z,ry);
    B(d,1.02,2.2,.05,frame,0,1.1,0);B(d,.86,2.08,.05,door,0,1.06,.022);
    [1.55,.6].forEach(y=>B(d,.66,y>1?.5:.62,.02,mc(0x4a6a64,.55,.25),0,y,.052));
    S_(d,.038,steel,.32,1.02,.085,10,8);B(d,.82,.2,.012,steel,0,.14,.055);
    Pl(d,.56,.16,sign(256,72,'#e6e0c8','#1d3f3d',[txt],30),0,1.98,.075);
  };
  mkDoor(-8.55,-2.17,0,'DEPÓSITO');mkDoor(-6.2,-2.17,0,'ESCRITÓRIO 2');mkDoor(-6.4,.17,Math.PI,'BANHEIRO');
  Pl(g,.6,.6,clawM,-4.9,1.45,.158,Math.PI);Pl(g,.7,.7,clawM,-7.45,1.3,.158,Math.PI);Pl(g,1.2,1.2,stainM,-9.3,2.3,-2.184);Pl(g,1.4,1.4,stainM,-4.6,2.2,-2.184);Pl(g,1.3,1.3,stainM,-8.6,2.15,.184,Math.PI);
  /* quadro de energia e grade de ar */
  B(g,.46,.6,.09,mc(0x6a7278,.45,.6),-9.2,1.65,.15);B(g,.38,.5,.02,mc(0x555c63,.45,.6),-9.2,1.65,.095);
  Pl(g,.24,.09,sign(128,48,'#e8c51c','#17140e',['PERIGO'],24),-9.2,1.78,.082,Math.PI);
  cable(g,[[-9.2,1.95,.14],[-9.2,2.6,.13],[-8.7,2.78,.05]],.016,black);
  B(g,.6,.4,.03,black,-7.5,.34,.17);for(let i=0;i<6;i++)B(g,.54,.022,.04,steel,-7.5,.2+i*.056,.165).rotation.x=.5;
  /* quadro de aniversários */
  Pl(g,.9,.6,tm(posterTex(384,256,(c,w,h)=>{
    c.fillStyle='#1d3f3d';c.fillRect(0,0,w,h);c.fillStyle='#ffd23f';c.font='bold 28px sans-serif';c.textAlign='center';c.fillText('ANIVERSARIANTES',w/2,36);
    const r=mulberry(19);for(let i=0;i<8;i++){const x=20+(i%4)*90,y=56+Math.floor(i/4)*96;c.save();c.translate(x+34,y+40);c.rotate((r()-.5)*.14);c.fillStyle='#efe8d2';c.fillRect(-34,-40,68,82);c.fillStyle=['#c9705a','#5a86c9','#7ab06a','#b58ac9'][i%4];c.fillRect(-28,-34,56,52);c.fillStyle='#2a1c14';c.beginPath();c.arc(0,-10,13,0,TAU);c.fill();c.restore();
      if(i===5){c.strokeStyle='#d0202a';c.lineWidth=5;c.beginPath();c.moveTo(x+8,y+4);c.lineTo(x+60,y+56);c.moveTo(x+60,y+4);c.lineTo(x+8,y+56);c.stroke()}}
  }),.85),-8.55,1.6,.172,Math.PI);
  bake(g);
})();

/* =============== palco e salão =============== */
const bulbA=emi(0xffd97a,1.8),bulbB=emi(0xff6fa8,1.8),neonM=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(512,128,(g,w,h)=>{
  g.clearRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.font='bold 82px sans-serif';
  g.shadowColor='#ff3fa0';g.shadowBlur=22;g.strokeStyle='#ff5ab0';g.lineWidth=9;g.strokeText('PARABÉNS!',w/2,h/2);g.shadowBlur=6;g.strokeStyle='#ffe0f0';g.lineWidth=3;g.strokeText('PARABÉNS!',w/2,h/2);
})});
(function(){
  const g=room();
  const gold=mc(0xd8ac38,.3,.8),red=mc(0x9c1f2c,.75),red2=mc(0xd8404a,.6),white=mc(0xf0ead8,.7),wood=mc(0x6a3a26,.55),woodD=mc(0x3a2018,.7),steel=mc(0x9aa0a8,.3,.8),black=mc(0x15161a,.6,.3),seat=mc(0x3a2a44,.7);
  const cores=[0xe8493b,0xf7c948,0x3a8fd6,0x4fbf8a,0xb08aff];
  /* letreiro de lâmpadas em volta do fundo do palco */
  let n=0;const bulb=(x,y)=>{S_(g,.05,n++%2?bulbA:bulbB,x,y,-4.8,8,6);C(g,.062,.062,.03,gold,x,y,-4.85,8).rotation.x=Math.PI/2};
  for(let x=-64.4;x<=-55.55;x+=.4){bulb(x,3.12);bulb(x,.66)}
  for(let y=1.06;y<3;y+=.41){bulb(-64.4,y);bulb(-55.6,y)}
  /* tábuas, saia e luzes de ribalta */
  for(let z=-4.7;z<-2.05;z+=.34)B(g,9.96,.006,.014,woodD,-60,.503,z);
  for(let x=-64.6,i=0;x<=-55.4;x+=.46,i++){const s=put(g,M(new THREE.CircleGeometry(.23,12,Math.PI,Math.PI),i%2?red:gold,false),x,.5,-1.975)}
  for(let x=-64.4;x<=-55.6;x+=.8){S_(g,.085,black,x,.56,-2.08,10,6);S_(g,.048,bulbA,x,.6,-2.04,8,6)}
  [-64.35,-55.65].forEach((x,j)=>{for(let i=0;i<9;i++){const b=S_(g,.19,mc(cores[(i+j)%5],.3),x+Math.sin(i*2.3)*.18,.75+i*.27,-4.45+Math.cos(i*1.7)*.1,14,10);b.scale.y=1.15}});
  /* forro do salão */
  ceiling(g,-60,0,14,10,3.6,'#3f3a44','rgba(8,6,12,.85)');
  /* rodameio listrado */
  const stripe=(len)=>{const t=canvasTex(64,64,(c,w,h)=>{c.fillStyle='#efe6d0';c.fillRect(0,0,w,h);c.fillStyle='#a6222e';c.fillRect(0,0,32,h);speckle(c,w,h,200,.3)});t.repeat.set(len/.5,1);return tm(t,.7)};
  const band=(x,z,ry,len)=>{const h=sub(g,x,0,z,ry);Pl(h,len,1.0,stripe(len),0,.5,0);B(h,len,.08,.06,gold,0,1.04,.02);B(h,len,.12,.05,woodD,0,.06,.02)};
  band(-66.985,0,Math.PI/2,10);band(-53.015,0,-Math.PI/2,10);band(-60,4.985,Math.PI,14);
  /* cadeiras completas nas quatro mesas */
  [[-64,1.2],[-56,1.2],[-62,3.4],[-58,3.4]].forEach((p,i)=>{
    for(let k=0;k<3;k++){
      const a=k*TAU/3+i,c=sub(g,p[0]+Math.cos(a)*1.05,0,p[1]+Math.sin(a)*1.05,Math.PI/2-a);
      [[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]].forEach(q=>C(c,.018,.018,.45,steel,q[0],.22,q[1],6));
      B(c,.4,.04,.4,red2,0,.5,0);[-.17,.17].forEach(x=>C(c,.018,.018,.56,steel,x,.76,.19,6));B(c,.4,.22,.035,red2,0,.93,.19);
    }
    /* talheres, fatias e presentes */
    for(let k=0;k<3;k++){const a=k*2.1+i+1.05,s=C(g,.13,.13,.02,mc(0xe7b24a,.6),p[0]+Math.cos(a)*.45,.83,p[1]+Math.sin(a)*.45,3);s.rotation.y=a}
    const gx=p[0]-.12,gz=p[1]+.28;if(i){B(g,.2,.16,.2,mc(cores[i],.5),gx,.89,gz,.4);B(g,.205,.165,.04,gold,gx,.89,gz,.4)}
  });
  /* balcão de prêmios */
  B(g,2.2,.95,.6,mc(0x2a3566,.5),-57,.475,4.45);B(g,2.3,.06,.7,gold,-57,.98,4.45);
  for(let i=0;i<6;i++)B(g,.2,.6,.02,mc(cores[i%5],.6),-57.85+i*.34,.48,4.14);
  [1.55,2.0].forEach((y,row)=>{
    B(g,2.3,.05,.3,wood,-57,y,4.83);
    for(let i=0;i<6;i++){const x=-57.9+i*.36,m=mc(cores[(i+row*2)%5],.85);S_(g,.11,m,x,y+.13,4.82);S_(g,.078,m,x,y+.29,4.8);[-1,1].forEach(s=>{S_(g,.032,m,x+s*.062,y+.36,4.8,8,6);S_(g,.012,black,x+s*.028,y+.31,4.728,6,4)})}
  });
  Pl(g,1.5,.3,sign(384,80,'#e8a23a','#3a1410',['PRÊMIOS'],44),-57,2.6,4.978,Math.PI);
  /* piscina de bolinhas */
  for(let i=0;i<8;i++){const a=i*TAU/8;B(g,.66,.42,.1,mc(i%2?0x3a8fd6:0xf7c948,.6),-54.55+Math.cos(a)*.78,.21,4.1+Math.sin(a)*.78,Math.PI/2-a)}
  const rb=mulberry(27);
  for(let i=0;i<(LOW?70:120);i++){const a=rb()*TAU,r=Math.sqrt(rb())*.7;S_(g,.085,mc(cores[i%5],.35),-54.55+Math.cos(a)*r,.08+rb()*.26,4.1+Math.sin(a)*r,8,6)}
  /* neon e bandeirolas no teto */
  const neon=Pl(g,3,.75,neonM,-61.4,2.55,4.975,Math.PI);neon.userData.keep=1;
  const flag=new THREE.BufferGeometry();flag.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.11, 0,0,.11, 0,-.24,0, 0,0,.11, 0,0,-.11, 0,-.24,0],3));flag.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(12).fill(0),2));flag.computeVertexNormals();
  [-63.4,-56.6].forEach((x,j)=>{
    for(let i=0;i<17;i++){const z=-1.6+i*.38,y=3.55-Math.sin(i/16*Math.PI)*.22;put(g,M(flag.clone(),mc(cores[(i+j*2)%5],.7),false),x,y,z);if(i<16){const y2=3.55-Math.sin((i+1)/16*Math.PI)*.22,s=B(g,.008,.008,Math.hypot(.38,y2-y),black,x,(y+y2)/2,z+.19);s.rotation.x=-Math.atan2(y2-y,.38)}}
  });
  Pl(g,1.6,1.6,stainM,-53.02,2.7,-3,-Math.PI/2);Pl(g,1.8,1.8,stainM,-64,2.8,4.97,Math.PI);
  bake(g);
})();

/* =============== cozinha =============== */
const fireM=emi(0xff7a1e,1.8);
(function(){
  const g=room();
  const steel=mc(0x9aa3a8,.3,.8),black=mc(0x15161a,.55,.3),wood=mc(0x8a5a34,.55),dough=mc(0xf0dcae,.85),white=mc(0xece8dc,.8),red=mc(0xc4362e,.45),green=mc(0x3f8a3a,.6),sack=mc(0xb59a6a,.95);
  const tile=(w,h)=>{const t=canvasTex(128,128,(c,W,H)=>{c.fillStyle='#cfd6cf';c.fillRect(0,0,W,H);speckle(c,W,H,700,.22);c.strokeStyle='#4d544e';c.lineWidth=4;for(const v of [0,64,128]){c.beginPath();c.moveTo(v,0);c.lineTo(v,H);c.moveTo(0,v);c.lineTo(W,v);c.stroke()}});t.repeat.set(w/.6,h/.6);return tm(t,.3,{metalness:.1})};
  Pl(g,8,1.9,tile(8,1.9),-60,.95,26.012);Pl(g,8,1.7,tile(8,1.7),-63.988,.85,30,Math.PI/2);Pl(g,8,1.7,tile(8,1.7),-56.012,.85,30,-Math.PI/2);
  ceiling(g,-60,30,8,8,3.2,'#8a8c86','rgba(30,32,30,.8)');
  /* forno de tijolos */
  const bt=canvasTex(128,128,(c,w,h)=>{c.fillStyle='#4a2a1c';c.fillRect(0,0,w,h);const r=mulberry(6);for(let y=0;y<8;y++)for(let x=-1;x<4;x++){c.fillStyle='hsl('+(10+r()*12)+',52%,'+(26+r()*16)+'%)';c.fillRect(x*36+(y%2)*18+2,y*16+2,32,12)}speckle(c,w,h,500,.35)});
  bt.repeat.set(2,2);const brick=tm(bt,.95);
  B(g,1.25,.85,1.35,brick,-63.33,.425,33);
  const dome=put(g,M(new THREE.SphereGeometry(.72,20,10,0,TAU,0,Math.PI/2),brick,false),-63.36,.85,33);dome.scale.set(.9,.95,.95);
  put(g,M(new THREE.CircleGeometry(.36,16,0,Math.PI),black,false),-62.69,.87,33).rotation.y=Math.PI/2;
  put(g,M(new THREE.CircleGeometry(.27,14,0,Math.PI),fireM,false),-62.685,.885,33).rotation.y=Math.PI/2;
  for(let i=0;i<9;i++){const a=i/8*Math.PI;B(g,.1,.11,.13,mc(0x6a3a28,.9),-62.68,.87+Math.sin(a)*.4,33+Math.cos(a)*.4).rotation.x=Math.PI/2-a}
  C(g,.15,.15,1.7,mc(0x4a4e54,.45,.7),-63.5,2.35,33,14);put(g,glowSprite(0xff8a30,1.5,.55),-62.5,1.0,33);
  pool(g,2.2,2.2,poolM(0xff7a20,.2),-62.2,.05,33,0,-Math.PI/2);
  for(let i=0;i<4;i++)C(g,.06,.06,.6,mc(0x6a4428,.9),-63.1+(i%2)*.15,.08+Math.floor(i/2)*.11,31.95+(i%2)*.12,8).rotation.z=Math.PI/2;
  C(g,.012,.012,1.3,wood,-62.62,.72,32.2,6).rotation.z=.22;B(g,.34,.014,.3,wood,-62.48,1.37,32.2).rotation.z=.22;
  /* suporte pendurado sobre a ilha */
  B(g,2.3,.035,.035,black,-60,2.45,30.6);B(g,.035,.035,.7,black,-61.15,2.45,30.6);B(g,.035,.035,.7,black,-58.85,2.45,30.6);
  [-61.15,-58.85].forEach(x=>C(g,.006,.006,.75,black,x,2.82,30.6,4));
  for(let i=0;i<7;i++){const x=-60.95+i*.32,l=.24+(i%3)*.09;C(g,.008,.008,l,steel,x,2.43-l/2,30.6,5);
    if(i%3===0)S_(g,.065,steel,x,2.43-l-.03,30.6).scale.y=.6;else if(i%3===1){const p=C(g,.12,.12,.035,black,x,2.43-l-.1,30.6,16);p.rotation.x=Math.PI/2}else B(g,.09,.13,.012,steel,x,2.43-l-.06,30.6)}
  /* bancada: massa, farinha, rolo, tomates e uma pizza pela metade */
  [[-61.0,30.35],[-60.82,30.2],[-61.15,30.15]].forEach(p=>S_(g,.09,dough,p[0],1.0,p[1]).scale.y=.7);
  put(g,M(new THREE.ConeGeometry(.22,.07,14),white,false),-61.05,.98,30.85);
  C(g,.04,.04,.42,wood,-60.55,.99,30.25,10).rotation.z=Math.PI/2;
  C(g,.34,.34,.025,wood,-59.45,.958,30.85,20);B(g,.45,.02,.07,wood,-58.95,.958,30.85);
  C(g,.3,.3,.03,dough,-59.45,.98,30.85,20);C(g,.26,.26,.012,red,-59.45,1.0,30.85,20);
  const rp=mulberry(13);for(let i=0;i<9;i++){const a=rp()*TAU,r=rp()*.2;C(g,.035,.035,.014,mc(0x8a1a1a,.5),-59.45+Math.cos(a)*r,1.012,30.85+Math.sin(a)*r,8)}
  const crate=(x,z,y)=>{B(g,.6,.03,.42,wood,x,y,z);[-.2,.2].forEach(d=>B(g,.62,.09,.025,wood,x,y+.09,z+d));[-.3,.3].forEach(d=>B(g,.025,.09,.42,wood,x+d,y+.09,z));for(let i=0;i<14;i++)S_(g,.065,i%7?red:green,x-.22+(i%5)*.11,y+.08+(i>9?.08:0),z-.12+Math.floor(i/5)%2*.14+(i>9?.06:0),8,6)};
  crate(-62.4,33.55,.02);crate(-61.6,33.55,.02);crate(-62.4,33.55,.24);
  /* pia, faca e sacos de farinha */
  B(g,.8,.035,.6,steel,-58.55,.955,26.45);B(g,.62,.012,.42,mc(0x2c343a,.2,.8),-58.55,.976,26.47);
  C(g,.022,.022,.3,steel,-58.55,1.1,26.16,8);C(g,.018,.018,.22,steel,-58.55,1.24,26.26,8).rotation.x=Math.PI/2;
  for(let i=0;i<3;i++)C(g,.11,.11,.012,white,-58.7,1.0+i*.014,26.45,14);
  B(g,.8,.07,.03,black,-59.7,1.62,26.04);
  for(let i=0;i<5;i++){const x=-60+i*.16;B(g,.035+(i%2)*.025,.22+(i%3)*.05,.008,steel,x,1.48-(i%3)*.025,26.06);B(g,.03,.09,.02,black,x,1.66,26.06)}
  [[-56.5,29.2,.22],[-56.5,29.65,.22],[-56.52,29.42,.56]].forEach((p,i)=>{const s=S_(g,.26,sack,p[0],p[2],p[1],12,9);s.scale.set(1,.8,.9);s.rotation.y=i;B(g,.16,.08,.04,red,p[0]-.25,p[2],p[1])});
  [[-63.55,29.55,.26],[-63.3,29.95,.2],[-63.6,30.2,.22]].forEach(p=>{S_(g,p[2],mc(0x14161a,.35,.2),p[0],p[2]*.85,p[1],10,8).scale.y=.9;put(g,M(new THREE.ConeGeometry(.05,.1,7),mc(0x14161a,.35,.2),false),p[0],p[2]*1.72,p[1])});
  Pl(g,.9,.9,clawM,-56.02,1.7,28,-Math.PI/2);Pl(g,1.4,1.4,stainM,-63.975,2.35,30.6,Math.PI/2);Pl(g,1.6,1.6,stainM,-58.4,2.5,26.02);
  bake(g);
})();

/* ----- o que se mexe ----- */
return function(t){
  const power=1-(S.darkK||0),fl=Math.random()<.025?.35:1;
  lampM.emissiveIntensity=2*fl*power;lampPools[0].opacity=.2*fl*power;lampPools[1].opacity=.11*fl*power;lampPools[2].opacity=.16*power;
  const fc=Math.sin(t*1.3)>.96&&Math.random()<.6?.15:1;
  tubeM.emissiveIntensity=1.3*fc;corrPool.opacity=.14*fc;
  const b=Math.floor(t*2.4)%2;bulbA.emissiveIntensity=b?2.1:.35;bulbB.emissiveIntensity=b?.35:2.1;
  neonM.opacity=Math.random()<.02?.35:.92+Math.sin(t*9)*.08;
  fireM.emissiveIntensity=1.5+Math.sin(t*13)*.25+Math.random()*.35;
  staticTex.offset.set(Math.random(),Math.random());
  if(staticM.color.setScalar)staticM.color.setScalar(.45*power);
  if(DT.extra)DT.extra(t);
};
})();
