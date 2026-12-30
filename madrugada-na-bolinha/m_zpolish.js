/* ===== acabamento de todos os modelos: reflexo, luz de contorno, desgaste e sombra no chão ===== */
(function(){
let env=null;
try{
  if(THREE.PMREMGenerator){
    const tx=canvasTex(256,128,(g,w,h)=>{
      const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'#3b3656');v.addColorStop(.5,'#241c2c');v.addColorStop(1,'#0d0807');g.fillStyle=v;g.fillRect(0,0,w,h);
      const luz=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
      luz(64,22,30,'#fff2d8');luz(178,56,26,'#6f92ff');luz(128,62,18,'#ffa860');luz(226,30,16,'#d8d0ff');
    });
    tx.encoding=THREE.sRGBEncoding;
    const pm=new THREE.PMREMGenerator(renderer);env=pm.fromEquirectangular(tx).texture;pm.dispose();
  }
}catch(e){env=null}
FX.env=env;
const wear=canvasTex(128,128,(g,w,h)=>{
  g.fillStyle='#efedea';g.fillRect(0,0,w,h);KIT.noiseDots(g,w,h,1100,.22);KIT.blotch(g,w,h,12,'rgba(60,40,26,.3)');
  g.strokeStyle='rgba(30,20,14,.3)';g.lineWidth=1;for(let i=0;i<22;i++){const x=KIT.R()*w,y=KIT.R()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(KIT.R()-.5)*22,y+(KIT.R()-.5)*9);g.stroke()}
});
wear.encoding=THREE.sRGBEncoding;
const RIM='vec3 upV=normalize(viewMatrix[1].xyz);float upF=dot(normal,upV);gl_FragColor.rgb*=1.0-.34*clamp(-upF,0.0,1.0)+.07*clamp(upF,0.0,1.0);\nfloat rimF=pow(1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0),2.6);\ngl_FragColor.rgb+=vec3(.6,.75,1.5)*rimF*(gl_FragColor.rgb*.85+.014);\ngl_FragColor.rgb+=vec3(1.3,.55,.25)*rimF*clamp(-normal.x,0.0,1.0)*(gl_FragColor.rgb*.7+.01);\n#include <tonemapping_fragment>';
const rim=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <tonemapping_fragment>',RIM)};
const done=new Set();
function mat_(m){
  if(!m||done.has(m)||!m.isMeshStandardMaterial)return;done.add(m);
  if(env){m.envMap=env;m.envMapIntensity=(m.metalness>.5?1.25:(m.roughness<.55?.8:.4))}
  const glows=m.emissive&&m.color&&m.color.getHex&&m.color.getHex()===0x111111;
  if(!m.map&&!m.transparent&&!glows){m.map=wear;m.bumpMap=wear;m.bumpScale=.006}
  else if(m.map&&!m.bumpMap&&!m.transparent&&!glows){m.bumpMap=m.map;m.bumpScale=.014}
  m.onBeforeCompile=rim;m.needsUpdate=true;
}
const blob=canvasTex(64,64,(g,w,h)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(.55,'rgba(0,0,0,.45)');q.addColorStop(1,'rgba(0,0,0,0)');g.clearRect(0,0,w,h);g.fillStyle=q;g.fillRect(0,0,w,h)});
const blobM=new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false});
function polish(m){if(m&&m.group&&m.group.traverse)m.group.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(mat_)})}
/* modelos das primeiras noites: cantos arredondados nas caixas e membros torneados no lugar de tubos retos */
const geoCache=new Map();
function rbox(p){
  const h=[p.width/2,p.height/2,p.depth/2],r=Math.min(.09,Math.min(p.width,p.height,p.depth)*.32);
  const g=new THREE.BoxGeometry(p.width,p.height,p.depth,6,6,6),P=g.attributes.position,N=g.attributes.normal,v=[0,0,0],c=[0,0,0];
  for(let i=0;i<P.count;i++){
    v[0]=P.getX(i);v[1]=P.getY(i);v[2]=P.getZ(i);
    for(let k=0;k<3;k++){const q=Math.round(v[k]/h[k]*3),a=Math.abs(q),x=a===3?h[k]:a===2?h[k]-r*.4:a===1?h[k]-r:0;v[k]=Math.sign(q)*x;c[k]=Math.max(-h[k]+r,Math.min(h[k]-r,v[k]))}
    const d=Math.hypot(v[0]-c[0],v[1]-c[1],v[2]-c[2]);
    if(d>1e-6){const n=[(v[0]-c[0])/d,(v[1]-c[1])/d,(v[2]-c[2])/d];P.setXYZ(i,c[0]+n[0]*r,c[1]+n[1]*r,c[2]+n[2]*r);N.setXYZ(i,n[0],n[1],n[2])}
    else P.setXYZ(i,v[0],v[1],v[2]);
  }
  return g;
}
function limbGeo(p){
  const a=p.radiusBottom,b=p.radiusTop,H=p.height/2,m=(a+b)/2,e=Math.min(H*.16,m*.9);
  const prof=[[.001,-H],[a*.8,-H],[a*1.14,-H+e*.35],[a*1.14,-H+e*.8],[a*.9,-H+e*1.1],[m*1.13,-H*.3],[m*1.15,0],[m*.94,H*.45],[b*.88,H-e*1.1],[b*1.14,H-e*.8],[b*1.14,H-e*.35],[b*.8,H],[.001,H]];
  return new THREE.LatheGeometry(prof.map(q=>new THREE.Vector2(q[0],q[1])),Math.max(14,p.radialSegments||14));
}
function soften(m,thin){
  if(!THREE.LatheGeometry||!m||!m.group||!m.group.traverse)return;
  m.group.traverse(o=>{
    const g=o.isMesh&&o.geometry,p=g&&g.parameters;if(!p)return;
    const key=g.uuid+(thin?'t':'');if(geoCache.has(key)){o.geometry=geoCache.get(key);return}
    let n=null;
    if(g.type==='BoxGeometry'&&Math.min(p.width,p.height,p.depth)>.05&&!Array.isArray(o.material))n=rbox(p);
    else if(g.type==='CylinderGeometry'&&!p.openEnded&&!Array.isArray(o.material)){
      const r=Math.max(p.radiusTop,p.radiusBottom),q=Math.min(p.radiusTop,p.radiusBottom);
      if(thin&&r<.045&&p.height>.2){n=limbGeo(Object.assign({},p,{radiusTop:p.radiusTop*1.65,radiusBottom:p.radiusBottom*1.65}))}
      else if(r>=.035&&r<.4&&q>r*.5&&p.height>r*2.4)n=limbGeo(p);
    }
    if(n){geoCache.set(key,n);o.geometry=n}
  });
}
try{soften(JORJAO);soften(QUEIJO);soften(BOLINHAO);soften(TEIA,true)}catch(e){}
ALL_MODELS.concat([TEIA]).forEach(polish);
/* sombra de contato nos que andam no chão */
[[JORJAO,1.5],[BOLINHAO,1.9],[JUMP_DEF.maestro.m(),1.3],[JUMP_DEF.dono.m(),1.9]].concat(ALL_MODELS.filter(q=>q.pose).map(q=>[q,1])).forEach(([m,r])=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(r,r),blobM);p.rotation.x=-Math.PI/2;p.position.y=.015;m.group.add(p)});

