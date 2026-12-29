/* ===== DECO: peças de cenário das noites 3, 4 e 6 (e da luta final) =====
   Monte as peças num grupo e chame DECO.bake(grupo): vira uma malha por material. */
const DECO=(function(){
const R=mulberry(311);
const MC={};
const mc=(c,r,m)=>{const k=c+'_'+r+'_'+(m||0);return MC[k]||(MC[k]=mat(c,{roughness:r===undefined?.8:r,metalness:m||0}))};
const EC={};
const glow=(c,k)=>{const q=c+'_'+(k||1.6);return EC[q]||(EC[q]=emi(c,k||1.6))};
const put=(p,o,x,y,z)=>{o.castShadow=false;o.position.set(x,y,z);p.add(o);return o};
const B=(p,w,h,d,m,x,y,z,ry,rz)=>{const o=put(p,box(w,h,d,m),x,y,z);if(ry)o.rotation.y=ry;if(rz)o.rotation.z=rz;return o};
const C=(p,rt,rb,h,m,x,y,z,seg)=>put(p,cyl(rt,rb,h,m,seg||10),x,y,z);
const S_=(p,r,m,x,y,z,sx,sy,sz)=>{const o=put(p,sph(r,m,r<.06?6:r<.15?8:12,r<.06?4:r<.15?6:9),x,y,z);if(sx)o.scale.set(sx,sy,sz);return o};
const N=(p,r,h,m,x,y,z,seg)=>put(p,cone(r,h,m,seg||8),x,y,z);
const Pl=(p,w,h,m,x,y,z,ry,rx)=>{const o=put(p,plane(w,h,m),x,y,z);o.rotation.set(rx||0,ry||0,0,'YXZ');return o};
const Tor=(p,r,t,m,x,y,z,arc)=>put(p,M(new THREE.TorusGeometry(r,t,6,18,arc||Math.PI*2),m),x,y,z);
const group=(p,x,y,z,ry)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);g.rotation.y=ry||0;p.add(g);return g};
const UP=new THREE.Vector3(0,1,0),D=new THREE.Vector3();
/* cano/corda reta entre dois pontos */
function rod(p,a,b,r,m,seg){D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=D.length()||.001,o=C(p,r,r,l,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,seg||7);o.quaternion.setFromUnitVectors(UP,D.multiplyScalar(1/l));return o}
/* material de quadro/placa desenhado em canvas */
const art=(key,w,h,draw,o)=>mat(0xffffff,Object.assign({map:KIT.tx('deco_'+key,w,h,draw),roughness:.9},o||{}));
/* decalque transparente (mancha, tapete, risco) */
const decal=(key,w,h,draw)=>art(key,w,h,(g,W,H)=>{g.clearRect(0,0,W,H);draw(g,W,H)},{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,roughness:1});
/* letreiro que brilha no escuro */
const neon=(key,text,col,w,h)=>{const t=KIT.tx('neon_'+key,w||256,h||64,(g,W,H)=>{g.clearRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';let s=H*.62;g.font='bold '+s+'px sans-serif';
  while(g.measureText(text).width>W-24&&s>10){s-=2;g.font='bold '+s+'px sans-serif'}
  g.shadowColor=col;g.shadowBlur=14;g.strokeStyle=col;g.lineWidth=5;g.strokeText(text,W/2,H/2);g.shadowBlur=6;g.fillStyle='#fff';g.fillText(text,W/2,H/2)});
  return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})};
/* luz falsa: clarão somado, sem custo de PointLight */
const poolT=()=>KIT.tx('deco_pool',128,128,(g)=>{const r=g.createRadialGradient(64,64,2,64,64,62);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.4)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const poolM=(c,op)=>new THREE.MeshBasicMaterial({map:poolT(),color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});
function pool(p,w,h,m,x,y,z,ry,rx){const o=Pl(p,w,h,m,x,y,z,ry,rx);o.userData.keep=1;o.receiveShadow=false;return o}
/* ---------- peças prontas ---------- */
/* varal de lampadinhas em catenária entre dois pontos */
function lights(p,a,b,n,sag,cols){const wire=mc(0x14101a,.9);let prev=a;
  for(let i=1;i<=n;i++){const u=i/n,q=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*sag,a[2]+(b[2]-a[2])*u];rod(p,prev,q,.006,wire,3);if(i<n)put(p,M(new THREE.OctahedronGeometry(.042,0),glow(cols[i%cols.length],2.2)),q[0],q[1]-.04,q[2]);prev=q}}
