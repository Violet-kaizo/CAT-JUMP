/* ===== gráficos: texturas PBR, instanciamento procedural, reflexo planar, luz volumétrica, bloom e color grading ===== */
(function(){
const T=THREE,KEY='bolinha.graficos';
const NOMES={auto:'Auto',alto:'Alto',medio:'Médio',leve:'Leve'};
const NIVEL={
  alto:{bloom:1,refl:2,every:1,vol:1,dust:420,pbr:1,inst:1},
  medio:{bloom:1,refl:3,every:2,vol:1,dust:220,pbr:1,inst:.6},
  leve:{bloom:0,refl:0,every:2,vol:0,dust:0,pbr:0,inst:.3}
};
const EFEITOS={bloom:'Bloom',grade:'Color grading',refl:'Reflexos',vol:'Luz volumétrica',pbr:'Texturas PBR',inst:'Instâncias'};
const on={bloom:true,grade:true,refl:true,vol:true,pbr:true,inst:true};
let mode='auto',autoLv=LOW?'medio':'alto',broken=false;
try{const v=localStorage.getItem(KEY);if(NOMES[v])mode=v}catch(e){}
const level=()=>mode==='auto'?autoLv:mode;
const cfg=()=>NIVEL[level()];

/* ---------- alvos e passes ---------- */
const gl2=!!renderer.capabilities.isWebGL2;
const size=new T.Vector2();
let W0=0,H0=0,sceneRT=null,b1a,b1b,b2a,b2b,reflRT=null,reflDivNow=0;
function target(w,h,depth,msaa){
  const o={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,depthBuffer:!!depth,stencilBuffer:false};
  let t;
  if(msaa&&gl2&&T.WebGLMultisampleRenderTarget){t=new T.WebGLMultisampleRenderTarget(w,h,o);t.samples=4}else t=new T.WebGLRenderTarget(w,h,o);
  t.texture.generateMipmaps=false;return t;
}
function alloc(){
  renderer.getDrawingBufferSize(size);
  const w=Math.max(8,size.x|0),h=Math.max(8,size.y|0);
  if(w===W0&&h===H0)return;W0=w;H0=h;
  [sceneRT,b1a,b1b,b2a,b2b,reflRT].forEach(t=>t&&t.dispose());reflRT=null;
  sceneRT=target(w,h,true,!LOW);sceneRT.texture.encoding=renderer.outputEncoding;
  b1a=target(w>>2||1,h>>2||1);b1b=target(w>>2||1,h>>2||1);b2a=target(w>>3||1,h>>3||1);b2b=target(w>>3||1,h>>3||1);
}
const qCam=new T.OrthographicCamera(-1,1,1,-1,0,1),qScene=new T.Scene();
const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial());quad.frustumCulled=false;qScene.add(quad);
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const shader=(fs,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false});
const U=v=>({value:v});
const mBright=shader(`uniform sampler2D t;uniform vec2 px;varying vec2 vUv;
vec3 s(vec2 o){vec3 c=texture2D(t,vUv+o*px).rgb;float m=max(c.r,max(c.g,c.b)),l=dot(c,vec3(.3,.59,.11));float k=smoothstep(.7,1.02,mix(l,m,.6));return c*k;}
void main(){gl_FragColor=vec4((s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25,1.);}`,{t:U(null),px:U(new T.Vector2())});
const mBlur=shader(`uniform sampler2D t;uniform vec2 d;varying vec2 vUv;
void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.384).rgb+texture2D(t,vUv-d*1.384).rgb)*.316;c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.0702;gl_FragColor=vec4(c,1.);}`,{t:U(null),d:U(new T.Vector2())});
const mComp=shader(`uniform sampler2D tS,tB1,tB2;uniform float bloom,sat,con,vig,grain,ab,time,grade,cctv,sw;uniform vec3 lift,gain;varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 uv=vUv;
if(cctv>.5){vec2 q=uv-.5;uv=.5+q*(1.+.11*dot(q,q))*.972;float row=floor(uv.y*110.);
uv.x+=(h(vec2(row,floor(time*11.)))-.5)*(.0016+.07*sw*sw)+sin(uv.y*26.+time*5.)*.0005;}
vec2 d=uv-.5;vec2 o=d*dot(d,d)*ab*grade;
vec3 c=vec3(texture2D(tS,uv-o).r,texture2D(tS,uv).g,texture2D(tS,uv+o).b);
vec3 bl=(texture2D(tB1,uv).rgb*.6+texture2D(tB2,uv).rgb*.9)*bloom;
c=1.-(1.-c)*(1.-clamp(bl,0.,1.));
if(grade>.5){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
c+=lift*(1.-smoothstep(0.,.55,l));c*=mix(vec3(1.),gain,smoothstep(.04,.75,l));
c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),con);
c*=1.-vig*smoothstep(.28,.82,length(d));
c+=(h(vUv*vec2(1973.,927.)+fract(time*7.31))-.5)*grain;}
if(cctv>.5){float y=fract(vUv.y*.8+time*.13);c*=1.+.11*smoothstep(.8,.9,y)*(1.-smoothstep(.9,1.,y));
c*=.985+.015*sin(time*37.);
c=mix(c,vec3(h(floor(vUv*vec2(300.,170.))+fract(time*13.7)*91.)*.85),clamp(sw*.9,0.,1.));
vec2 e=step(vec2(0.),uv)*step(uv,vec2(1.));c*=e.x*e.y;}
gl_FragColor=vec4(c,1.);}`,{tS:U(null),tB1:U(null),tB2:U(null),bloom:U(1),sat:U(1),con:U(0),vig:U(0),grain:U(0),ab:U(0),time:U(0),grade:U(1),cctv:U(0),sw:U(0),lift:U(new T.Vector3()),gain:U(new T.Vector3(1,1,1))});
function pass(m,t){quad.material=m;renderer.setRenderTarget(t);renderer.render(qScene,qCam)}

