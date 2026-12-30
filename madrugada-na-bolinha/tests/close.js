// retrato de perto do Dono. uso: node close.js
const {boot}=require('./r3d.js');const fs=require('fs');
(async()=>{const{browser,page,step,ev,errs}=await boot({width:600,height:700});await step(3);
  const urls=await ev(()=>{const m=__g.ALL_MODELS.find(q=>q.kind==='dono'),T=THREE,g=m.group,R=__g.renderer;
    const sc=new T.Scene();sc.background=new T.Color(0x17141c);sc.add(new T.HemisphereLight(0xaab4e0,0x201008,.6));const d=new T.DirectionalLight(0xfff0dc,.85);d.position.set(2,3,4);sc.add(d);const r=new T.DirectionalLight(0xff3020,.5);r.position.set(-3,0,1);sc.add(r);
    const par=g.parent;sc.add(g);g.visible=true;g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);
    const cam=new T.PerspectiveCamera(30,600/700,.05,60),out=[];
    for(const[p,px,py,pz,ly]of[[{},.5,2.25,2.9,2.1],[{scare:true},0,2.05,2.7,2.05],[{},0,1.8,7.2,1.55]]){for(let i=0;i<30;i++)m.update(3+i*.05,.05,p);cam.position.set(px,py,pz);cam.lookAt(0,ly,0);R.setRenderTarget(null);R.render(sc,cam);out.push(R.domElement.toDataURL('image/jpeg',.92))}
    return out});
  urls.forEach((u,i)=>fs.writeFileSync('shots/close'+i+'.jpg',Buffer.from(u.split(',')[1],'base64')));
  console.log(errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e)).slice(0,3));await browser.close()})();