/* bandeirolas */
function pennants(p,a,b,n,sag,cols){const wire=mc(0x14101a,.9);let prev=a;
  for(let i=1;i<=n;i++){const u=i/n,q=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*sag,a[2]+(b[2]-a[2])*u];rod(p,prev,q,.006,wire,3);
    const f=N(p,.1,.22,mc(cols[i%cols.length],.7),(prev[0]+q[0])/2,(prev[1]+q[1])/2-.11,(prev[2]+q[2])/2,3);f.rotation.x=Math.PI;f.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2])+Math.PI/2;f.scale.z=.18;prev=q}}
/* caixa de presente */
function gift(p,s,col,x,y,z,ry){const g=group(p,x,y,z,ry),rib=mc(0xd8aa44,.35,.8);B(g,s,s,s,mc(col,.6),0,s/2,0);B(g,s*1.02,s*1.02,s*.13,rib,0,s/2,0);B(g,s*.13,s*1.02,s*1.02,rib,0,s/2,0);
  for(const k of[-1,1]){const t=Tor(g,s*.13,s*.035,rib,k*s*.1,s*1.08,0);t.rotation.x=Math.PI/2;t.rotation.y=k*.5}return g}
/* cadeira de madeira com encosto */
function chair(p,m,x,z,ry,s){const g=group(p,x,0,z,ry);g.scale.setScalar(s||1);B(g,.44,.05,.42,m,0,.46,0);for(const a of[-1,1])for(const b of[-1,1])B(g,.045,.46,.045,m,a*.18,.23,b*.17);
  for(const a of[-1,1])B(g,.05,.6,.045,m,a*.19,.78,-.18);for(let i=0;i<2;i++)B(g,.4,.09,.03,m,0,.8+i*.2,-.18);return g}
/* cano na parede com braçadeiras e válvula */
function pipe(p,pts,r,m,clamps){for(let i=1;i<pts.length;i++){rod(p,pts[i-1],pts[i],r,m,9);S_(p,r*1.25,m,pts[i][0],pts[i][1],pts[i][2])}
  S_(p,r*1.25,m,pts[0][0],pts[0][1],pts[0][2]);if(clamps)clamps.forEach(c=>S_(p,r*1.7,mc(0x2a2420,.6,.6),c[0],c[1],c[2],.55,1,1))}
function valve(p,x,y,z,ry){const g=group(p,x,y,z,ry),m=mc(0xb02a20,.45,.5);Tor(g,.13,.022,m,0,0,.06);B(g,.25,.025,.025,m,0,0,.06);B(g,.025,.25,.025,m,0,0,.06);rod(g,[0,0,-.02],[0,0,.07],.025,mc(0x555555,.4,.8));return g}
/* quadro emoldurado */
function frame(p,w,h,face,x,y,z,ry,fc,tilt){const g=group(p,x,y,z,ry);if(tilt)g.rotation.z=tilt;const f=mc(fc===undefined?0x6a4a1e:fc,.45,.5);
  B(g,w+.1,h+.1,.035,f,0,0,0);Pl(g,w,h,face,0,0,.028);return g}
