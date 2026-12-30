// filma a chegada do Dono na noite 6 e o susto. uso: node terror.js
const {boot}=require('./r3d.js');const fs=require('fs');
(async()=>{const{browser,page,step,ev,errs}=await boot({width:360,height:640});
  await step(3);await ev(()=>{__g.startNight(5);__g.ADM.fzEn=true});await step(30);
  fs.rmSync('terror',{recursive:true,force:true});fs.mkdirSync('terror');let n=0;
  const snap=async()=>{await page.screenshot({path:`terror/${String(n++).padStart(4,'0')}.jpg`,type:'jpeg',quality:80})};
  for(let i=0;i<12;i++){await step(2,1/24);await snap()}
  await ev(()=>{__g.ADM.fzEn=false;__g.SETS.final.adm.call('candles')});
  for(let i=0;i<48;i++){await step(2,1/24);await snap()}
  const info=await ev(()=>({night:__g.S.set,on:window.__terror.isOn()}));
  await ev(()=>{__g.jumpscare('dono',true)});
  for(let i=0;i<50;i++){await step(2,1/24);await snap()}
  console.log(n,info,errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e)).slice(0,4));await browser.close()})();
