/* ===== KIT de modelos e animação (usado pelas noites 3, 4 e 6) ===== */
const KIT=(function(){
const R=mulberry(77);
const T={};
const tx=(key,w,h,draw,rx,ry)=>T[key]||(T[key]=canvasTex(w,h,draw,rx,ry));
function noiseDots(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=R()<.55?'rgba(0,0,0,'+R()*a+')':'rgba(255,255,255,'+R()*a*.5+')';g.fillRect(R()*w,R()*h,1+R()*2,1+R()*2)}}
function blotch(g,w,h,n,col){for(let i=0;i<n;i++){const x=R()*w,y=R()*h,r=6+R()*w*.13,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}}
/* pano remendado com costuras */
const patch=(key,cols)=>tx(key,256,256,(g,w,h)=>{
  g.fillStyle=cols[0];g.fillRect(0,0,w,h);
  for(let i=0;i<14;i++){const x=R()*w,y=R()*h,a=30+R()*60,b=30+R()*60;g.fillStyle=cols[1+(i%(cols.length-1))];g.fillRect(x,y,a,b);
    g.strokeStyle='rgba(20,10,5,.8)';g.lineWidth=2;g.setLineDash([6,5]);g.strokeRect(x+3,y+3,a-6,b-6);g.setLineDash([])}
  noiseDots(g,w,h,2600,.3);blotch(g,w,h,16,'rgba(25,12,6,.45)');
});
const porcelain=()=>tx('porc',256,256,(g,w,h)=>{
  g.fillStyle='#e9e2d4';g.fillRect(0,0,w,h);blotch(g,w,h,18,'rgba(120,90,60,.22)');
  g.strokeStyle='rgba(35,22,16,.85)';
  for(let c=0;c<7;c++){let x=R()*w,y=R()*h;g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);for(let i=0;i<9;i++){x+=(R()-.5)*30;y+=R()*16;g.lineTo(x,y)}g.stroke()}
  noiseDots(g,w,h,900,.16);
});
const grime=(key,base,rx)=>tx(key,256,256,(g,w,h)=>{
  g.fillStyle=base;g.fillRect(0,0,w,h);noiseDots(g,w,h,3200,.25);blotch(g,w,h,26,'rgba(10,6,4,.4)');blotch(g,w,h,8,'rgba(140,70,30,.3)');
  g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=1;for(let i=0;i<40;i++){const x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*30,y+(R()-.5)*8);g.stroke()}
},rx,rx);
const fur=(key,base)=>tx(key,256,256,(g,w,h)=>{
  g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<5200;i++){const x=R()*w,y=R()*h;g.strokeStyle=R()<.5?'rgba(0,0,0,.28)':'rgba(255,255,255,.14)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*3,y+3+R()*5);g.stroke()}
  blotch(g,w,h,14,'rgba(15,8,4,.45)');
});
const wood=(key,base,rx,ry)=>tx(key,256,256,(g,w,h)=>{
  g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=42){g.fillStyle='rgba(0,0,0,'+(R()*.22)+')';g.fillRect(x,0,42,h);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x,0,2,h)}
  for(let i=0;i<170;i++){g.strokeStyle='rgba(30,14,4,'+(.1+R()*.3)+')';const x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+3,y+14,x-3,y+28,x+1,y+46);g.stroke()}
  noiseDots(g,w,h,900,.2);
},rx,ry);
const bricks=(key,a,b,rx,ry)=>tx(key,256,256,(g,w,h)=>{
  g.fillStyle=b;g.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=-1;i<5;i++){g.fillStyle=a;g.fillRect(i*64+(j%2)*32+2,j*32+2,60,28);g.fillStyle='rgba(0,0,0,'+R()*.3+')';g.fillRect(i*64+(j%2)*32+2,j*32+2,60,28)}
  noiseDots(g,w,h,2400,.25);blotch(g,w,h,12,'rgba(0,0,0,.4)');
},rx,ry);
/* materiais */
const std=(map,o)=>new THREE.MeshStandardMaterial(Object.assign({color:0xffffff,map,bumpMap:map,bumpScale:.012,roughness:.82,metalness:.05},o||{}));
/* geometria */
const V3=(a)=>a.isVector3?a:new THREE.Vector3(a[0],a[1],a[2]);
function tube(pts,r,m,seg,rad){return M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V3)),seg||24,r,rad||7,false),m)}
function lathe(prof,m,seg){const o=M(new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),seg||28),m);o.material.side=THREE.DoubleSide;return o}
function ball(r,m,sx,sy,sz){const o=r<.03?sph(r,m,8,6):r<.07?sph(r,m,12,9):sph(r,m,24,18);o.scale.set(sx||1,sy||1,sz||1);return o}
/* osso entre dois pontos (cilindro unitário esticado) */
const UP=new THREE.Vector3(0,1,0),TA=new THREE.Vector3(),TB=new THREE.Vector3(),TC=new THREE.Vector3(),TD=new THREE.Vector3();
function bone(parent,r0,r1,m,joint,jm){
  /* segmento torneado: flanges nas pontas e "músculo" no meio, altura 1 (o span estica) */
  const mid=(r0+r1)/2;
  const prof=[[.002,-.5],[r0*.75,-.495],[r0*1.3,-.465],[r0*1.3,-.425],[r0*.8,-.395],[mid*1.12,-.2],[mid*1.22,-.05],[mid*.98,.18],[r1*.8,.395],[r1*1.3,.425],[r1*1.3,.465],[r1*.75,.495],[.002,.5]];
  const o=M(new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),14),m);parent.add(o);
  if(joint){const j=sph(joint,jm||m,14,10);parent.add(j);o.userData.j=j;
    for(const s of[-1,1]){const b=cyl(joint*.42,joint*.42,joint*.35,jm||m,10);b.rotation.z=Math.PI/2;j.add(at(b,s*joint*.92,0,0))}}
  return o;
}
function span(o,a,b){
  TA.subVectors(b,a);const l=TA.length()||.001;o.position.copy(a).addScaledVector(TA,.5);o.scale.set(1,l,1);o.quaternion.setFromUnitVectors(UP,TA.multiplyScalar(1/l));
  if(o.userData.j)o.userData.j.position.copy(a);
}
/* membro de 2 ossos com cinemática inversa: raiz -> alvo, cotovelo dobra na direção `bend` */
function limb(parent,l1,l2,r,m,jr,o){
  o=o||{};const up=bone(parent,r*1.25,r,m,jr||r*1.7,o.jm),lo=bone(parent,r*(o.k2||1),r*.7*(o.k2||1),o.m2||m,jr||r*1.5,o.jm);
  const root=new THREE.Vector3(),elbow=new THREE.Vector3(),end=new THREE.Vector3();
  return{up,lo,end,elbow,set(a,t,bend){
    root.copy(a);TC.subVectors(t,a);let d=TC.length()||.001;TC.multiplyScalar(1/d);
    d=clamp(d,Math.abs(l1-l2)+.01,l1+l2-.001);
    const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));
    TD.copy(bend).addScaledVector(TC,-bend.dot(TC)).normalize();
    elbow.copy(root).addScaledVector(TC,x).addScaledVector(TD,h);
    end.copy(root).addScaledVector(TC,d);
    span(up,root,elbow);span(lo,elbow,end);
  }};
}
/* olho aceso com brilho; blink(k) fecha */
function eye(r,col,k){
  const g=new THREE.Group(),m=emi(col,k===undefined?3:k),b=sph(r,m,12,10),s=glowSprite(col,r*7,.65);
  g.add(b);s.position.z=r*.9;g.add(s);g.userData={b,s,m};return g;
}
function teeth(parent,n,w,y,z,len,m,dir,curve){
  for(let i=0;i<n;i++){const u=n>1?i/(n-1)-.5:0,t=cone(w/n*.42,len*(.75+R()*.5),m,6);t.position.set(u*w,y,z-(curve||0)*u*u*4);t.rotation.x=dir<0?Math.PI:0;parent.add(t)}
}
/* pontos clicáveis (HTML) presos a pontos 3D */
function hots(hud,n,cls,label,onHit){
  const list=[];
  for(let i=0;i<n;i++){const b=document.createElement('button');b.type='button';b.className='hot '+cls;b.hidden=true;b.setAttribute('aria-label',label);
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();onHit(i)});hud.appendChild(b);list.push(b)}
  return list;
}
const PV=new THREE.Vector3();
function pin(btn,v){
  camera.updateMatrixWorld(true);PV.copy(v).project(camera);
  const vis=PV.z<1&&Math.abs(PV.x)<1.02&&Math.abs(PV.y)<1.02;
  btn.hidden=!vis;
  if(vis){btn.style.left=((PV.x*.5+.5)*100).toFixed(1)+'%';btn.style.top=((-PV.y*.5+.5)*100).toFixed(1)+'%'}
}
const st=document.createElement('style');
st.textContent='.hot{position:absolute;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;border:2px solid #ffe27a;background:radial-gradient(circle,rgba(255,226,122,.35),rgba(255,226,122,0) 70%);pointer-events:auto;cursor:pointer;animation:hotp .7s infinite alternate;z-index:3}'
+'.hot[hidden]{display:none}.hot.red{border-color:#ff5a4a;background:radial-gradient(circle,rgba(255,80,60,.4),rgba(255,80,60,0) 70%)}@keyframes hotp{to{transform:scale(1.14)}}'
+'.nhud{display:flex;flex-direction:column;justify-content:space-between}.nhud[hidden]{display:none}'
+'.nhud .ntop{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:46px;pointer-events:none}'
+'.nhud .chip{padding:6px 12px;border-radius:999px;background:rgba(8,6,14,.72);border:1px solid rgba(255,255,255,.2);font-size:.82rem}'
+'.nhud .chip b{color:#ffe27a}.nhud .chip .mbar{display:inline-block;width:70px;height:8px;margin-left:6px;border-radius:5px;background:#222;overflow:hidden;vertical-align:middle}.nhud .chip .mbar i{display:block;height:100%;background:#ffd23f}'
+'.nhud .nwarn{align-self:center;max-width:86vw;text-align:center;font-weight:700;color:#ffd0c4;text-shadow:0 1px 6px #000,0 0 2px #000;min-height:1.4em;pointer-events:none;padding:0 10px}'
+'.nhud .nbar{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:max(10px,env(safe-area-inset-bottom,0px));padding:0 8px;pointer-events:none}.nhud .nbar .btn{min-height:50px;min-width:96px;pointer-events:auto;touch-action:none}.nhud .nbar .btn[hidden]{display:none}.nhud .nbar .btn.held{background:#ffd23f;color:#1a1008}'
+'@media (max-width:520px) and (orientation:portrait){.stage .nhud .ntop{margin-top:112px}}'
+'@media (orientation:portrait){.stage .nhud .nbar{margin-bottom:calc(58px + env(safe-area-inset-bottom,0px))}}';
document.head.appendChild(st);
/* botão de segurar */
function hold(btn,fn){
  const on=e=>{e.preventDefault();e.stopPropagation();try{btn.setPointerCapture(e.pointerId)}catch(_){}btn.classList.add('held');fn(true)},off=()=>{btn.classList.remove('held');fn(false)};
  btn.addEventListener('pointerdown',on);btn.addEventListener('pointerup',off);btn.addEventListener('pointercancel',off);btn.addEventListener('lostpointercapture',off);
}
return{tx,patch,porcelain,grime,fur,wood,bricks,std,tube,lathe,ball,bone,span,limb,eye,teeth,hots,pin,hold,noiseDots,blotch,R,V:(x,y,z)=>new THREE.Vector3(x,y,z)};
})();