/* cores lisas viram cor por vértice: dezenas de materiais caem em dois (fosco e metal) */
const VM=[];
let GM=null;
const gm=()=>GM||(GM=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true}));
const vm=k=>VM[k]||(VM[k]=mat(0xffffff,{vertexColors:true,roughness:[.74,.36,.2][k],metalness:[.05,.75,.25][k]}));
function bake(root){
  root.updateMatrixWorld(true);
  const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),m=new THREE.Matrix4(),groups=new Map(),gone=[];
  root.traverse(o=>{
    if(!o.isMesh||o.userData.keep||Array.isArray(o.material))return;
    let mt=o.material,col=null;const e=mt.emissive;
    if(!mt.map&&!mt.transparent&&!mt.vertexColors&&mt.color&&e){
      if(e.r||e.g||e.b){const k=mt.emissiveIntensity;col={r:e.r*k+mt.color.r*.2,g:e.g*k+mt.color.g*.2,b:e.b*k+mt.color.b*.2};mt=gm()}
      else{col=mt.color;mt=vm(mt.metalness>.45?1:mt.roughness<.3?2:0)}
    }
    let g=groups.get(mt);if(!g)groups.set(mt,g={P:[],N:[],U:[],C:[],vc:!!col});
    const c=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    c.applyMatrix4(m.multiplyMatrices(inv,o.matrixWorld));
    const P=c.attributes.position.array,Nn=c.attributes.normal.array,U=c.attributes.uv&&c.attributes.uv.array;
    for(let i=0;i<P.length;i++){g.P.push(P[i]);g.N.push(Nn[i])}
    for(let i=0;i<P.length/3*2;i++)g.U.push(U?U[i]:0);
    if(g.vc)for(let i=0;i<P.length/3;i++)g.C.push(col?col.r:1,col?col.g:1,col?col.b:1);
    gone.push(o);
  });
  gone.forEach(o=>o.parent.remove(o));
  groups.forEach((g,material)=>{
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(g.P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(g.N,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(g.U,2));
    if(g.vc)geo.setAttribute('color',new THREE.Float32BufferAttribute(g.C,3));
    const w=new THREE.Mesh(geo,material);w.receiveShadow=true;w.castShadow=false;root.add(w);
  });
}
/* junta as malhas paradas soltas na cena (em blocos de `cell` metros); pisos ficam de fora para os reflexos */
function bakeStatic(sc,skip,cell){
  const groups=new Map();sc.updateMatrixWorld(true);
  sc.children.slice().forEach(o=>{
    if(!o.isMesh||o.isInstancedMesh||o.children.length||(skip&&skip.includes(o)))return;
    const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;
    if(!bb||o.position.y+bb.max.y*o.scale.y<.06)return;
    const key=cell?Math.floor(o.position.x/cell)+'_'+Math.floor(o.position.z/cell):'0';
    let gr=groups.get(key);if(!gr){gr=new THREE.Group();groups.set(key,gr)}
    gr.add(o);
  });
  groups.forEach(g=>{sc.add(g);bake(g)});
}
return{bakeStatic,R,mc,glow,put,B,C,S:S_,N,Pl,Tor,group,rod,art,decal,neon,pool,poolM,lights,pennants,gift,chair,pipe,valve,frame,bake};
})();
/* ---------- noite 5: o escritório depois que o chefão passou ---------- */
const S_boss=()=>S.night===NIGHT_BOSS&&S.set==='office'&&S.mode!=='title';
DT.extra=(function(){
  const {B,C,S,Pl,group,rod,mc,glow,art,decal,pool,poolM,R}=DECO,P=Math.PI;
  const all=DECO.group(scene),d=DECO.group(all);all.visible=false;
  const crack=decal('rachadura',256,256,(g)=>{g.strokeStyle='rgba(8,4,2,.92)';g.lineCap='round';
    const ramo=(x,y,a,w)=>{for(let i=0;i<6&&w>.6;i++){const nx=x+Math.cos(a)*22,ny=y+Math.sin(a)*22;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();x=nx;y=ny;a+=(KIT.R()-.5)*1.1;w*=.8;if(KIT.R()<.28)ramo(x,y,a+(KIT.R()<.5?-1:1),w*.7)}};
    for(let i=0;i<6;i++)ramo(128,128,i/6*TAU+KIT.R(),7)});
  const garra=decal('garrona',256,256,(g)=>{g.lineCap='round';for(let i=0;i<4;i++){const x=56+i*46;for(const[c,w,dx]of[['rgba(8,3,2,.95)',15,4],['rgba(240,220,190,.85)',4,0]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x+40+dx,14+i*9);g.quadraticCurveTo(x-6+dx,110,x-34+dx,236-i*12);g.stroke()}}});
  const tinta=decal('escrita',512,128,(g)=>{g.fillStyle='#c4141c';g.textAlign='center';g.font='bold 54px monospace';g.fillText('HOJE É MEU DIA',256,62);for(let i=0;i<22;i++){const x=40+KIT.R()*430;g.fillRect(x,66,2+KIT.R()*3,10+KIT.R()*46)}});
  const papel=mc(0xd8d0bc,.95),entulho=mc(0x5a4a40,.95),escuro=mc(0x1a1418,.7,.3),ferro=mc(0x6a6e78,.4,.7);
  Pl(d,1.5,1.5,crack,-1.85,2.05,-2.47);Pl(d,1.1,1.1,crack,2.3,2.5,-2.47,0).rotation.z=2;Pl(d,1.5,1.5,crack,-2.965,2.2,-1.0,P/2);Pl(d,1.3,1.3,crack,2.962,1.9,-1.5,-P/2);
  Pl(d,1.2,1.4,garra,1.75,1.75,-2.466);Pl(d,1.0,1.1,garra,-2.955,1.2,-1.3,P/2);
  Pl(d,1.9,.48,tinta,-1.2,2.43,-2.462).rotation.z=.05;
  /* placa do teto caída, fios soltos */
  const q=group(d,1.55,2.62,-1.55);q.rotation.set(.25,.2,-.75);B(q,1.05,.05,.8,mc(0x8a8478,.95),0,0,0);B(q,1.09,.025,.03,ferro,0,.03,.4);B(q,.03,.025,.8,ferro,.54,.03,0);
  for(const[x,z,l,c]of[[1.9,-1.7,.75,0x1a1418],[2.05,-1.55,.55,0xb0281c],[1.75,-1.9,.6,0x1a3a8a],[-1.6,-1.8,.5,0x1a1418]])d.add(KIT.tube([[x,3.1,z],[x+.08,3.1-l*.6,z+.05],[x-.06,3.1-l,z+.02]],.014,mc(c,.6),14,5));
  /* entulho e papéis no chão */
  for(let i=0;i<46;i++){const lado=i%2?1:-1,x=lado*(1.15+R()*1.6),z=-2.3+R()*2.0;if(i%3===0){Pl(d,.2,.26,papel,x,.02+i*.0004,z,R()*3,-P/2)}else{const s=.04+R()*.11,o=B(d,s,s*.6,s*1.3,entulho,x,s*.3,z,R()*3);o.rotation.z=(R()-.5)*.7}}
  rod(d,[-2.3,.05,-.4],[-1.4,.04,-1.5],.03,ferro);rod(d,[1.7,.04,-.2],[2.5,.3,-1.4],.025,escuro);
  DECO.bake(d);
  /* luz vermelha de emergência e faíscas (fora do agrupamento) */
  const lm=emi(0xff1a1a,2),dome=DECO.group(all,.0,2.82,-2.4);DECO.S(dome,.09,lm,0,0,0,1,1,.8);DECO.B(dome,.26,.05,.14,ferro,0,-.09,0);
  const sweep=poolM(0xff2020,.3),s1=pool(all,2.6,2.0,sweep,0,2.2,-2.455),s2=pool(all,2.4,2.0,sweep,-2.95,1.9,-1.2,P/2),s3=pool(all,2.4,2.0,sweep,2.95,1.9,-1.2,-P/2);
  const spark=glowSprite(0xaad8ff,.34,0);spark.position.set(1.84,2.33,-1.68);all.add(spark);
  return function(t){
    all.visible=S_boss();if(!all.visible)return;
    const k=.5+.5*Math.sin(t*4.2),luz=1-(S.darkK||0);lm.emissiveIntensity=(.6+k*2.4)*luz;sweep.opacity=(.06+k*k*.3)*luz;
    s1.position.x=Math.sin(t*2.1)*1.6;s2.position.z=-1.2+Math.cos(t*2.1)*.9;s3.position.z=-1.2-Math.cos(t*2.1)*.9;
    spark.material.opacity=Math.random()<.06?1:spark.material.opacity*.7;
  };
})();
