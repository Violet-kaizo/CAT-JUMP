// rosto de perto: node head.js prefixo NOMES...
const {boot}=require('./r3d');const fs=require('fs');
(async()=>{const h=await boot({width:844,height:390});await h.step(3);const[pre,...names]=process.argv.slice(2);
for(const n of names){const r=await h.ev(n=>{const T=window.THREE,g=__g,m=g[n];
const sc=new T.Scene();sc.background=new T.Color(0x1b1824);sc.add(new T.HemisphereLight(0x8a86b0,0x241c18,.65));
const k=new T.DirectionalLight(0xffe2c0,.85);k.position.set(-3,4,5);sc.add(k);const rim=new T.DirectionalLight(0x6f8cff,.8);rim.position.set(4,3,-4);sc.add(rim);
const par=m.group.parent,vis=m.group.visible,pos=m.group.position.clone(),rot=m.group.rotation.clone();
sc.add(m.group);m.group.visible=true;m.group.position.set(0,0,0);m.group.rotation.set(0,0,0);for(let i=0;i<20;i++)m.update(3+i*.05,.05,{});
sc.updateMatrixWorld(true);const c=new T.Vector3(),d=n==='JORJAO'?2.6:n==='QUEIJO'?1.6:1.9;
if(n==='TEIA')c.set(0,0,0);else{m.head.getWorldPosition(c);if(n==='JORJAO'){c.z+=.35;c.y+=.12}else{c.z+=.15;c.y+=.03}}
const cv=g.renderer.domElement,W=520,H=440,cam=new T.PerspectiveCamera(34,W/H,.05,60);g.renderer.setSize(W,H,false);const out=[];
for(const[a,e]of[[0,.02],[.75,.12],[1.57,.05]]){cam.position.set(c.x+Math.sin(a)*d,c.y+e*d,c.z+Math.cos(a)*d);cam.lookAt(c);g.renderer.render(sc,cam);out.push(cv.toDataURL())}
if(par)par.add(m.group);m.group.visible=vis;m.group.position.copy(pos);m.group.rotation.copy(rot);return out},n);
r.forEach((u,i)=>fs.writeFileSync(`shots/${pre}-${n}-h${i}.png`,Buffer.from(u.split(',')[1],'base64')))}
console.log(h.errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e)).slice(0,5));await h.browser.close()})();