/* ---------- color grading: um clima por noite ---------- */
const P={
  menu:{lift:[.004,.006,.024],gain:[1.07,.99,.94],sat:1.08,con:.12,vig:.2,bloom:.95},
  sala:{lift:[-.002,.007,.022],gain:[1.08,1.01,.92],sat:1.08,con:.13,vig:.16,bloom:.9},
  oficina:{lift:[-.006,.018,.014],gain:[1.05,1.03,.91],sat:.95,con:.18,vig:.2,bloom:.95},
  sonho:{lift:[.024,.0,.032],gain:[1.06,.97,1.08],sat:1.2,con:.05,vig:.18,bloom:1.2},
  chefe:{lift:[.026,-.004,-.004],gain:[1.11,.94,.9],sat:1.1,con:.2,vig:.26,bloom:1.1},
  festa:{lift:[.018,.0,.012],gain:[1.13,1.01,.86],sat:1.14,con:.14,vig:.22,bloom:1.1},
  camera:{lift:[-.004,.02,.006],gain:[.95,1.06,.94],sat:.55,con:.17,vig:.34,bloom:.36,grain:.085,ab:.02},
  susto:{lift:[.014,-.004,-.004],gain:[1.02,.9,.88],sat:1.12,con:.34,vig:.4,bloom:.4,grain:.075,ab:.04}
};
function mood(){
  if(S.mode==='jump')return P.susto;
  if(S.mode==='title')return P.menu;
  if(S.set==='office'&&S.view==='cam')return P.camera;
  if(S.set==='service')return P.oficina;
  if(S.set==='basement')return P.sonho;
  if(S.set==='final')return P.festa;
  return S.night===NIGHT_BOSS?P.chefe:P.sala;
}
let snap=true;
function grade(dt){
  const p=mood(),u=mComp.uniforms,k=snap||S.mode==='jump'?1:Math.min(1,dt*3);snap=false;
  const L=(a,b)=>a+(b-a)*k;
  ['sat','con','vig'].forEach(n=>u[n].value=L(u[n].value,p[n]));
  u.grain.value=L(u.grain.value,p.grain||.028);u.ab.value=L(u.ab.value,p.ab||.007);
  u.lift.value.lerp(tmp.fromArray(p.lift),k);u.gain.value.lerp(tmp.fromArray(p.gain),k);
  u.bloom.value=cfg().bloom&&on.bloom?p.bloom:0;
}
const tmp=new T.Vector3(),camPos_=new T.Vector3(),vA=new T.Vector3(),vB=new T.Vector3();

