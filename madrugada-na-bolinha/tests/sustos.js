// fotos dos sustos dentro do jogo. uso: node sustos.js prefixo
const {boot}=require('./r3d.js');
(async()=>{
  const p=process.argv[2]||'su';
  const{browser,page,step,ev,shot,errs}=await boot({width:390,height:760});
  await step(3);
  await ev(()=>{__g.startNight(0);__g.ADM.fzEn=true});await step(20);
  for(const w of (process.argv[3]||'agulha,xereta,mola,maestro,convidado,bolinhao,dono').split(',')){
    await ev(w=>{__g.jumpscare(w,true)},w);await step(14);await shot(p+'-'+w);await step(60);
  }
  console.log(errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e)).slice(0,4));await browser.close();
})();