/* desempenho: junta as peças paradas que usam o mesmo material (só nos modelos novos) */
const POSES=[{},{scare:1},{walk:1,phase:1.3},{walk:1,phase:4.1},{chase:1,near:1},{calm:1,sit:1},{reach:1,jerk:1,headX:.3},{jaw:1,listen:1,look:1,lean:.3},{open:1,ext:.5,shake:1,crank:2,jaw:.5}];
const sig=o=>[...o.position.toArray(),o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w,...o.scale.toArray()].map(v=>v.toFixed(4)).join()+(o.visible?1:0);
function weld(m){
  if(!m||!THREE.BufferGeometry||!m.group||!m.group.traverse)return;
  const all=[],base=new Map(),moving=new Set();m.group.traverse(o=>{if(o!==m.group){all.push(o);base.set(o,sig(o))}});
  const check=()=>all.forEach(o=>{if(sig(o)!==base.get(o))moving.add(o)});
  POSES.forEach((p,i)=>{m.update(1.37+i*.91,.05,p);check();m.update(4.2+i*1.7,.05,p);check()});
  if(m.pose)for(let i=0;i<5;i++){m.pose(i);check()}
  const groups=new Map();
  all.forEach(o=>{if(!o.isMesh||moving.has(o)||o.children.length||!o.visible||Array.isArray(o.material))return;
    const k=o.parent.uuid+'|'+o.material.uuid;(groups.get(k)||groups.set(k,[]).get(k)).push(o)});
  groups.forEach(list=>{if(list.length<2)return;
    const P=[],N=[],U=[];
    list.forEach(o=>{o.updateMatrix();const c=o.geometry.clone();const g=c.index?c.toNonIndexed():c;g.applyMatrix4(o.matrix);
      const p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv&&g.attributes.uv.array;
      for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i])}for(let i=0;i<p.length/3*2;i++)U.push(u?u[i]:0)});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    const par=list[0].parent,w=new THREE.Mesh(g,list[0].material);w.castShadow=list[0].castShadow;w.receiveShadow=true;
    list.forEach(o=>par.remove(o));par.add(w);
  });
  if(m.pose)m.pose(m.poseK||0);m.update(0,0,{});
}
['maestro','dono','agulha','xereta','mola'].forEach(k=>{try{weld(JUMP_DEF[k].m())}catch(e){}});
ALL_MODELS.filter(q=>q.pose).forEach((q,i)=>{try{q.poseK=i;weld(q)}catch(e){}});
})();