/* ---------- sorteio com semente ---------- */
function seeded(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- texturas PBR: normal e rugosidade tiradas das próprias texturas ---------- */
const mapsByImg=new Map(),done=new Map();
function pow2(n){let p=16;while(p*2<=Math.min(256,n))p*=2;return p}
function pbrMaps(tex){
  const im=tex.image;if(!im||!im.width||!(im.getContext||im.tagName==='IMG'))return null;
  let c=mapsByImg.get(im);
  if(c===undefined){
    c=null;
    try{
      const w=pow2(im.width),h=pow2(im.height),a=document.createElement('canvas');a.width=w;a.height=h;
      const g=a.getContext('2d');g.drawImage(im,0,0,w,h);const src=g.getImageData(0,0,w,h).data;
      const H=new Float32Array(w*h);for(let i=0;i<w*h;i++)H[i]=(src[i*4]*.3+src[i*4+1]*.59+src[i*4+2]*.11)/255;
      const n=g.createImageData(w,h),r=g.createImageData(w,h),R=seeded(w*31+h),at=(x,y)=>H[((y+h)%h)*w+((x+w)%w)];
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=(y*w+x)*4;
        const dx=(at(x+1,y-1)+2*at(x+1,y)+at(x+1,y+1))-(at(x-1,y-1)+2*at(x-1,y)+at(x-1,y+1));
        const dy=(at(x-1,y+1)+2*at(x,y+1)+at(x+1,y+1))-(at(x-1,y-1)+2*at(x,y-1)+at(x+1,y-1));
        let nx=-dx*1.6,ny=dy*1.6,nz=1;const l=Math.hypot(nx,ny,nz);
        n.data[i]=(nx/l*.5+.5)*255;n.data[i+1]=(ny/l*.5+.5)*255;n.data[i+2]=(nz/l*.5+.5)*255;n.data[i+3]=255;
        const q=Math.max(0,Math.min(1,.68+(1-H[y*w+x])*.36+(R()-.5)*.1))*255;
        r.data[i]=r.data[i+1]=r.data[i+2]=q;r.data[i+3]=255;
      }
      const cn=document.createElement('canvas'),cr=document.createElement('canvas');cn.width=cr.width=w;cn.height=cr.height=h;
      cn.getContext('2d').putImageData(n,0,0);cr.getContext('2d').putImageData(r,0,0);c={cn,cr,by:new Map()};
    }catch(e){c=null}
    mapsByImg.set(im,c);
  }
  if(!c)return null;
  const k=tex.wrapS+'_'+tex.wrapT;let m=c.by.get(k);
  if(!m){m=[c.cn,c.cr].map(cv=>{const t=new T.CanvasTexture(cv);t.wrapS=tex.wrapS;t.wrapT=tex.wrapT;t.anisotropy=4;return t});c.by.set(k,m)}
  return m;
}
function pbrSet(m,use){
  const d=done.get(m);if(!d||d.on===use)return;d.on=use;
  const s=use?d.new_:d.old;for(const k in s){if(k==='normalScale')m.normalScale.set(s[k],s[k]);else m[k]=s[k]}
  m.needsUpdate=true;
}
function pbrMat(m,isModel,isFloor){
  if(!m||done.has(m)||!m.isMeshStandardMaterial||m.transparent||!m.map||m.normalMap)return;
  const t=pbrMaps(m.map);if(!t)return;
  const old={normalMap:m.normalMap,roughnessMap:m.roughnessMap,bumpMap:m.bumpMap,roughness:m.roughness,normalScale:1,envMap:m.envMap,envMapIntensity:m.envMapIntensity};
  const neu={normalMap:t[0],roughnessMap:t[1],bumpMap:null,roughness:m.roughness*(isFloor?.72:isModel?.92:1),normalScale:isModel?.24:.34,envMap:m.envMap,envMapIntensity:m.envMapIntensity};
  if(!m.envMap&&FX.env&&(m.metalness>.3||m.roughness<.5)){neu.envMap=FX.env;neu.envMapIntensity=.45}
  done.set(m,{old,new_:neu,on:false});pbrSet(m,!!(cfg().pbr&&on.pbr));
}

/* ---------- dados de cada cenário ---------- */
const info=new Map(),models=new Set();
ALL_MODELS.forEach(m=>m&&m.group&&models.add(m.group));
Object.keys(JUMP_DEF).forEach(k=>{try{const m=JUMP_DEF[k].m();if(m&&m.group)models.add(m.group)}catch(e){}});
const box=new T.Box3();
function scan(sc){
  const d={sc,floors:[],small:[],mid:[],lights:[],beams:[],set:null,extra:new T.Group(),inst:[],stamp:0};
  sc.updateMatrixWorld(true);
  const rects=[],floorMats=new Set();
  const walk=(o,inModel)=>{
    if(o===d.extra)return;
    inModel=inModel||models.has(o);
    if(o.isLight&&(o.isPointLight||o.isSpotLight))d.lights.push(o);
    if(o.isMesh&&o.geometry&&!o.isInstancedMesh){
      const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingBox)g.computeBoundingBox();
      o.getWorldScale(vA);const r=g.boundingSphere.radius*Math.max(vA.x,vA.y,vA.z);
      if(r<.1)d.small.push(o);
      else if(!inModel){
        if(r<3){vB.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);d.mid.push([o,vB.x,vB.z,r])}
        box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
        const dx=box.max.x-box.min.x,dz=box.max.z-box.min.z;
        if(box.max.y>-.08&&box.max.y<.04&&box.max.y-box.min.y<.45&&dx*dz>2.5&&o.visible){
          rects.push([box.min.x,box.min.z,box.max.x,box.max.z,box.max.y]);(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>floorMats.add(m));
        }
      }
    }
    for(const c of o.children)walk(c,inModel);
  };
  walk(sc,false);
  rects.sort((a,b)=>(b[2]-b[0])*(b[3]-b[1])-(a[2]-a[0])*(a[3]-a[1]));
  rects.forEach(r=>{if(!d.floors.some(f=>r[0]>=f[0]-.1&&r[1]>=f[1]-.1&&r[2]<=f[2]+.1&&r[3]<=f[3]+.1&&r[4]<=f[4]+.003))d.floors.push(r)});
  d.floorMats=floorMats;
  sc.add(d.extra);
  return d;
}
function applyPbr(d){
  const walk=(o,inModel)=>{
    if(o===d.extra)return;inModel=inModel||models.has(o);
    if(o.isMesh&&o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>pbrMat(m,inModel,d.floorMats.has(m)));
    for(const c of o.children)walk(c,inModel);
  };
  walk(d.sc,false);
}

