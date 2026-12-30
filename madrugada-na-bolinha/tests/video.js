// grava os sustos em vídeo. uso: node video.js [nomes]
const {boot}=require('./r3d.js');const fs=require('fs');
(async()=>{
  const{browser,page,step,ev,errs}=await boot({width:360,height:640});
  await step(3);await ev(()=>{__g.startNight(0);__g.ADM.fzEn=true});await step(20);
  if(!process.argv[3])fs.rmSync('frames',{recursive:true,force:true});fs.mkdirSync('frames',{recursive:true});let n=+(process.argv[3]||0);
  for(const w of(process.argv[2]||'jorjao,queijo,agulha,xereta,mola,maestro,convidado,bolinhao,dono').split(',')){
    await ev(w=>{__g.jumpscare(w,true);const t=document.getElementById('toast');if(t)t.classList.remove('on')},w);
    const dur=await ev(w=>__g.JUMP_DEF[w].dur,w);
    for(let t=0;t<dur-.05;t+=1/12){await step(2,1/24);await page.screenshot({path:`frames/${String(n++).padStart(4,'0')}-${w}.jpg`,type:'jpeg',quality:80})}
    await step(30);
  }
  console.log(n,errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e)).slice(0,4));await browser.close();
})();
