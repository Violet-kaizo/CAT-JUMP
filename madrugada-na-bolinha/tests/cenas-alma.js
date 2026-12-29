// os personagens dentro das noites (celular em pé). uso: node cenas-alma.js prefixo
const {boot}=require('./r3d.js');
(async()=>{
  const p=process.argv[2]||'ca';
  const{browser,page,step,ev,shot,errs}=await boot({width:390,height:760});
  const go=async n=>{await ev(n=>{__g.startNight(n);__g.ADM.fzEn=true;__g.ADM.god=true},n);await step(20)};
  await go(2);
  await ev(()=>{const V=__g.mod.SVC;V.turnTo=1;Object.assign(V.M,{state:'pop',t:.6,w:1})});await step(20);await shot(p+'-mola');
  await go(3);
  await ev(()=>{const V=__g.mod.BASE;V.lampOn=true;V.G.forEach(q=>{q.on=false;q.wake=1e9});const fx=-Math.sin(V.yaw),fz=-Math.cos(V.yaw);
    Object.assign(V.M,{x:V.x+fx*4.6,z:V.z+fz*4.6,state:'patrol',wait:99,see:0,dx:-fx,dz:-fz})});
  await step(30);await ev(()=>{const t=document.querySelectorAll('.nhud .nwarn');});await step(70);await shot(p+'-maestro');
  console.log(errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e)).slice(0,4));await browser.close();
})();