/* ---------- instanciamento procedural: confete, parafusos, estrelas ---------- */
const dummy=new T.Object3D(),col=new T.Color();
function scatter(d,geo,mat,n,colors,place,R,float){
  const im=new T.InstancedMesh(geo,mat,n),base=[];
  im.frustumCulled=false;im.receiveShadow=!float;
  const area=d.floors.map(f=>(f[2]-f[0])*(f[3]-f[1])),tot=area.reduce((a,b)=>a+b,0);
  for(let i=0;i<n;i++){
    let q=R()*tot,k=0;while(k<area.length-1&&q>area[k])q-=area[k++];
    const f=d.floors[k],x=f[0]+R()*(f[2]-f[0]),z=f[1]+R()*(f[3]-f[1]);
    const b=place(x,z,R);base.push(b);
    dummy.position.set(b[0],b[1],b[2]);dummy.rotation.set(b[3],b[4],b[5]);dummy.scale.setScalar(b[6]);dummy.updateMatrix();
    im.setMatrixAt(i,dummy.matrix);im.setColorAt(i,col.set(colors[(R()*colors.length)|0]));
  }
  d.extra.add(im);d.inst.push({im,n,base,float});return im;
}
function decorate(d,set){
  if(!d.floors.length)return;
  const R=seeded(set.length*977+13),area=d.floors.reduce((a,f)=>a+(f[2]-f[0])*(f[3]-f[1]),0);
  const N=(dens,max)=>Math.max(30,Math.min(max,Math.round(area*dens)));
  const flat=new T.PlaneGeometry(.07,.04);flat.rotateX(-Math.PI/2);
  const paper=()=>new T.MeshStandardMaterial({roughness:.55,metalness:.05,side:T.DoubleSide});
  const onFloor=(x,z,R)=>[x,.008+R()*.006,z,0,R()*6.28,0,.6+R()*.8];
  if(set==='office'){
    scatter(d,flat,paper(),N(1.5,420),['#7b2d38','#8a6a2a','#2f4a72','#8d8578','#3f6b4a'],onFloor,R);
    scatter(d,new T.DodecahedronGeometry(.013),paper(),N(1.2,300),['#6a4a2a','#8a6a40','#4a3520'],(x,z,R)=>[x,.012,z,R()*3,R()*3,R()*3,.5+R()],R);
  }else if(set==='service'){
    const metal=()=>new T.MeshStandardMaterial({roughness:.34,metalness:.85,envMap:FX.env||null,envMapIntensity:.8});
    scatter(d,new T.CylinderGeometry(.032,.032,.016,6),metal(),N(2.2,200),['#b9bec8','#8a8f9a','#a8743a'],(x,z,R)=>[x,.01,z,0,R()*6.28,0,.6+R()*.7],R);
    scatter(d,new T.CylinderGeometry(.008,.008,.08,6),metal(),N(1.6,160),['#9aa0aa','#6a6f7a'],(x,z,R)=>[x,.01,z,Math.PI/2,0,R()*6.28,.7+R()*.6],R);
    scatter(d,flat,paper(),N(1,120),['#5a5248','#6e6456','#3a342c'],onFloor,R);
  }else{
    const sonho=set==='basement';
    scatter(d,flat,paper(),sonho?N(.45,2400):N(3,420),sonho?['#ff7ac8','#7ad0ff','#ffe27a','#9affc0','#b58aff']:['#ffcf4a','#e0485a','#4a8aff','#f2ead8','#c8548a'],onFloor,R);
    const glow=new T.MeshBasicMaterial({fog:true});
    scatter(d,new T.OctahedronGeometry(sonho?.05:.016),glow,sonho?N(.06,320):130,sonho?['#fff2a8','#ffb0e8','#b0e0ff']:['#ffdc7a','#ffb04a','#fff4d0'],
      (x,z,R)=>[x,.5+R()*2.1,z,0,R()*6.28,0,.5+R()*.9],R,sonho?'bob':'rise');
  }
}
function moveInst(d,t){
  const k=on.inst?cfg().inst:0;
  d.inst.forEach(o=>{
    o.im.count=Math.round(o.n*k);o.im.visible=k>0;
    if(!o.float||!k)return;
    for(let i=0;i<o.im.count;i++){
      const b=o.base[i],y=o.float==='rise'?.1+((b[1]+t*.09+i*.017)%2.6):b[1]+Math.sin(t*.7+i)*.14;
      dummy.position.set(b[0]+Math.sin(t*.3+i*1.7)*.12,y,b[2]);dummy.rotation.set(t*.5+i,b[4]+t*.8,0);dummy.scale.setScalar(b[6]);dummy.updateMatrix();o.im.setMatrixAt(i,dummy.matrix);
    }
    o.im.instanceMatrix.needsUpdate=true;
  });
}

