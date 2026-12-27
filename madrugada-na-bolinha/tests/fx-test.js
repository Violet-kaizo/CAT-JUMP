// gráficos: os 6 efeitos, níveis de qualidade, botão e aba do ADM, render real em todas as noites
const {boot}=require('./r3d');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+m)};
(async()=>{for(const vp of[{width:844,height:390},{width:390,height:844}]){const h=await boot(vp);const{ev,step,page}=h;await step(3);
const st=()=>ev(()=>__g.FX.state());
ok((await st()).mode==='auto'&&(await st()).level==='medio','celular começa em Auto/Médio');
for(let i=0;i<6;i++){await ev(i=>__g.admStart(i,false),i);await step(5);const s=await st();
ok(!s.broken&&s.floors>0&&s.inst>0&&s.pbr>0,'noite '+(i+1)+' desenha com efeitos '+JSON.stringify([s.floors,s.inst,s.lights]))}
// imagem não fica preta
const lum=()=>ev(()=>{__step(1,.016);const c=document.querySelector('canvas'),a=document.createElement('canvas');a.width=64;a.height=32;const g=a.getContext('2d');g.drawImage(c,0,0,64,32);const d=g.getImageData(0,0,64,32).data;let s=0;for(let k=0;k<d.length;k+=4)s+=d[k]+d[k+1]+d[k+2];return s/(64*32*3)});
ok(await lum()>8,'quadro com efeitos não é preto');
for(const l of['alto','medio','leve','auto']){await ev(l=>__g.FX.set(l),l);await step(4);const s=await st();ok(!s.broken&&s.mode===l&&await lum()>8,'qualidade '+l)}
ok((await ev(()=>{__g.FX.set('leve');return __g.FX.state().level}))==='leve','nível leve aplicado');
for(const k of['bloom','grade','refl','vol','pbr','inst']){const a=await ev(k=>__g.FX.toggle(k),k);await step(3);const b=await ev(k=>__g.FX.toggle(k),k);await step(3);ok(a===false&&b===true,'liga/desliga '+k)}
await ev(()=>{__g.FX.set('auto');__g.admStart(0,false)});await step(4);await ev(()=>__g.ADMUI.open('gfx'));await step(2);
await page.tap('#adm [data-a="gfxq"][data-v="alto"]');await step(2);ok((await st()).mode==='alto','ADM: escolher Alto');
await page.tap('#adm [data-a="gfx"][data-v="refl"]');await step(2);ok((await st()).on.refl===false,'ADM: desligar reflexos');
await page.tap('#adm [data-a="gfx"][data-v="refl"]');await step(2);
await ev(()=>{__g.ADMUI.close();__g.FX.set('auto');__g.showTitle()});await step(3);
await page.tap('#btnStart ~ .fxbtn');await step(2);ok((await st()).mode==='alto','botão Gráficos no menu troca a qualidade');
const e=h.errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e));ok(!e.length,'sem erros de página/shader '+e.slice(0,2));await h.browser.close()}
console.log('passou',pass,'falhou',fail)})();
