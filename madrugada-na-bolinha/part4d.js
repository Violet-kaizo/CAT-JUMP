/* ---------- utilidades de animação: amortecimento, olhos independentes, membros telescópicos ---------- */
const dmp=(c,t,r,dt)=>c+(t-c)*(1-Math.exp(-r*dt));
const dv=(x,d)=>x===undefined?d:x;
/* efeito de aparição/sumiço: deformação rápida, piscadas e escala instável */
function glitchApply(g,k,t){
  if(k>0){
    const j=Math.sin(t*93)*k;
    g.scale.set(1+j*.18,1+Math.sin(t*71+1)*k*.12,1+Math.sin(t*57+2)*k*.18);
    g.rotation.z=Math.sin(t*83)*.05*k;
    g.userData._gl=1;
    g.visible=g.userData.vis!==false&&(k<.5||Math.random()>k*.55);
  }else if(g.userData._gl){g.scale.set(1,1,1);g.rotation.z=0;g.userData._gl=0}
}
const A=(p,o,x,y,z)=>{p.add(at(o,x||0,y||0,z||0));return o};
/* olhos que se mexem sozinhos: sacadas rápidas, convergem no jogador, reviram no susto */
function makeGaze(){
  const e=[0,1].map(()=>({x:0,y:0,tx:0,ty:0,t:Math.random()*1.5,r:12+Math.random()*8}));
  return{e,step(t,dt,lock,fl){
    e.forEach((s,i)=>{
      s.t-=dt;
      if(s.t<=0){s.t=.2+Math.random()*1.6;s.tx=(Math.random()-.5)*.8;s.ty=(Math.random()-.5)*.4}
      let tx=lerp(s.tx,i?-.07:.07,lock),ty=lerp(s.ty,0,lock);
      if(fl>0){tx+=Math.sin(t*41+i*2)*.5*fl;ty=lerp(ty,-.7,fl)}
      s.x=dmp(s.x,tx,s.r+lock*10,dt);s.y=dmp(s.y,ty,s.r+lock*10,dt);
    });
    return e;
  }};
}
function tele(parent,len,r,n,m,mJ){
  const segs=[],rings=[];
  for(let i=0;i<n;i++){
    const s=cyl(r*(1-.13*i),r*(1-.13*i),len,i%2?mJ:m,10);parent.add(s);segs.push(s);
    if(i)rings.push(ring(parent,r*(1-.13*i)+.005,.011,MAT.steel,0,0,0,'y'));
  }
  const tip=pivot(0,-len,0);parent.add(tip);
  return{segs,tip,set(e){
    const st=len*(.12+.78*e);
    segs.forEach((s,i)=>{s.position.y=-st*i-len/2});
    rings.forEach((rg,i)=>{rg.position.y=-st*(i+1)-len*.02});
    tip.position.y=-st*(n-1)-len;
  }};
}
TEX.patch=canvasTex(256,256,(g,w,h)=>{
  const r=mulberry(81);
  g.fillStyle='#5aa8b8';g.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){
    const x=r()*w,y=r()*h,pw=28+r()*50,ph=28+r()*50;
    g.fillStyle='hsl('+(165+r()*45)+','+(28+r()*25)+'%,'+(36+r()*24)+'%)';g.fillRect(x,y,pw,ph);
    g.strokeStyle='rgba(15,15,25,.8)';g.lineWidth=2;g.setLineDash([5,4]);g.strokeRect(x+3,y+3,pw-6,ph-6);
  }
  g.setLineDash([]);
  for(let i=0;i<1100;i++){const x=r()*w,y=r()*h;g.strokeStyle='rgba('+(r()<.5?'230,240,245':'20,40,50')+','+(.1+r()*.18)+')';g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*7-3,y+r()*7-3);g.stroke()}
  for(let i=0;i<9;i++){g.fillStyle='rgba(40,25,10,'+(.12+r()*.2)+')';g.beginPath();g.ellipse(r()*w,r()*h,8+r()*24,6+r()*16,r()*3,0,TAU);g.fill()}
  speckle(g,w,h,400,.25);
},2,2);
TEX.foxfur=canvasTex(256,256,(g,w,h)=>{
  const r=mulberry(91);
  g.fillStyle='#b8501f';g.fillRect(0,0,w,h);
  for(let i=0;i<14;i++){
    const x=r()*w,y=r()*h,pw=26+r()*46,ph=26+r()*46;
    g.fillStyle=r()<.35?'#2d2321':'hsl('+(14+r()*14)+','+(60+r()*20)+'%,'+(34+r()*16)+'%)';g.fillRect(x,y,pw,ph);
    g.strokeStyle='rgba(235,225,200,.8)';g.lineWidth=2;g.setLineDash([6,4]);g.strokeRect(x+2,y+2,pw-4,ph-4);
  }
  g.setLineDash([]);
  for(let i=0;i<1400;i++){const x=r()*w,y=r()*h,a=1.3+r()*.4,l=4+r()*6;g.strokeStyle='hsla(25,'+(30+r()*30)+'%,'+(30+r()*40)+'%,.35)';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  for(let i=0;i<8;i++){g.fillStyle='rgba(20,10,5,'+(.14+r()*.2)+')';g.beginPath();g.ellipse(r()*w,r()*h,8+r()*22,6+r()*14,r()*3,0,TAU);g.fill()}
  speckle(g,w,h,400,.25);
},2,2);
TEX.tape=canvasTex(256,32,(g,w,h)=>{
  g.fillStyle='#e8d98a';g.fillRect(0,0,w,h);g.fillStyle='#222';g.font='11px monospace';
  for(let x=0;x<w;x+=16){g.fillRect(x,0,1,h*.5);g.fillText(String(x/16),x+2,h-5)}
  for(let x=0;x<w;x+=4)g.fillRect(x,0,1,h*.25);
},4,1);

/* ---------- Elástico: coelho de remendos com membros telescópicos ---------- */
function buildElastico(){
  const g=new THREE.Group();
  const patch=mat(0xffffff,{map:TEX.patch,roughness:.9}),patchD=mat(0xaec9d0,{map:TEX.patch,roughness:.9});
  const cream=mat(0xe8dfc8,{roughness:.9}),steel=MAT.steel,joint=MAT.joint,pink=mat(0xf0a0b4,{roughness:.6});
  const redS=mat(0xc23a3a,{roughness:.7}),blk=MAT.black,tooth=MAT.tooth;
  const eyeM=emi(0xfff3a8,1.8),irisM=mat(0xd02020,{roughness:.4}),ledM=emi(0xff3030,1.8);
  const lidM=mat(0xaec9d0,{map:TEX.patch,roughness:.9,side:THREE.DoubleSide});
  const gaze=makeGaze(),st={c:.9,e:0,ne:0,le:0,lean:0,hx:0,hy:0,jaw:0,sp:0};
  const body=pivot(0,1.2,0);g.add(body);
  A(body,sph(.2,patchD,12,10),0,0,0);
  /* cintura de mola */
  const springs=[];
  for(let i=0;i<10;i++){springs.push(ring(body,.13,.024,steel,0,.1+i*.03,0,'y'))}
  const chest=pivot(0,.2,0);body.add(chest);
  const tor=cyl(.17,.2,.5,patch,14);A(chest,tor,0,.25,0);
  A(chest,box(.015,.44,.02,redS),.0,.26,.2);
  A(chest,box(.2,.16,.05,MAT.black),.07,.34,.17);
  for(let k=0;k<3;k++)A(chest,NS(box(.15,.014,.02,steel)),.07,.29+k*.05,.2);
  A(chest,NS(sph(.014,ledM,6,5)),.13,.4,.2);
  for(const s of [-1,1]){const sp=box(.05,.5,.02,redS);sp.rotation.z=s*.12;A(chest,sp,s*.1,.28,.2)}
  /* pescoço telescópico e cabeça */
  const neck=pivot(0,.5,0);chest.add(neck);
  const nk=cyl(.07,.08,.3,joint,10);A(neck,nk,0,.15,0);
  const neckRings=[0,1,2].map(i=>ring(neck,.075,.012,steel,0,.05+i*.08,0,'y'));
  const head=pivot(0,.3,0);neck.add(head);
  const sk=sph(.24,patch,16,12);sk.scale.set(.9,1,1.12);A(head,sk,0,.16,0);
  const sn=sph(.13,patch,12,8);sn.scale.set(.9,.8,1.5);A(head,sn,0,.1,.27);
  A(head,sph(.035,pink,8,6),0,.14,.44);
  A(head,NS(box(.2,.012,.012,steel)),0,.0,.38);
  const jaw=pivot(0,.02,.2);head.add(jaw);
  A(jaw,box(.18,.05,.26,patchD),0,-.03,.12);
  A(head,box(.045,.08,.012,tooth),.02,.03,.4);A(head,box(.045,.08,.012,tooth),-.02,.03,.4);
  for(let k=0;k<5;k++)A(jaw,NS(cone(.008,.03,tooth,4)),-.06+k*.03,.0,.2);
  const eyes=[],lids=[];
  for(const s of [-1,1]){
    A(head,NS(sph(.095,MAT.black,10,8)),s*.12,.22,.17);
    const ep=pivot(s*.12,.22,.2);head.add(ep);
    A(ep,sph(.075,eyeM,12,10),0,0,0);
    const ir=NS(sph(.036,irisM,8,6));ir.scale.set(1,1,.4);A(ep,ir,0,0,.07);
    A(ep,NS(sph(.014,blk,6,5)),0,0,.088);
    eyes.push(ep);
    const lp=pivot(s*.12,.22,.2);head.add(lp);
    lp.add(NS(M(new THREE.SphereGeometry(.082,12,8,0,TAU,0,Math.PI/2),lidM,false)));lp.rotation.z=-s*.3;lids.push(lp);
    const gs=glowSprite(0xfff3a8,.4,.55);gs.position.set(s*.12,.22,.27);head.add(gs);
    for(let k=0;k<3;k++){const w=cyl(.004,.003,.34,steel,4);w.rotation.z=Math.PI/2+s*(k-1)*.2;w.position.set(s*.22,.08+k*.03,.36);head.add(NS(w))}
  }
  /* orelhas: correntes de segmentos que balançam */
  const ears=[];
  for(const s of [-1,1]){
    const root=pivot(s*.12,.36,-.02);head.add(root);
    let par=root;const chain=[];
    for(let i=0;i<4;i++){
      const sg=pivot(0,i?.28:0,0);par.add(sg);
      A(sg,cyl(.055-i*.006,.05-i*.006,.28,i%2?patchD:patch,10),0,.14,0);
      A(sg,NS(sph(.05-i*.006,joint,6,5)),0,0,0);
      if(i<3)A(sg,NS(box(.07,.24,.01,pink)),0,.14,.045);
      chain.push(sg);par=sg;
    }
    ring(par,.07,.01,steel,0,.28,0,'z');
    ears.push({root,chain,s});
  }
  /* braços e pernas telescópicos */
  const arms=[],legs=[];
  for(const s of [-1,1]){
    const sh=pivot(s*.27,.42,0);chest.add(sh);
    A(sh,sph(.09,joint,10,8),0,0,0);bolt(sh,s*.08,.03,0,.014,'x');
    const up=tele(sh,.4,.065,3,patch,patchD);
    const el=pivot(0,0,0);sh.add(el);
    A(el,sph(.07,joint,10,8),0,0,0);
    const fo=tele(el,.38,.055,3,patchD,patch);
    const hand=pivot(0,0,0);el.add(hand);
    A(hand,box(.1,.1,.06,patch),0,-.05,0);
    const fing=[];
    for(let i=0;i<3;i++){
      const f1=pivot((i-1)*.035,-.1,0);hand.add(f1);
      A(f1,cyl(.012,.01,.12,patchD,6),0,-.06,0);
      const f2=pivot(0,-.12,0);f1.add(f2);
      A(f2,cyl(.01,.007,.1,patchD,6),0,-.05,0);
      const cl=cone(.01,.07,steel,5);cl.rotation.x=Math.PI;A(f2,cl,0,-.13,0);
      fing.push({f1,f2});
    }
    arms.push({sh,up,el,fo,hand,fing,s});
    const hp=pivot(s*.11,-.03,0);body.add(hp);
    A(hp,sph(.08,joint,10,8),0,0,0);
    const th=tele(hp,.45,.085,3,patch,patchD);
    const kn=pivot(0,0,0);hp.add(kn);
    A(kn,sph(.07,joint,10,8),0,0,0);
    const sn2=tele(kn,.45,.07,3,patchD,patch);
    const ft=pivot(0,0,0);kn.add(ft);
    A(ft,box(.12,.06,.3),0,-.03,.1).material=patchD;
    for(let k=-1;k<=1;k++){const t=cone(.014,.06,steel,5);t.rotation.x=Math.PI/2;A(ft,t,k*.035,-.03,.28)}
    legs.push({hp,th,kn,sn:sn2,ft,s});
  }
  /* rabo de bolinha */
  A(body,sph(.08,cream,8,6),0,-.02,-.2);
  finishModel(g);
  g.userData={arms,legs,head,eyes,ears};
  return{
    group:g,head,eyeM,
    update(t,dt,p){
      const rate=dv(p.rate,8),sc=p.scare||0,fl=p.flinch||0;
      st.c=dmp(st.c,sc?0:dv(p.crouch,.9),rate,dt);
      st.e=dmp(st.e,sc?1:dv(p.ext,0),rate,dt);
      st.ne=dmp(st.ne,sc?1:dv(p.neck,0),rate,dt);
      st.le=dmp(st.le,dv(p.legExt,0),rate,dt);
      st.lean=dmp(st.lean,sc?.5:dv(p.lean,0),rate,dt);
      st.jaw=dmp(st.jaw,Math.max(sc?1:0,dv(p.jaw,0),fl*.7),14,dt);
      const c=st.c,L=.45*(1+2*(.12+.78*st.le));
      const a=1.25*c,b=a-2.3*c;
      body.position.y=.08+L*Math.cos(a)+L*Math.cos(b)+.02;
      body.rotation.x=st.lean+c*.22-fl*.3;
      body.rotation.z=Math.sin(t*47)*.04*fl+Math.sin(t*1.3)*.01;
      const sl=lerp(.12,.5,st.e);springs.forEach((r,i)=>{r.position.y=.1+i*sl/9});chest.position.y=.1+sl+.1;
      neck.rotation.x=-.2*st.ne;nk.scale.y=1+st.ne*3.2;nk.position.y=.15*(1+st.ne*3.2);
      head.position.y=.3*(1+st.ne*3.2);neckRings.forEach((r,i)=>{r.position.y=(.05+i*.08)*(1+st.ne*3.2)});
      const wob=Math.sin(t*2.1)*.04;
      st.hx=dmp(st.hx,dv(p.headX,0)+(sc?Math.sin(t*38)*.12:0)-fl*.5,10,dt);
      st.hy=dmp(st.hy,dv(p.headY,0)+wob+(sc?Math.sin(t*31)*.15:0)+(fl?Math.sin(t*40)*.2*fl:0),10,dt);
      head.rotation.x=st.hx;head.rotation.y=st.hy;head.rotation.z=Math.sin(t*.9)*.06+(p.tilt||0);
      jaw.rotation.x=st.jaw*.75+Math.sin(t*(sc?34:7))*.03*(st.jaw>.3?3:1);
      const ge=gaze.step(t,dt,dv(p.lock,0),fl);
      eyes.forEach((e,i)=>{e.rotation.y=ge[i].x;e.rotation.x=ge[i].y});
      const blink=Math.max(0,Math.sin(t*.8+3)-.985)*66;
      lids.forEach(l=>{l.rotation.x=-.5+Math.min(1,blink+fl*1.1)*2.1});
      ears.forEach((e,i)=>{
        const tw=Math.max(0,Math.sin(t*(2.7+i*.6)+i*2)-.9)*10;
        e.chain.forEach((sg,k)=>{
          sg.rotation.x=(k?.3:-.05)+Math.sin(t*1.6+k*.8+i)*.1*(k+1)*.4-(sc?.9:0)-fl*.7;
          sg.rotation.z=e.s*(k?.12:.2)*(1-st.e*.4)+tw*.05*(i?1:-1);
        });
      });
      for(const ar of arms){
        const rx=lerp(-.55-Math.sin(t*1.7+ar.s)*.06,-1.5,st.e),rz=ar.s*lerp(.1,.05,st.e);
        ar.sh.rotation.x=rx+(p.reach?Math.sin(t*3+ar.s)*.04:0)-fl*.4;ar.sh.rotation.z=rz;
        ar.up.set(st.e);ar.el.position.y=ar.up.tip.position.y;
        ar.el.rotation.x=lerp(-1.1,-.12,st.e)+Math.sin(t*2.3+ar.s)*.04;
        ar.fo.set(st.e);ar.hand.position.y=ar.fo.tip.position.y;
        const cu=lerp(.9,.15,st.e)+(sc?Math.sin(t*30)*.2:0);
        ar.fing.forEach((f,i)=>{f.f1.rotation.x=-cu*.7+Math.sin(t*5+i)*.05*st.e;f.f2.rotation.x=-cu});
      }
      for(const lg of legs){
        lg.th.set(st.le);lg.kn.position.y=lg.th.tip.position.y;
        lg.sn.set(st.le);lg.ft.position.y=lg.sn.tip.position.y;
        lg.hp.rotation.x=-a;lg.hp.rotation.z=lg.s*(.05+c*.25);
        lg.kn.rotation.x=a-b;lg.ft.rotation.x=-(a-b)+a*.85;
      }
      eyeM.emissiveIntensity=1.8*(.75+Math.sin(t*13)*.1)+fl*(2+Math.random()*3)+(sc?2.5:0);
      if(irisM.color.setHex)irisM.color.setHex(sc?0xff2020:0xd02020);
      ledM.emissiveIntensity=Math.sin(t*5)>0?1.8:.2;
    }
  };
}