/* ---------- luz volumétrica: cones nos focos, halo nas luzes baixas e poeira no facho ---------- */
const coneGeo=new T.CylinderGeometry(.07,1,1,28,8,true);coneGeo.translate(0,-.5,0);
const coneMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  uniforms:{col:U(new T.Color()),k:U(0),time:U(0),fogD:U(.03)},
  vertexShader:`varying vec3 vN,vV,vW;varying float vH;void main(){vH=-position.y;vN=normalize(normalMatrix*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 m=viewMatrix*w;vV=-m.xyz;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform vec3 col;uniform float k,time,fogD;varying vec3 vN,vV,vW;varying float vH;
float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){float e=pow(abs(dot(normalize(vN),normalize(vV))),1.9);float f=smoothstep(0.,.07,vH)*pow(1.-vH,1.25);
float d=length(vV);float near=smoothstep(.25,1.6,d);float a=e*f*(.55+.75*n(vW*2.4+vec3(time*.05,-time*.16,0.)))*k*near*exp(-fogD*fogD*d*d);
gl_FragColor=vec4(col*a,1.);}`});
const haloTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.3,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function shown(o){for(;o;o=o.parent)if(!o.visible)return false;return true}
function beams(d,cam,t){
  const use=cfg().vol&&on.vol;
  if(!d.beams.length&&d.lights.length)d.beams=d.lights.map(l=>({l,cone:null,halo:null,p:new T.Vector3(),dist:0}));
  d.beams.forEach(b=>{b.l.getWorldPosition(b.p);b.dist=b.p.distanceTo(camPos_)});
  const order=d.beams.slice().sort((a,b)=>a.dist-b.dist);let n=0;
  order.forEach(b=>{
    const l=b.l,I=Math.min(1.7,l.intensity),mine=l.isSpotLight&&b.dist<1.4;
    const ok=use&&I>.05&&!mine&&b.dist<34&&n<7&&shown(l)&&b.p.y>.2;
    const wantCone=ok&&(l.isSpotLight||b.p.y>=1.9),wantHalo=ok&&!l.isSpotLight;
    if(wantCone||wantHalo)n++;
    if(wantCone){
      if(!b.cone){b.cone=new T.Mesh(coneGeo,coneMat.clone());b.cone.frustumCulled=false;b.cone.renderOrder=5;d.extra.add(b.cone)}
      let len,rad;vB.set(0,-1,0);
      if(l.isSpotLight){l.target.getWorldPosition(vA);vB.copy(vA).sub(b.p).normalize();len=Math.min(l.distance||7,vB.y<-.25?b.p.y/-vB.y:5);rad=len*Math.tan(Math.min(.8,l.angle))*.85}
      else{len=b.p.y;rad=Math.min(1.7,len*.58)}
      b.cone.position.copy(b.p);b.cone.quaternion.setFromUnitVectors(vA.set(0,-1,0),vB);b.cone.scale.set(rad,len,rad);
      const u=b.cone.material.uniforms;u.col.value.copy(l.color);u.k.value=Math.min(.5,I*(l.isSpotLight?.34:.32))*(S.view==='cam'&&S.set==='office'?.35:1);u.time.value=t;u.fogD.value=d.sc.fog&&d.sc.fog.density||.02;
    }
    if(b.cone)b.cone.visible=!!wantCone;
    if(wantHalo){
      if(!b.halo){b.halo=new T.Sprite(new T.SpriteMaterial({map:haloTex,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));b.halo.renderOrder=6;d.extra.add(b.halo)}
      b.halo.position.copy(b.p);b.halo.scale.setScalar(.55+I*.45);b.halo.material.color.copy(l.color);
      b.halo.material.opacity=Math.min(.38,I*.24)*Math.min(1,Math.max(0,(b.dist-.5)/1.5));
    }
    if(b.halo)b.halo.visible=!!wantHalo;
  });
}
/* poeira: partículas em volta da câmera que só acendem dentro do facho */
const dust=(()=>{
  const N=420,g=new T.BufferGeometry(),R=seeded(4242),p=new Float32Array(N*3);
  for(let i=0;i<N*3;i++)p[i]=R();
  g.setAttribute('position',new T.BufferAttribute(p,3));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{time:U(0),c:U(new T.Vector3()),sp:U(new T.Vector3()),sd:U(new T.Vector3(0,0,-1)),ca:U(.9),on:U(0),col:U(new T.Color()),px:U(400)},
    vertexShader:`uniform float time,ca,on,px;uniform vec3 c,sp,sd;varying float a;
void main(){vec3 box=vec3(5.,3.,5.);vec3 q=position*box+vec3(sin(time*.21+position.y*30.)*.12,time*(.02+position.x*.03),cos(time*.17+position.x*40.)*.12);
vec3 w=mod(q-c,box)-box*.5+c;vec3 v=w-sp;float L=length(v);float beam=smoothstep(ca,ca+(1.-ca)*.6,dot(v/max(L,.001),sd))*on*(1.-smoothstep(3.,8.,L));
vec4 mv=viewMatrix*vec4(w,1.);float d=-mv.z;a=(beam*.75+.05)*smoothstep(.35,.9,d)*(1.-smoothstep(2.,3.,d));gl_Position=projectionMatrix*mv;gl_PointSize=clamp(px*(.006+position.z*.007)/max(d,.1),1.,7.);}`,
    fragmentShader:`uniform vec3 col;varying float a;void main(){vec2 d=gl_PointCoord-.5;float k=smoothstep(.5,.1,length(d));gl_FragColor=vec4(col*k*a,1.);}`});
  const pts=new T.Points(g,m);pts.frustumCulled=false;pts.renderOrder=7;return pts;
})();
function dustStep(d,cam,t){
  const n=cfg().vol&&on.vol?cfg().dust:0;
  if(dust.parent!==d.extra)d.extra.add(dust);
  dust.visible=n>0&&!!d.beams.length;if(!dust.visible)return;
  dust.geometry.setDrawRange(0,n);
  let best=null,score=0;
  d.beams.forEach(b=>{const l=b.l;if(!l.isSpotLight||l.intensity<.05||!shown(l))return;const s=l.intensity/(1+b.dist);if(s>score){score=s;best=b}});
  const u=dust.material.uniforms;u.time.value=t;u.c.value.copy(camPos_);u.px.value=H0;
  if(best){const l=best.l;l.target.getWorldPosition(vA);u.sp.value.copy(best.p);u.sd.value.copy(vA).sub(best.p).normalize();u.ca.value=Math.cos(l.angle);u.on.value=Math.min(1,l.intensity);u.col.value.copy(l.color)}
  else{u.on.value=0;u.col.value.set(0xc8c0e0)}
}

