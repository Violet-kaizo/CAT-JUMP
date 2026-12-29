// animações por muito tempo com poses variadas: nada de NaN; escala volta depois do susto
const {boot}=require('./r3d.js');
(async()=>{
  const{browser,page,step,ev,errs}=await boot({width:390,height:700});
  await step(3);
  const bad=await ev(()=>{const M=__g.mod,list=[M.AGULHA,M.XERETA,M.MOLA,M.DREAM.MAESTRO,...M.DREAM.GUEST,__g.BOLINHAO,M.DONO];const out=[];
    const poses=[{},{reach:1,jaw:1,jerk:1},{scare:1,maw:1,roar:1,lock:1},{listen:1},{open:.3,ext:.1,crank:4,shake:1},{open:1,ext:.8,jaw:1},{walk:1,phase:2,chase:1},{near:1,seen:false},{near:0,seen:true},{calm:1,sit:1},{knock:1,jaw:.4,lean:.15,reach:.4},{stagger:1,flinch:1},{walk:.9},{}];
    list.forEach((m,n)=>{let t=0;for(const p of poses)for(let i=0;i<260;i++){t+=.05;m.update(t,i%50?.05:0,p)}
      m.update(t+.05,.05,{});m.group.updateMatrixWorld(true);m.group.traverse(o=>{const e=o.matrixWorld.elements;for(const v of e)if(!isFinite(v)){out.push(n+' '+(o.type));return}})});
    return out.slice(0,8)});
  console.log(bad.length?'FALHOU '+bad.join(', '):'PASS sem valores inválidos nas animações');
  await ev(()=>{__g.startNight(0);__g.ADM.fzEn=true});await step(20);
  for(const[w,s]of[['bolinhao',.78],['dono',1],['jorjao',1],['queijo',1]]){
    await ev(w=>{__g.jumpscare(w,true)},w);await step(70);
    const v=await ev(w=>__g.JUMP_DEF[w].m().group.scale.x,w);
    console.log(Math.abs(v-s)<.001?'PASS':'FALHOU','escala de',w,'depois do susto:',v);
  }
  const e=errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e));console.log(e.length?'FALHOU '+e.slice(0,4):'PASS sem erros de página');await browser.close();
})();
