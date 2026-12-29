// garante que os móveis novos da noite 4 não fecham caminho para chaves, luzes, armários e saída
const {boot}=require('./r3d.js');
(async()=>{
  const{browser,page,step,ev,errs}=await boot({width:844,height:390});
  await ev(()=>{__g.startNight(3);__g.ADM.fzEn=true});await step(20);
  const r=await ev(()=>{const bl=__g.mod.DREAM.blocked,c=__g.mod.baseCS,d=.2,seen=new Set(),q=[[Math.round(20.5*c/d),Math.round(24.5*c/d)]],pts=[];
    while(q.length){const[i,j]=q.pop(),k=i+','+j;if(seen.has(k))continue;seen.add(k);if(bl(i*d,j*d))continue;pts.push([i*d,j*d]);q.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}
    const near=(x,z,m)=>pts.some(p=>Math.hypot(p[0]-x,p[1]-z)<m),cell=(x,y)=>[(x+.5)*c,(y+.5)*c],bad=[];
    const spots={chave:[[36,18],[3,16],[36,4],[3,3],[4,25]],luz:[[35,15],[5,14],[7,22],[32,22],[6,4],[34,5]],porta:[[19,4],[20,4]]};
    for(const k in spots)for(const s of spots[k]){const[x,z]=cell(...s);if(!near(x,z,k==='porta'?2.6:1.5))bad.push(k+' '+s)}
    __g.mod.DREAM.LOCK.forEach((l,i)=>{if(!near(l.ox,l.z,1.0))bad.push('armário '+i)});
    return{pontos:pts.length,bad}});
  console.log(JSON.stringify(r),errs.filter(e=>!/GL Driver|ERR_FAILED/.test(e)).slice(0,4));
  console.log(r.bad.length?'FALHOU':'TUDO CERTO');await browser.close();
})();