/* ---------- reflexo planar no chão ---------- */
const vc=new T.PerspectiveCamera(),texM=new T.Matrix4(),rot=new T.Matrix4(),NUP=new T.Vector3(0,1,0),plane=new T.Plane(),clip=new T.Vector4(),qv=new T.Vector4(),look=new T.Vector3(),vp=new T.Vector3();
const REFL={office:[1,.6],service:[1.1,1.6],basement:[.55,.6],final:[1.15,.6]};
const reflMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  uniforms:{t:U(null),tm:U(texM.clone()),k:U(.4),wet:U(.6),fogD:U(.03),px:U(new T.Vector2())},
  vertexShader:`uniform mat4 tm;varying vec4 vR;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=tm*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D t;uniform float k,wet,fogD;uniform vec2 px;varying vec4 vR;varying vec3 vW;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){if(vR.w<=0.)discard;float pud=smoothstep(.52,.72,n(vW.xz*1.15)*.7+n(vW.xz*3.3)*.3);
vec2 uv=vR.xy/vR.w+(vec2(n(vW.xz*7.),n(vW.xz*7.+9.))-.5)*.014*(1.-pud*.85);vec2 r=px*mix(2.4,.7,pud);
vec3 c=texture2D(t,uv).rgb*.28+(texture2D(t,uv+vec2(r.x,r.y)).rgb+texture2D(t,uv-vec2(r.x,r.y)).rgb+texture2D(t,uv+vec2(-r.x,r.y*2.)).rgb+texture2D(t,uv+vec2(r.x,-r.y*2.)).rgb)*.18;
vec3 V=cameraPosition-vW;float d=length(V);V/=d;float f=.42+.58*pow(1.-clamp(V.y,0.,1.),2.);
gl_FragColor=vec4(c*k*f*(.7+pud*wet)*exp(-fogD*fogD*d*d),1.);}`});
function floorOverlay(d){
  const P_=[];
  d.floors.forEach(f=>{const[a,b,c,e]=f,y=f[4]+.004;P_.push(a,y,b, a,y,e, c,y,e, a,y,b, c,y,e, c,y,b)});
  if(!P_.length)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));
  d.refl=new T.Mesh(g,reflMat);d.refl.frustumCulled=false;d.refl.renderOrder=2;d.refl.visible=false;d.extra.add(d.refl);
}
let frameN=0,reflFor=null,reflView=null;
function mirror(d,sc,cam){
  const y=0;
  vp.setFromMatrixPosition(cam.matrixWorld);if(vp.y<=y+.05)return false;
  rot.extractRotation(cam.matrixWorld);
  look.set(0,0,-1).applyMatrix4(rot).add(vp);
  vc.position.set(vp.x,2*y-vp.y,vp.z);
  vc.up.set(0,1,0).applyMatrix4(rot).reflect(NUP);
  look.y=2*y-look.y;vc.far=cam.far;vc.lookAt(look);vc.updateMatrixWorld(true);
  vc.projectionMatrix.copy(cam.projectionMatrix);
  texM.set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  plane.set(NUP,-y).applyMatrix4(vc.matrixWorldInverse);
  clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
  const e=vc.projectionMatrix.elements;
  qv.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
  clip.multiplyScalar(2/clip.dot(qv));
  e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1-.003;e[14]=clip.w;
  /* no espelho ficam de fora as miudezas e os efeitos: bem menos peças para desenhar */
  const hidden=[];
  const hide=o=>{if(o&&o.visible){o.visible=false;hidden.push(o)}};
  d.small.forEach(hide);
  /* cenário grande (o Sonho): o que está longe ou é pequeno também não entra no espelho */
  if(d.mid.length>300)d.mid.forEach(q=>{const dx=q[1]-vp.x,dz=q[2]-vp.z;if(q[3]<.3||dx*dx+dz*dz>484)hide(q[0])});
  hide(d.refl);hide(dust);d.inst.forEach(o=>hide(o.im));d.beams.forEach(b=>hide(b.cone));
  const auto=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
  renderer.setRenderTarget(reflRT);renderer.render(sc,vc);
  renderer.shadowMap.autoUpdate=auto;
  hidden.forEach(o=>o.visible=true);
  reflMat.uniforms.tm.value.copy(texM);
  return true;
}
function reflection(d,sc,cam){
  const c=cfg();
  if(!d.refl)return;
  if(!(c.refl&&on.refl)){d.refl.visible=false;return}
  if(!reflRT||reflDivNow!==c.refl){
    if(reflRT)reflRT.dispose();reflDivNow=c.refl;
    reflRT=target(Math.max(8,(W0/c.refl)|0),Math.max(8,(H0/c.refl)|0),true);reflRT.texture.encoding=renderer.outputEncoding;reflFor=null;
  }
  const view=S.view+(S.view==='cam'?S.camIdx:'');
  if(reflFor!==d||reflView!==view||frameN%c.every===0){
    if(!mirror(d,sc,cam)){d.refl.visible=false;return}
    reflFor=d;reflView=view;
  }
  const u=reflMat.uniforms,k=REFL[d.set]||REFL.office;
  u.t.value=reflRT.texture;u.k.value=k[0]*(view.startsWith('cam')?.45:1);u.wet.value=k[1];u.fogD.value=sc.fog&&sc.fog.density||.02;u.px.value.set(1/reflRT.width,1/reflRT.height);
  d.refl.visible=true;
}

