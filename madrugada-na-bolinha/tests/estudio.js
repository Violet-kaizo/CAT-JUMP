// retratos dos personagens num estúdio neutro. uso: node estudio.js prefixo [nomes] [poseJSON]
const {boot}=require('./r3d.js');
(async()=>{
  const p=process.argv[2]||'e',names=(process.argv[3]||'agulha,xereta,mola,maestro,convidado0,convidado1,convidado2,bolinhao,dono').split(',');
  const poses=JSON.parse(process.argv[4]||'[{}]');
  const{browser,page,step,ev,errs}=await boot({width:390,height:520});
  await ev(()=>{const s=document.createElement('style');s.textContent='#stage>*:not(canvas),body>*:not(#stage):not(canvas){visibility:hidden!important}';document.head.appendChild(s)});
  await step(3);
  for(const n of names)for(let k=0;k<poses.length;k++){
    const info=await ev(([n,pose])=>{const M=__g.mod,T=THREE;
      const m={agulha:()=>M.AGULHA,xereta:()=>M.XERETA,mola:()=>M.MOLA,maestro:()=>M.DREAM.MAESTRO,convidado0:()=>M.DREAM.GUEST[0],convidado1:()=>M.DREAM.GUEST[1],convidado2:()=>M.DREAM.GUEST[2],bolinhao:()=>__g.BOLINHAO,dono:()=>M.DONO}[n]();
      const g=m.group,old=g.parent,keep={v:g.visible,p:g.position.clone(),r:g.rotation.clone(),s:g.scale.clone()};
      const sc=new T.Scene();sc.background=new T.Color(0x2a2632);sc.add(new T.HemisphereLight(0xcfd6ff,0x302018,.75));const d=new T.DirectionalLight(0xfff0dc,.85);d.position.set(2,3,4);sc.add(d);const d2=new T.DirectionalLight(0x8090ff,.4);d2.position.set(-3,2,-2);sc.add(d2);
      sc.add(g);g.visible=true;g.position.set(0,0,0);g.rotation.set(0,pose.ry||0,0);g.scale.setScalar(1);
      for(let i=0;i<(pose.n||40);i++)m.update&&m.update((pose.t||1)+i*.05,.05,pose);
      g.updateMatrixWorld(true);
      const bb=new T.Box3();g.traverse(o=>{if(o.isMesh&&o.visible){let q=o,v=true;while(q&&q!==g){if(!q.visible)v=false;q=q.parent}if(v){const b=new T.Box3().setFromObject(o);if(b.max.y-b.min.y<6&&b.max.x-b.min.x<6)bb.union(b)}}});
      const c=bb.getCenter(new T.Vector3()),sz=bb.getSize(new T.Vector3()),cam=new T.PerspectiveCamera(32,390/520,.05,60);
      const dist=Math.max(sz.y,sz.x*520/390)/2/Math.tan(16*Math.PI/180)*1.12+sz.z/2;cam.position.set(c.x,c.y+sz.y*.06,c.z+dist);cam.lookAt(c);
      const R=__g.renderer;R.setRenderTarget(null);R.render(sc,cam);const url=R.domElement.toDataURL('image/png');
      if(old)old.add(g);else sc.remove(g);g.visible=keep.v;g.position.copy(keep.p);g.rotation.copy(keep.r);g.scale.copy(keep.s);
      let mesh=0;g.traverse(o=>{if(o.isMesh)mesh++});return{url,mesh,h:+sz.y.toFixed(2),w:+sz.x.toFixed(2)}},[n,poses[k]]);
    require('fs').writeFileSync(`shots/${p}-${n}${poses.length>1?'-'+k:''}.png`,Buffer.from(info.url.split(',')[1],'base64'));
    console.log(n,k,'malhas',info.mesh,'alt',info.h,'larg',info.w);
  }
  console.log(errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e)).slice(0,4));await browser.close();
})();
