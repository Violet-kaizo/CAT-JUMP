// filma as manias de Jorjão, Queijinho e Teia num estúdio. uso: node vivo.js
const {boot}=require('./r3d.js');const fs=require('fs');
(async()=>{
  const{browser,page,step,ev,errs}=await boot({width:360,height:480});
  await step(3);fs.rmSync('vivo',{recursive:true,force:true});fs.mkdirSync('vivo');let n=0;
  for(const [name,t0] of [['JORJAO',5.6],['QUEIJO',3.2],['TEIA',2.2]]){
    const urls=await ev(([name,t0])=>{const m=eval('__g.mod.'+name+'||__g.'+name),T=THREE,g=m.group,R=__g.renderer;
      const sc=new T.Scene();sc.background=new T.Color(0x2a2632);sc.add(new T.HemisphereLight(0xcfd6ff,0x302018,.8));const d=new T.DirectionalLight(0xfff0dc,.9);d.position.set(2,3,4);sc.add(d);
      sc.add(g);g.visible=true;g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);
      for(let i=0;i<40;i++)m.update(t0-2+i*.05,.05,{});g.updateMatrixWorld(true);
      const bb=new T.Box3().setFromObject(g),c=bb.getCenter(new T.Vector3()),sz=bb.getSize(new T.Vector3()),cam=new T.PerspectiveCamera(32,360/480,.05,60);
      const dist=Math.max(sz.y,sz.x*480/360)/2/Math.tan(16*Math.PI/180)*1.05+sz.z/2;cam.position.set(c.x+dist*.25,c.y+sz.y*.08,c.z+dist);cam.lookAt(c);
      const out=[];for(let f=0;f<72;f++){const t=t0+f/12;m.update(t,1/24,{});m.update(t+1/24,1/24,{});R.setRenderTarget(null);R.render(sc,cam);out.push(R.domElement.toDataURL('image/jpeg',.85))}return out},[name,t0]);
    for(const u of urls)fs.writeFileSync(`vivo/${String(n++).padStart(4,'0')}-${name}.jpg`,Buffer.from(u.split(',')[1],'base64'));
  }
  console.log(n,errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e)).slice(0,4));await browser.close();
})();