/* ---------- desempenho: no Auto, baixa o nível se os quadros caírem ---------- */
let last=0,acc=0,n=0,warm=5000;
function meter(){
  const now=performance.now(),dt=now-last;last=now;
  if(mode!=='auto'||dt>250||dt<=0)return Math.min(.05,dt/1000||.016);
  if(warm>0)warm-=dt;else{
    acc+=dt;n++;
    if(acc>4000){
      const fps=n/acc*1000;acc=0;n=0;
      if(fps<34&&autoLv!=='leve'){autoLv=autoLv==='alto'?'medio':'leve';warm=3000;apply()}
    }
  }
  return Math.min(.05,dt/1000);
}

/* ---------- desenho do quadro ---------- */
let curScene=null,curData=null,curSetName='';
function data(sc){
  let d=info.get(sc);
  const set=sc===scene?'office':(Object.keys(SETS).find(k=>SETS[k].scene===sc)||'office');
  if(!d){d=scan(sc);d.set=set;decorate(d,set);floorOverlay(d);info.set(sc,d)}
  return d;
}
function apply(){
  const use=!!(cfg().pbr&&on.pbr);done.forEach((v,m)=>pbrSet(m,use));
  refreshUi();
}
function draw(sc,cam){
  const dt=meter(),t=performance.now()/1000;frameN++;
  alloc();
  const d=data(sc);
  if(curScene!==sc||curSetName!==S.set+S.mode){curScene=sc;curSetName=S.set+S.mode;curData=d;applyPbr(d);warm=Math.max(warm,2500);snap=true}
  cam.updateMatrixWorld(true);camPos_.setFromMatrixPosition(cam.matrixWorld);
  moveInst(d,t);beams(d,cam,t);dustStep(d,cam,t);
  reflection(d,sc,cam);
  const bloom=cfg().bloom&&on.bloom;
  if(!bloom&&!on.grade){renderer.setRenderTarget(null);renderer.render(sc,cam);return}
  renderer.setRenderTarget(sceneRT);renderer.render(sc,cam);
  if(bloom){
    mBright.uniforms.t.value=sceneRT.texture;mBright.uniforms.px.value.set(1/W0,1/H0);pass(mBright,b1a);
    const blur=(from,to,x,y)=>{mBlur.uniforms.t.value=from.texture;mBlur.uniforms.d.value.set(x,y);pass(mBlur,to)};
    blur(b1a,b1b,1/b1a.width,0);blur(b1b,b1a,0,1/b1a.height);
    blur(b1a,b2a,1/b2a.width,0);blur(b2a,b2b,0,1/b2a.height);
  }
  grade(dt);
  const u=mComp.uniforms;
  u.cctv.value=mood()===P.camera?1:0;u.sw.value=Math.max(0,1-(t-burstT)/.32);u.tS.value=sceneRT.texture;u.tB1.value=b1a.texture;u.tB2.value=b2b.texture;u.time.value=t%97;u.grade.value=on.grade?1:0;
  pass(mComp,null);
}
let burstT=-9;
FX.burst=()=>{burstT=performance.now()/1000};
FX.draw=(sc,cam)=>{
  if(!broken){
    try{draw(sc,cam);return}
    catch(e){broken=true;renderer.setRenderTarget(null);console.warn('gráficos desligados:',e&&e.message)}
  }
  renderer.render(sc,cam);
};

/* ---------- botão de qualidade no menu e na pausa ---------- */
const buttons=[];
function refreshUi(){
  buttons.forEach(b=>b.textContent='Gráficos: '+NOMES[mode]+(mode==='auto'?' ('+NOMES[autoLv]+')':''));
  document.querySelectorAll('[data-a="gfxq"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===mode?'true':'false'));
  document.querySelectorAll('[data-a="gfx"]').forEach(b=>b.setAttribute('aria-pressed',on[b.dataset.v]?'true':'false'));
}
FX.set=v=>{if(!NOMES[v])return;mode=v;if(v==='auto'){autoLv=LOW?'medio':'alto';warm=3000;acc=n=0}try{localStorage.setItem(KEY,v)}catch(e){}apply()};
FX.toggle=k=>{if(!(k in on))return false;on[k]=!on[k];apply();return on[k]};
FX.names=EFEITOS;FX.levels=NOMES;FX.tune={refl:reflMat,cone:coneMat,REFL};
FX.state=()=>({mode,level:level(),on:Object.assign({},on),broken,floors:curData?curData.floors.length:0,pbr:done.size,inst:curData?curData.inst.reduce((a,o)=>a+o.im.count,0):0,lights:curData?curData.lights.length:0});
['btnStart','btnResume'].forEach(id=>{
  const ref=document.getElementById(id);if(!ref)return;
  const b=document.createElement('button');b.type='button';b.className='btn alt fxbtn';
  b.addEventListener('click',()=>{const o=Object.keys(NOMES);FX.set(o[(o.indexOf(mode)+1)%o.length])});
  ref.parentNode.appendChild(b);buttons.push(b);
});
refreshUi();
})();
