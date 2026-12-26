/* ===== Noite 3: A Oficina (cenário 'service') =====
   Conserte peças na bancada (cada uma adianta o relógio).
   AGULHA desce do teto: olhe para cima e corte os 3 fios.
   XERETA é cega e escuta: quando as orelhas abrirem, não toque em nada.
   MOLA, a caixinha de corda atrás de você: vire e segure a manivela. */
(function(){
const sc=new THREE.Scene();sc.background=new THREE.Color(0x07050a);sc.fog=new THREE.FogExp2(0x0a0710,.055);
sc.add(new THREE.HemisphereLight(0x6a6480,0x1a100a,.75));
const bulb=new THREE.PointLight(0xffc98a,1.1,11,1.4);bulb.position.set(.3,2.9,1.7);sc.add(bulb);
const bench=new THREE.SpotLight(0xffe4b8,1.6,7,.75,.6,1.2);bench.position.set(-1.1,2.5,1.0);bench.target.position.set(0,.8,.4);sc.add(bench,bench.target);
const backL=new THREE.PointLight(0x9a5aff,.85,6,1.5);backL.position.set(-1.2,2.3,4.3);sc.add(backL);
const upL=new THREE.PointLight(0x4a8aff,.0,5,1.5);upL.position.set(0,3.0,1.4);sc.add(upL);
const add=(o,x,y,z)=>{o.position.set(x,y,z);sc.add(o);return o};
const V3=KIT.V;

/* ---------- oficina ---------- */
const mFloor=KIT.std(KIT.wood('wfl','#4a3222',3,3),{roughness:.7});
const mBrick=KIT.std(KIT.bricks('brk','#6b3a2c','#241612',3,1.5),{roughness:.95});
const mBench=KIT.std(KIT.wood('wbn','#7a5230',2,1),{roughness:.6});
const mIron=KIT.std(KIT.grime('iron','#5a5e66',1),{metalness:.65,roughness:.45});
const mDark=mat(0x14110f,{roughness:.85}),mBrass=mat(0xb08a3c,{roughness:.35,metalness:.85}),mPorc=KIT.std(KIT.porcelain(),{roughness:.35});
add(box(7,.1,7.4,mFloor),0,-.05,1.4);
add(box(7,.1,7.4,mDark),0,3.5,1.4);
add(box(7,3.5,.2,mBrick),0,1.75,-2.3);add(box(7,3.5,.2,mBrick),0,1.75,5.1);
add(box(.2,3.5,7.4,mBrick),-3.5,1.75,1.4);add(box(.2,3.5,7.4,mBrick),3.5,1.75,1.4);
for(let i=0;i<5;i++)add(box(7,.16,.18,mBench),0,3.38,-2+i*1.7);
/* bancada */
add(box(3.3,.1,1.05,mBench),0,.78,.55);
[[-1.55,.1],[1.55,.1],[-1.55,1],[1.55,1]].forEach(p=>add(box(.09,.78,.09,mIron),p[0],.39,p[1]));
add(box(3.2,.06,.9,mDark),0,.3,.55);
/* cabeça sendo consertada */
const job=new THREE.Group();add(job,0,.83,.5);
job.add(at(KIT.ball(.17,mPorc,1,.95,1),0,.16,0));
job.add(at(cyl(.2,.22,.04,mIron,18),0,.01,0));
const jobEyes=[-1,1].map(s=>{const e=KIT.eye(.028,0x58ffb0,.3);e.position.set(s*.065,.19,.155);job.add(e);return e});
for(let i=0;i<5;i++)job.add(KIT.tube([[(i-2)*.05,.3,0],[(i-2)*.09,.38,.05],[(i-2)*.17,.05,.2+i%2*.08]],.007,mat([0xff4a3a,0xffd23f,0x3ab0ff,0x6aff6a,0xc06aff][i]),14,5));
/* ferramentas e tralha */
for(let i=0;i<7;i++){const x=-1.4+i*.2+(i>3?1.55:0),t=cyl(.012,.012,.26,mIron,6);t.rotation.set(Math.PI/2,0,(KIT.R()-.5)*.9);add(t,x,.845,.75+KIT.R()*.15);add(cyl(.026,.026,.11,mat(i%2?0xa8261c:0xd09a2a),8),x,.85,.93).rotation.x=Math.PI/2}
for(let i=0;i<14;i++){const g=cyl(.03+KIT.R()*.03,.03+KIT.R()*.03,.015,mBrass,8);add(g,(KIT.R()<.5?-1:1)*(.45+KIT.R()*.9),.84,.2+KIT.R()*.6)}
/* luminária articulada */
add(KIT.tube([[-1.5,.83,.3],[-1.55,1.7,.35],[-1.2,2.0,.7]],.025,mIron),0,0,0);
const shade=cone(.17,.2,mat(0x2e5a46,{roughness:.4,metalness:.5,side:THREE.DoubleSide}),16);shade.rotation.z=-.7;add(shade,-1.15,1.96,.72);
add(sph(.05,emi(0xffe9b0,3),8,8),-1.1,1.9,.74);
/* painel de ferramentas, cartaz e relógio */
add(box(3.4,1.3,.06,mat(0x3a2a1c)),0,1.9,-2.16);
for(let i=0;i<11;i++){const x=-1.5+i*.3,y=1.65+(i%3)*.2;const h=cyl(.02,.02,.42,mIron,6);h.rotation.z=(KIT.R()-.5)*.25;add(h,x,y,-2.1);
  if(i%3===0)add(box(.17,.09,.06,mIron),x,y+.24,-2.09);else if(i%3===1){const t=M(new THREE.TorusGeometry(.07,.018,6,14,4.6),mIron);add(t,x,y+.26,-2.09)}else add(cone(.05,.18,mIron,6),x,y+.3,-2.09)}
const poster=new THREE.MeshStandardMaterial({map:canvasTex(256,160,(c,w,h)=>{c.fillStyle='#d8c79a';c.fillRect(0,0,w,h);c.fillStyle='#7a1a14';c.fillRect(0,0,w,34);c.fillStyle='#f4e8c8';c.font='bold 22px monospace';c.textAlign='center';c.fillText('OFICINA BOLINHA',w/2,25);
  c.fillStyle='#2a1a10';c.font='bold 17px monospace';['CORTE OS FIOS DELA','CALE-SE PARA ELA','SEGURE A CORDA DELE'].forEach((l,i)=>c.fillText(l,w/2,66+i*32));KIT.noiseDots(c,w,h,900,.3)}),roughness:.9});
add(plane(1.0,.62,poster),2.3,2.05,-2.18);
const clockHand=box(.02,.2,.01,mDark);add(cyl(.27,.27,.05,mat(0xe8e0c8),24),-2.4,2.2,-2.17).rotation.x=Math.PI/2;add(clockHand,-2.4,2.2,-2.13);
/* prateleiras com cabeças de boneco */
const heads=[];
for(const s of[-1,1])for(let j=0;j<2;j++){
  add(box(.42,.05,4.2,mBench),s*3.2,1.25+j*.85,1.2);
  for(let i=0;i<6;i++){const h=new THREE.Group();h.position.set(s*3.2,1.4+j*.85,-.6+i*.72);h.rotation.y=-s*1.57+(KIT.R()-.5)*.8;h.rotation.z=(KIT.R()-.5)*.3;sc.add(h);
    h.add(KIT.ball(.13,i%3===0?mIron:mPorc,1,1.05,1));
    [-1,1].forEach(k=>h.add(at(sph(.026,mDark,6,6),k*.045,.02,.12)));if((i+j)%4===0)heads.push(h)}
}
/* cabos pendurados */
for(let i=0;i<9;i++){const x=-3+i*.75,z=-1.8+(i%3)*.5;sc.add(KIT.tube([[x,3.45,z],[x+.2,2.9-(i%2)*.3,z+.1],[x+.5,3.45,z+.2]],.012,mDark,16,5))}
/* canto de trás: caixotes, manequim e alçapão */
[[-2.6,.35,4.5,.7],[-2.4,1.0,4.55,.55],[2.7,.3,4.4,.6],[1.9,.22,4.7,.44]].forEach(p=>add(box(p[3],p[3],p[3],mBench),p[0],p[1],p[2]));
add(KIT.lathe([[.02,1.6],[.2,1.5],[.26,1.2],[.14,.95],[.24,.7],[.3,.5]],mat(0xb8a488,{roughness:.9}),18),1.7,0,4.5);add(cyl(.02,.02,.5,mIron,6),1.7,.25,4.5);
const hatch=add(box(.8,.05,.8,mIron),-1.45,.03,.1);

/* ---------- cadeira giratória e o nosso personagem ---------- */
const chair=new THREE.Group();chair.position.set(0,0,2.2);sc.add(chair);
const mHood=KIT.std(KIT.patch('hood',['#2d4a7a','#34558a','#27406a']),{roughness:.95}),mSkin=mat(0xd9a77f,{roughness:.8}),mHair=mat(0x1a1210,{roughness:.9});
chair.add(at(cyl(.035,.035,.5,mIron,8),0,.25,0));chair.add(at(box(.64,.08,.62,mDark),0,.5,0));chair.add(at(box(.6,.74,.08,mDark),0,.9,.34));
for(let i=0;i<5;i++){const a=i*Math.PI*2/5,l=box(.36,.035,.05,mIron);l.rotation.y=-a;chair.add(at(l,Math.cos(a)*.18,.07,Math.sin(a)*.18));chair.add(at(sph(.04,mDark,8,6),Math.cos(a)*.35,.04,Math.sin(a)*.35))}
const body=new THREE.Group();chair.add(body);
body.add(at(KIT.ball(.24,mHood,1,1.35,.72),0,.87,.08));
[-1,1].forEach(s=>{body.add(at(box(.17,.15,.5,mDark),s*.12,.6,-.14));body.add(at(box(.15,.46,.15,mDark),s*.12,.33,-.36));body.add(at(box(.16,.09,.27,mat(0xc8c8c8)),s*.12,.08,-.42))});
const pHead=new THREE.Group();pHead.position.set(0,1.3,.02);body.add(pHead);pHead.add(sph(.14,mSkin,14,10));pHead.add(at(KIT.ball(.155,mHair,1,.85,1),0,.045,.035));
const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.27,1.06,.02);body.add(a);a.add(at(cyl(.062,.05,.34,mHood,8),0,-.14,-.02));
  const f=cyl(.05,.042,.32,mHood,8);f.rotation.x=Math.PI/2;a.add(at(f,0,-.3,-.17));a.add(at(sph(.052,mSkin,8,8),0,-.3,-.35));return a});

/* ================= personagens ================= */
/* AGULHA: boneca costureira de porcelana */
const AGULHA=(function(){
  const g=new THREE.Group(),dress=KIT.std(KIT.patch('dress',['#4a1f3a','#6a2a34','#2a2a4a','#7a5a3a','#3a3a2a'])),wood=KIT.std(KIT.wood('wdl','#8a6238',1,1)),
    yarn=mat(0x8a1c18,{roughness:1}),black=mat(0x0a0808,{roughness:.4});
  g.add(KIT.lathe([[.02,1.46],[.15,1.4],[.19,1.18],[.12,1.02],[.22,.84],[.38,.45],[.47,.08],[.4,.02]],dress));
  for(let i=0;i<16;i++){const a=i/16*TAU;const fr=at(cone(.05,.16,dress,4),Math.cos(a)*.43,.02,Math.sin(a)*.43);fr.rotation.x=Math.PI;g.add(fr)}
  const cushion=at(KIT.ball(.07,mat(0xb0201a,{roughness:.9}),1,1,.7),0,1.2,.17);g.add(cushion);
  for(let i=0;i<7;i++){const p=new THREE.Group();p.position.set(0,1.2,.19);p.rotation.set((KIT.R()-.5)*1.6,0,(KIT.R()-.5)*2.4);p.add(at(cyl(.004,.004,.16,mIron,4),0,.09,0));p.add(at(sph(.014,mat([0xffd23f,0x3ab0ff,0xffffff][i%3]),6,6),0,.17,0));g.add(p)}
  const lace=mat(0xd8ccb8,{roughness:.85}),brass=mat(0xc89a3a,{roughness:.28,metalness:.9});
  for(let i=0;i<16;i++){const a=i/16*TAU;g.add(at(KIT.ball(.045,lace,1,.45,1),Math.cos(a)*.13,1.43,Math.sin(a)*.13))}
  for(const s of[-1,1])for(const y of[1.14,1.36]){g.add(at(KIT.ball(.085,dress,1,.95,.95),s*.16,y,0));const c=M(new THREE.TorusGeometry(.04,.015,6,16),lace);c.position.set(s*.23,y,0);c.rotation.y=Math.PI/2;g.add(c)}
  const sash=M(new THREE.TorusGeometry(.128,.022,8,28),yarn);sash.rotation.x=Math.PI/2;g.add(at(sash,0,1.02,0));
  for(let i=0;i<3;i++)g.add(at(sph(.024,brass,10,8),0,1.34-i*.085,.19-i*.012));
  for(let i=0;i<30;i++){const a=i/30*TAU;g.add(at(KIT.ball(.026,lace),Math.cos(a)*.466,.085,Math.sin(a)*.466))}
  const spool=new THREE.Group();spool.position.set(.27,.66,.28);g.add(spool);spool.add(cyl(.052,.052,.11,yarn,14));for(const y of[-.065,.065])spool.add(at(cyl(.07,.07,.02,wood,14),0,y,0));
  g.add(KIT.tube([[.12,1.02,.13],[.2,.86,.26],[.27,.73,.29]],.0045,yarn,14,4));
  g.add(at(cyl(.035,.045,.16,wood,8),0,1.51,0));g.add(at(sph(.06,wood,10,8),0,1.47,0));
  const head=new THREE.Group();head.position.set(0,1.74,0);g.add(head);
  head.add(KIT.ball(.22,mPorc,1,1.16,.96));
  /* olho de botão + olho aceso */
  const btn=cyl(.07,.07,.025,black,18);btn.rotation.x=Math.PI/2;head.add(at(btn,-.085,.04,.2));
  [[-1,-1],[1,1],[1,-1],[-1,1]].forEach(o=>head.add(at(sph(.008,mPorc,5,5),-.085+o[0]*.018,.04+o[1]*.018,.215)));
  head.add(at(KIT.ball(.062,black,1,1,.4),.085,.04,.195));const eR=KIT.eye(.022,0xff2a1a,4);eR.position.set(.085,.04,.222);head.add(eR);
  const mouth=at(KIT.ball(.075,black,1.2,.12,.3),0,-.11,.198);head.add(mouth);
  const stitches=[];for(let i=0;i<7;i++){const s=new THREE.Group();s.position.set((i-3)*.028,-.11,.222);[-.5,.5].forEach(r=>{const l=box(.006,.055,.006,black);l.rotation.z=r;s.add(l)});head.add(s);stitches.push(s)}
  [-1,1].forEach(s=>head.add(at(KIT.ball(.035,mat(0xd87a70),1,.7,.2),s*.14,-.055,.175)));
  const hair=new THREE.Group();head.add(hair);
  for(let i=0;i<34;i++){const a=Math.PI*.32+i/33*Math.PI*1.36,x=Math.sin(a),z=Math.cos(a),len=.28+KIT.R()*.28;
    hair.add(KIT.tube([[x*.08,.24,z*.08],[x*.24,.16,z*.23],[x*.26,-.04,z*.24],[x*(.25+KIT.R()*.1),.1-len,z*.26]],.011,yarn,12,5))}
  head.add(at(KIT.ball(.1,yarn),0,.27,-.03));
  [-1,1].forEach(s=>{const n=cyl(.007,.003,.34,mIron,5);n.rotation.z=s*.9;head.add(at(n,s*.07,.3,-.02))});
  /* quatro braços finos com agulhas no lugar dos dedos */
  const arms=[0,1,2,3].map(i=>{const s=i%2?1:-1,l=KIT.limb(g,.5,.55,.022,wood,.04),hand=new THREE.Group();g.add(hand);
    for(let k=0;k<4;k++){const f=cone(.012,.26,mIron,5);f.position.set((k-1.5)*.028,.13,0);f.rotation.z=(1.5-k)*.14;hand.add(f)}
    hand.add(sph(.035,mPorc,8,8));return{l,hand,s,low:i>1}});
  const A=new THREE.Vector3(),Tg=new THREE.Vector3(),Bd=new THREE.Vector3(),D=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  const m={group:g,head,update(t,dt,p){
    p=p||{};const sc_=p.scare?1:0,r=sc_?1:(p.reach||0),j=(p.jerk||0);
    arms.forEach((a,i)=>{
      const sw=Math.sin(t*(1.3+i*.4)+i*2)*.1*(1-r)+(sc_?Math.sin(t*34+i)*.05:0);
      A.set(a.s*.14,a.low?1.14:1.36,0);
      Tg.set(a.s*lerp(a.low?.5:.72,a.low?.3:.42,r)+sw,lerp(a.low?.7:1.75,a.low?1.35:1.95,r)-sw,lerp(.1,.62,r));
      if(sc_)Tg.set(a.s*(a.low?.5:.56),a.low?1.25:2.0,.5+sw);
      Bd.set(a.s,.5,-.6);a.l.set(A,Tg,Bd);
      a.hand.position.copy(a.l.end);D.subVectors(a.l.end,a.l.elbow).normalize();a.hand.quaternion.setFromUnitVectors(up,D);
    });
    const snap=Math.floor(t*.7)%3-1;
    head.rotation.z=sc_?Math.sin(t*26)*.12:snap*.28+Math.sin(t*31)*j*.4;head.rotation.x=(p.headX||0)+(sc_?-.1:0);head.rotation.y=sc_?0:Math.sin(t*.5)*.25;
    const jaw=sc_?1:(p.jaw||0);mouth.scale.set(1.2+jaw*.1,.12+jaw*.95,.3);
    stitches.forEach((s,i)=>{const open=jaw>(i*.13);s.position.y=-.11+(open?-(jaw*.055)*(1-Math.abs(i-3)/4):0);s.rotation.z=open?(i-3)*.2:0});
    hair.rotation.z=Math.sin(t*1.7)*.03+(sc_?Math.sin(t*30)*.05:0);
    eR.userData.s.material.opacity=.4+.3*Math.sin(t*5)+sc_*.3;
  }};
  m.update(0,0,{});return m;
})();
/* XERETA: toupeira cega de orelhas enormes */
const XERETA=(function(){
  const g=new THREE.Group(),skin=KIT.std(KIT.fur('mole','#5a4844'),{bumpScale:.03}),belly=KIT.std(KIT.fur('molb','#a8887a')),pink=mat(0xd98a86,{roughness:.45}),black=mat(0x0b0807),claw=mat(0xe8dcc0,{roughness:.22}),
    jeans=KIT.std(KIT.patch('jeans',['#27466a','#2f527a','#1c344f'])),yellow=mat(0xe0a81c,{roughness:.32,metalness:.35}),brass=mat(0xc89a3a,{roughness:.28,metalness:.9}),rock=KIT.std(KIT.grime('rock','#4a3a2c',1),{roughness:1});
  g.add(KIT.lathe([[.001,.04],[.3,.08],[.39,.25],[.385,.42],[.31,.62],[.25,.8],[.21,.92],[.001,1.0]],skin,32));
  g.add(at(KIT.ball(.22,belly,1,1.3,.55),0,.55,.23));
  /* macacão com alças e botões */
  g.add(KIT.lathe([[.31,.06],[.398,.25],[.394,.42],[.345,.55]],jeans,32));
  const bib=at(box(.3,.22,.035,jeans),0,.63,.34);bib.rotation.x=-.33;g.add(bib);
  const pk=at(box(.15,.09,.012,jeans),0,.6,.37);pk.rotation.x=-.33;g.add(pk);
  for(const s of[-1,1]){g.add(KIT.tube([[s*.13,.73,.33],[s*.18,.88,.22],[s*.2,.95,0],[s*.17,.8,-.25],[s*.14,.55,-.33]],.028,jeans,24,7));g.add(at(sph(.032,brass,10,8),s*.12,.71,.345))}
  g.add(KIT.tube([[-.05,.52,.39],[-.02,.66,.41],[.02,.76,.37]],.011,mIron,10,6));g.add(at(sph(.03,mIron,8,6),.025,.785,.365));
  for(let i=0;i<22;i++){const a=i/22*TAU,r=.4+KIT.R()*.16,s=.045+KIT.R()*.07,o=M(new THREE.DodecahedronGeometry(s,0),rock);o.position.set(Math.cos(a)*r,.05+KIT.R()*.05,Math.sin(a)*r*.8);o.rotation.set(KIT.R()*3,KIT.R()*3,0);g.add(o)}
  const head=new THREE.Group();head.position.set(0,1.1,.03);g.add(head);
  head.add(KIT.ball(.25,skin,1.08,.93,.96));
  const snout=KIT.lathe([[.001,.3],[.055,.29],[.08,.2],[.13,.05],[.16,0]],belly,24);snout.rotation.x=Math.PI/2;head.add(at(snout,0,-.05,.18));
  const nose=at(KIT.ball(.07,pink,1.1,.9,.7),0,-.05,.49);head.add(nose);
  const star=[];for(let i=0;i<11;i++){const a=i/11*TAU,c=cone(.016,.1,pink,6);c.position.set(Math.cos(a)*.09,-.05+Math.sin(a)*.078,.5);c.rotation.z=a-Math.PI/2;head.add(c);star.push(c)}
  for(const s of[-1,1])head.add(at(sph(.016,black,8,6),s*.025,-.045,.54));
  for(const s of[-1,1])for(let i=0;i<3;i++)head.add(KIT.tube([[s*.06,-.07+i*.025,.4],[s*.28,-.06+i*.05,.42],[s*.46,-.14+i*.09,.34]],.0035,claw,10,4));
  for(const s of[-1,1]){const x=new THREE.Group();x.position.set(s*.11,.07,.226);[-.75,.75].forEach(r=>{const l=box(.016,.09,.014,black);l.rotation.z=r;x.add(l)});head.add(x);
    const lid=M(new THREE.TorusGeometry(.055,.012,6,18,Math.PI),skin);head.add(at(lid,s*.11,.1,.215))}
  /* capacete de mineiro rachado */
  const cap=M(new THREE.SphereGeometry(.235,28,14,0,TAU,0,Math.PI*.46),yellow);cap.position.set(0,.085,-.02);cap.rotation.x=-.12;head.add(cap);
  const ab=M(new THREE.TorusGeometry(.232,.022,8,32),yellow);ab.rotation.x=Math.PI/2-.12;head.add(at(ab,0,.118,-.022));
  head.add(KIT.tube([[0,.32,-.05],[.05,.28,.09],[.02,.24,.15],[.07,.18,.2]],.0045,black,14,4));
  const lamp=new THREE.Group();lamp.position.set(0,.19,.2);lamp.rotation.x=-.2;head.add(lamp);const lc=cyl(.062,.05,.07,brass,18);lc.rotation.x=Math.PI/2;lamp.add(lc);
  const lm=emi(0xffe9a0,1.6);lamp.add(at(KIT.ball(.048,lm,1,1,.45),0,0,.035));const lg=glowSprite(0xffe08a,.34,.55);lamp.add(at(lg,0,0,.07));
  const jaw=new THREE.Group();jaw.position.set(0,-.13,.14);head.add(jaw);jaw.add(at(KIT.ball(.1,belly,1.1,.45,1.3),0,-.03,.08));
  head.add(at(KIT.ball(.075,black,1.2,.5,1),0,-.12,.24));
  [-1,1].forEach(s=>{head.add(at(box(.035,.095,.016,claw),s*.022,-.17,.335));for(let i=0;i<3;i++)jaw.add(at(cone(.013,.05,claw,6),s*(.03+i*.028),.015,.18-i*.035))});
  const ears=[-1,1].map(s=>{const e=new THREE.Group();e.position.set(s*.2,.12,-.04);head.add(e);
    e.add(KIT.tube([[0,0,0],[s*.08,.07,0],[s*.15,.15,0]],.028,mIron,10,8));
    const dish=new THREE.Group();dish.position.set(s*.19,.19,0);e.add(dish);
    const cup=KIT.lathe([[.01,0],[.14,.025],[.24,.085],[.29,.17]],skin,30);cup.rotation.x=Math.PI/2;dish.add(cup);
    const inner=KIT.lathe([[.01,.012],[.13,.035],[.22,.09]],pink,30);inner.rotation.x=Math.PI/2;dish.add(inner);
    const rim=M(new THREE.TorusGeometry(.29,.018,8,40),brass);rim.position.z=.17;dish.add(rim);
    const r2=M(new THREE.TorusGeometry(.14,.007,6,26),brass);r2.position.z=.05;dish.add(r2);dish.add(at(sph(.03,brass,10,8),0,0,.03));
    for(let i=0;i<8;i++){const a=i/8*TAU;dish.add(at(sph(.018,brass,8,6),Math.cos(a)*.29,Math.sin(a)*.29,.185))}
    dish.scale.set(.8,1.1,1);e.userData.dish=dish;return e});
  const paws=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.38,.62,.18);g.add(p);p.add(KIT.ball(.12,pink,1.2,.62,1));
    const wr=at(cyl(.07,.09,.13,skin,14),-s*.05,0,-.11);wr.rotation.set(Math.PI/2,0,s*.5);p.add(wr);
    for(let k=0;k<4;k++){const x=(k-1.5)*.066;p.add(at(KIT.ball(.038,pink,1,.85,1.3),x,0,.11));const c=cone(.025,.2,claw,8);c.rotation.x=Math.PI*.6;p.add(at(c,x,-.035,.23))}return p});
  const m={group:g,head,update(t,dt,p){
    p=p||{};const l=p.listen||0,sc_=p.scare?1:0;
    ears.forEach((e,i)=>{const s=i?1:-1;e.rotation.z=lerp(s*-.55,s*.02,Math.max(l,sc_))+Math.sin(t*9+i*2)*.03*l;e.rotation.y=Math.sin(t*2.3+i*3)*.5*l;const k=1+Math.sin(t*7)*.06*l+sc_*.1;e.userData.dish.scale.set(.8*k,1.1*k,1)});
    head.rotation.y=Math.sin(t*1.7)*.45*(l?1:.2)*(1-sc_);head.rotation.z=Math.sin(t*1.1)*.15*(1-sc_);head.rotation.x=sc_*-.15;
    nose.scale.set(1.1+Math.sin(t*14)*.08,.9+Math.sin(t*14)*.08,.7);star.forEach((c,i)=>c.scale.setScalar(1+Math.sin(t*11+i)*.25+sc_*.6));
    lg.material.opacity=Math.sin(t*23)>.9?.1:.5+l*.3;
    jaw.rotation.x=sc_*(.65+Math.sin(t*40)*.1)+(p.jaw||0)*.3;
    paws.forEach((q,i)=>{q.position.y=.62+sc_*.45+Math.sin(t*3+i*Math.PI)*.015;q.position.x=(i?1:-1)*(.38+sc_*.14)});
  }};
  m.update(0,0,{});return m;
})();
/* MOLA: palhaço-coelho na caixa de corda */
const MOLA=(function(){
  const g=new THREE.Group(),
    boxTex=KIT.tx('mbox',128,128,(c,w,h)=>{c.fillStyle='#7a1430';c.fillRect(0,0,w,h);for(let i=0;i<w;i+=32){c.fillStyle='#d9a62a';c.fillRect(i,0,12,h)}c.fillStyle='#f4e8c8';for(const[x,y]of[[34,34],[94,88]]){c.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?8:20;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()}c.strokeStyle='#2a0a10';c.lineWidth=8;c.strokeRect(0,0,w,h);KIT.noiseDots(c,w,h,900,.35)}),
    mBox=KIT.std(boxTex),face=KIT.std(KIT.porcelain(),{roughness:.45}),red=mat(0xc0141c,{roughness:.45}),purple=KIT.std(KIT.patch('jest',['#3a1a6a','#5a2a8a','#1a6a5a'])),black=mat(0x0a0608),gold=mBrass;
  g.add(at(box(.74,.04,.74,mBox),0,.02,0));
  [[0,.34],[0,-.34]].forEach(p=>g.add(at(box(.74,.6,.05,mBox),p[0],.32,p[1])));[[-.34],[.34]].forEach(p=>g.add(at(box(.05,.6,.72,mBox),p[0],.32,0)));
  const lid=new THREE.Group();lid.position.set(0,.63,-.37);g.add(lid);lid.add(at(box(.78,.06,.78,mBox),0,.02,.37));lid.add(at(sph(.05,gold,10,8),0,.08,.37));
  const crank=new THREE.Group();crank.position.set(.39,.34,0);g.add(crank);
  crank.add(at(box(.03,.24,.04,gold),.02,.1,0));const kn=cyl(.035,.035,.1,red,10);kn.rotation.z=Math.PI/2;crank.add(at(kn,.09,.21,0));
  const coil=[];for(let i=0;i<=140;i++){const u=i/140,a=u*TAU*8;coil.push([Math.cos(a)*.13,u,Math.sin(a)*.13])}
  const spring=KIT.tube(coil,.018,mIron,220,6);g.add(spring);
  const head=new THREE.Group();g.add(head);
  for(let i=0;i<14;i++){const a=i/14*TAU,c=cone(.075,.24,i%2?purple:red,4);c.position.set(Math.cos(a)*.21,-.2,Math.sin(a)*.21);c.rotation.z=Math.cos(a)*1.9;c.rotation.x=-Math.sin(a)*1.9;head.add(c)}
  head.add(KIT.ball(.24,face,1.02,1,.95));
  const swirl=new THREE.MeshBasicMaterial({map:KIT.tx('swirl',64,64,(c,w,h)=>{c.fillStyle='#120008';c.fillRect(0,0,w,h);c.strokeStyle='#ffe23a';c.lineWidth=5;c.beginPath();for(let i=0;i<150;i++){const a=i*.17,r=i*.2;c.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}c.stroke()})});
  const eyes=[-1,1].map(s=>{const e=M(new THREE.CircleGeometry(.066,22),swirl,false);head.add(at(e,s*.09,.06,.232));head.add(at(M(new THREE.TorusGeometry(.072,.012,6,22),black),s*.09,.06,.228));
    const sp=glowSprite(0xffe23a,.22,.35);sp.position.set(s*.09,.06,.26);head.add(sp);
    const br=cone(.03,.09,purple,3);br.position.set(s*.09,.175,.2);head.add(br);return e});
  head.add(at(KIT.ball(.055,red),0,-.025,.25));
  const mouth=new THREE.Group();mouth.position.set(0,-.1,.19);head.add(mouth);
  const hole=at(KIT.ball(.13,black,1.15,.4,.4),0,0,0);mouth.add(hole);
  const lipT=M(new THREE.TorusGeometry(.15,.017,6,24,Math.PI),red);lipT.rotation.z=Math.PI;lipT.position.set(0,.04,.045);lipT.scale.y=.5;mouth.add(lipT);
  const upT=new THREE.Group(),dnT=new THREE.Group();mouth.add(upT,dnT);
  KIT.teeth(upT,10,.24,.02,.055,.05,mat(0xfff6da,{roughness:.3}),-1,.04);KIT.teeth(dnT,8,.2,-.03,.055,.045,mat(0xfff6da,{roughness:.3}),1,.04);
  const ears=[-1,1].map(s=>{const e=new THREE.Group();e.position.set(s*.13,.2,0);head.add(e);
    e.add(KIT.tube([[0,0,0],[s*.1,.28,0],[s*.26,.4,0],[s*.42,.26,.02],[s*.46,.06,.04]],.05,s<0?red:purple,20,8));e.add(at(sph(.055,gold,12,10),s*.47,.01,.045));return e});
  const hands=[-1,1].map(s=>{const l=KIT.limb(g,.3,.3,.014,mIron,.022),h=at(KIT.ball(.075,mat(0xf4f0e6),1,1.15,.7),0,0,0);g.add(h);return{l,h,s}});
  const A=new THREE.Vector3(),Tg=new THREE.Vector3(),Bd=new THREE.Vector3();
  const m={group:g,head,update(t,dt,p){
    p=p||{};const sc_=p.scare?1:0,open=sc_?1:(p.open||0),ext=sc_?.95:(p.ext||0),shake=p.shake||0;
    lid.rotation.x=-open*2.2-(shake>.6?Math.abs(Math.sin(t*19))*.14*shake:0);
    crank.rotation.x=p.crank||0;
    const len=.05+ext,wob=Math.sin(t*7)*.04*ext;
    spring.position.set(0,.1,0);spring.scale.set(1,len,1);spring.rotation.z=wob;spring.visible=open>.05;
    head.visible=open>.05;head.position.set(-wob*len,.1+len+.22,0);head.rotation.z=Math.sin(t*4)*.2*(1-sc_)+sc_*Math.sin(t*33)*.1;
    const jw=sc_?1:(p.jaw||0);hole.scale.set(1.15,.4+jw*.55,.4);upT.position.y=jw*.035;dnT.position.y=-jw*.05;
    ears.forEach((e,i)=>e.rotation.z=(i?-1:1)*(Math.sin(t*8+i)*.14*ext+(sc_?.25:0)));
    eyes.forEach((e,i)=>e.rotation.z=t*(i?-3:3)*(1+sc_*4));
    hands.forEach(q=>{q.h.visible=q.l.up.visible=q.l.lo.visible=open>.6;if(q.l.up.userData.j){q.l.up.userData.j.visible=q.l.lo.userData.j.visible=open>.6}
      A.set(q.s*.12,head.position.y-.2,0);Tg.set(q.s*(.45+Math.sin(t*9+q.s)*.04),head.position.y+(sc_?.05:-.25),.3+sc_*.15);Bd.set(q.s,-1,-.3);q.l.set(A,Tg,Bd);q.h.position.copy(q.l.end)});
    g.position.x+=0;
  }};
  m.update(0,0,{});return m;
})();
[AGULHA,XERETA,MOLA].forEach(m=>{ALL_MODELS.push(m);m.group.visible=false;scene.add(m.group)});
JUMP_DEF.agulha={m:()=>AGULHA,sfx:'scareL',dur:1.7,rise:.22,d0:2.6,d1:.72,hy:-.02,fy:-1.7,col:0xff5a6a,zoom:8,pose:()=>({scare:1})};
JUMP_DEF.xereta={m:()=>XERETA,sfx:'scareQ',dur:1.6,rise:.14,d0:2.4,d1:.95,hy:-.02,fy:-1.1,col:0xffa070,zoom:9,pose:()=>({scare:1,listen:1})};
JUMP_DEF.mola={m:()=>MOLA,sfx:'scareE',dur:1.7,rise:.16,d0:2.6,d1:.85,hy:-.03,fy:-1.4,col:0xffe23a,zoom:9,pose:()=>({scare:1,crank:time*20})};
DEATH_TXT.agulha='A Agulha chegou até você. Quando ela começar a descer, olhe para cima e corte os três fios.';
DEATH_TXT.xereta='A Xereta ouviu você. Quando as orelhas dela abrirem, não toque em nada: solte a tela e os botões.';
DEATH_TXT.mola='A caixa estourou. Vire a cadeira de vez em quando e segure a manivela até a música acalmar.';

/* fios da Agulha (pertencem à sala) */
const mThread=new THREE.MeshBasicMaterial({color:0xfff2c8});
const threads=[0,1,2].map(()=>KIT.bone(sc,.006,.006,mThread));
const TA=V3(0,0,0),TB=V3(0,0,0),TP=[V3(0,0,0),V3(0,0,0),V3(0,0,0)];

/* ================= estado ================= */
const V={};
const WIRE=[['vermelho','#ff4a3a'],['amarelo','#ffd23f'],['azul','#3aa0ff'],['verde','#4ade6a']];
let hud=null,H=null;
function reset(){
  Object.assign(V,{turn:0,turnTo:0,up:0,upTo:0,fix:false,sel:-1,done:[0,0,0,0],order:[0,1,2,3],repairs:0,holding:false,next:7,last:'',en:{agulha:1,xereta:1,mola:1},
    A:{state:'away',k:0,cut:[0,0,0],t:0,fy:0,jerk:0},X:{state:'away',t:0,dur:0,listen:0,k:0},M:{w:.1,state:'box',t:0,crank:0,note:0},flash:0,banner:''});
}
const portrait=()=>camera.aspect<1;

/* ---------- HUD ---------- */
function buildHud(){
  if(hud)return;
  const st=document.createElement('style');
  st.textContent='.wires{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(330px,86vw);padding:12px 14px;border-radius:14px;background:rgba(20,14,10,.93);border:2px solid #b08a3c;pointer-events:auto;text-align:center;z-index:4}'
  +'.wires[hidden]{display:none}.wires p{margin:0 0 8px;font-size:.85rem}.wires .wg{display:grid;grid-template-columns:1fr 1fr;gap:8px 40px}.wires button{height:42px;border-radius:9px;border:3px solid transparent;cursor:pointer;font-weight:700;color:#140c06;pointer-events:auto}.wires button.on{border-color:#fff}.wires button.ok{opacity:.3}'
  +'.svhud.silence::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 90px 30px rgba(120,0,0,.75);pointer-events:none}.svhud.silence .nbar{opacity:.3}';
  document.head.appendChild(st);
  hud=document.createElement('div');hud.className='sethud nhud svhud';hud.hidden=true;
  hud.innerHTML='<div class="ntop"><span class="chip">Consertos <b id="svN">0</b></span><span class="chip" id="svMus">Caixinha: <b id="svMusT">calma</b><span class="mbar" id="svBar"><i id="svW2"></i></span></span></div>'
  +'<div class="wires" id="svWires" hidden><p>Ligue cada fio na cor igual</p><div class="wg" id="svWg"></div></div>'
  +'<div class="nwarn" id="svW"></div>'
  +'<div class="nbar"><button type="button" class="btn" id="svTurn">Virar (S)</button><button type="button" class="btn alt" id="svUp">Olhar p/ cima (W)</button><button type="button" class="btn go" id="svFix">Consertar (C)</button><button type="button" class="btn go" id="svHold" hidden>Segurar manivela (Espaço)</button></div>';
  stage.appendChild(hud);
  H=KIT.hots(hud,3,'','Cortar fio',cut);
  const w=(id,f)=>$(id).addEventListener('click',e=>{e.preventDefault();f()});
  w('svTurn',turn);w('svUp',lookUp);w('svFix',toggleFix);
  KIT.hold($('svHold'),v=>{V.holding=v});
  for(let i=0;i<8;i++){const b=document.createElement('button');b.type='button';b.addEventListener('click',()=>wire(i));$('svWg').appendChild(b)}
  window.addEventListener('pointerdown',e=>{if(S.set==='service'&&S.mode==='play'&&e.target&&(e.target.tagName==='CANVAS'||(e.target.closest&&e.target.closest('.svhud'))))noise()},true);
}
function newBoard(){
  V.done=[0,0,0,0];V.sel=-1;V.order=[0,1,2,3];
  do{V.order.sort(()=>Math.random()-.5)}while(V.order.every((c,i)=>c===i));
  paintBoard();
}
function paintBoard(){
  const b=$('svWg').children;
  for(let i=0;i<8;i++){const left=i%2===0,row=i>>1,c=left?row:V.order[row];b[i].style.background=WIRE[c][1];b[i].textContent=WIRE[c][0];b[i].className=(V.done[c]?'ok':'')+(left&&V.sel===c?' on':'')}
}
/* cada toque faz barulho: a Xereta escuta */
function noise(){if(S.mode==='play'&&V.X.state==='listen'&&V.X.t>.35)V.X.state='heard',V.X.t=0}
function turn(){noise();V.fix=false;V.upTo=0;V.turnTo=V.turnTo?0:1;if(!V.turnTo)V.holding=false;SFX.creak(0)}
function lookUp(){noise();V.fix=false;V.turnTo=0;V.holding=false;V.upTo=V.upTo?0:1;SFX.click()}
function toggleFix(){noise();if(V.turnTo||V.upTo){V.turnTo=0;V.upTo=0;V.holding=false}V.fix=!V.fix;SFX.click();if(V.fix&&V.sel<0&&V.done.every(x=>!x))paintBoard()}
function wire(i){
  if(!V.fix||S.mode!=='play')return;noise();
  const left=i%2===0,row=i>>1,c=left?row:V.order[row];
  if(V.done[c])return;
  if(left){V.sel=c;SFX.click()}
  else if(V.sel===c){V.done[c]=1;V.sel=-1;SFX.hit();if(V.done.every(Boolean)){V.repairs++;S.t+=18;SFX.bell();toast('Peça consertada! O relógio andou.',false,2200);newBoard()}}
  else{V.sel=-1;SFX.miss()}
  paintBoard();
}
function cut(i){
  const A=V.A;if(A.state!=='down'||A.cut[i])return;noise();
  A.cut[i]=1;A.jerk=1;SFX.crack();S.shake=Math.max(S.shake,.2);
  if(A.cut.every(Boolean)){A.state='fall';A.t=0;A.fy=0;SFX.flinch(0);toast('Todos os fios cortados. Ela caiu!',false,2000)}
}

/* ================= ameaças ================= */
function updThreats(dt){
  if(ADM.fzEn)return;
  const A=V.A,X=V.X,Mo=V.M,r=ramp(),idle=A.state==='away'&&X.state==='away'&&Mo.state==='box';
  if(idle){V.next-=dt*r;if(V.next<=0){let k=V.last==='A'?'X':V.last==='X'?'A':(Math.random()<.5?'A':'X');const on=q=>V.en[q==='A'?'agulha':'xereta'];if(!on(k))k=k==='A'?'X':'A';V.next=rand(5.5,9.5);
    if(!on(k)){}else if(V.last=k,k==='A'){Object.assign(A,{state:'down',k:0,cut:[0,0,0],t:0});SFX.creak(0);SFX.scratch()}
    else{Object.assign(X,{state:'rise',t:0,k:0,dur:rand(3,4.2)});SFX.clank(-.8)}}}
  /* Agulha */
  A.jerk=Math.max(0,A.jerk-dt*3);
  if(A.state==='down'){A.t+=dt;A.k+=dt*r/13;if(Math.floor(A.t/2.2)!==A.s){A.s=Math.floor(A.t/2.2);SFX.creak(0)}if(A.k>=1){jumpscare('agulha');return}}
  else if(A.state==='fall'){A.t+=dt;A.fy+=dt*7;if(A.t>1){A.state='away';SFX.boom&&SFX.boom()}}
  /* Xereta */
  if(X.state==='rise'){X.t+=dt;X.k=Math.min(1,X.t/1.7);if(X.t>=1.9){X.state='listen';X.t=0;SFX.buzz()}}
  else if(X.state==='listen'){X.t+=dt;X.listen=Math.min(1,X.listen+dt*4);if(Math.floor(X.t*1.4)!==X.s){X.s=Math.floor(X.t*1.4);SFX.beat()}
    if(X.t>.45&&V.holding)X.state='heard',X.t=0;else if(X.t>=X.dur){X.state='sink';X.t=0;SFX.whoosh(-.6)}}
  else if(X.state==='heard'){X.t+=dt;X.listen=1;if(X.t>.4){jumpscare('xereta');return}}
  else if(X.state==='sink'){X.t+=dt;X.k=1-Math.min(1,X.t);X.listen=Math.max(0,X.listen-dt*3);if(X.t>=1)X.state='away'}
  /* Mola */
  const holding=V.holding&&V.turn>.8;
  if(Mo.state==='box'){
    if(holding){Mo.w=Math.max(0,Mo.w-dt/3.2);Mo.crank-=dt*7}
    else{if(V.en.mola)Mo.w+=dt*r/44;Mo.crank+=dt*(1.5+Mo.w*5)}
    if(Mo.w>=1){Mo.w=1;if(A.state==='away'&&X.state==='away'){Mo.state='pop';Mo.t=0;SFX.stretch()}else Mo.w=.97}
    Mo.note-=dt;
    if(Mo.note<=0&&X.state!=='listen'){const mel=[784,988,1175,988,1319,1175,988,880];Mo.i=((Mo.i||0)+1)%mel.length;tone(holding?mel[7-Mo.i]*.5:mel[Mo.i]*(1+Mo.w*.12),.25,{type:'triangle',v:.03+Mo.w*.12,pan:V.turn>.5?0:.4});Mo.note=holding?.5:.62-Mo.w*.45}
  }else{Mo.t+=dt;if(Mo.t>.85){jumpscare('mola');return}}
}

/* ================= poses ================= */
function poseAll(t,dt){
  const A=V.A,X=V.X,Mo=V.M;
  /* Agulha */
  const ag=AGULHA.group;ag.visible=A.state!=='away';
  let hy=lerp(3.55,1.62,ease(clamp(A.k,0,1))),az=lerp(.35,.95,A.k);
  if(A.state==='fall'){hy-=A.fy*A.t*1.6;az-=A.t*.5}
  const ax=Math.sin(t*1.3)*.12*(1-A.k)+(Math.random()-.5)*A.jerk*.09;
  ag.position.set(ax,hy-1.74,az);ag.rotation.set(A.state==='fall'?-A.t*1.5:0,Math.sin(t*.8)*.12,Math.sin(t*1.3)*.06+(A.state==='fall'?A.t*1.2:0));
  if(ag.visible)AGULHA.update(t,dt,{reach:clamp((A.k-.35)*1.6,0,1),jaw:clamp((A.k-.5)*2,0,1),jerk:A.jerk,headX:V.up>.5?.45:.15});
  const spread=portrait()?.34:.62;
  threads.forEach((th,i)=>{
    const on=A.state==='down'&&!A.cut[i];th.visible=on;
    TA.set((i-1)*spread*1.5,3.5,az-.1);TB.set(ax+(i-1)*spread*.62,hy+(i===1?.24:-.28),az+.02);
    if(on)KIT.span(th,TA,TB);
    TP[i].lerpVectors(TB,TA,.3);TP[i].y=Math.max(TP[i].y,hy+.42+(i===1?.16:0));
  });
  /* Xereta */
  const xg=XERETA.group;xg.visible=X.state!=='away';
  const xx=portrait()?-.34:-1.3,u=ease(clamp(X.k,0,1));
  xg.position.set(xx,lerp(-1.4,.38,u),-.22);xg.rotation.set(0,Math.atan2(-xx,2.4),0);
  if(X.state==='heard'){const h=ease(clamp(X.t/.4,0,1));xg.position.set(lerp(xx,0,h),.38,lerp(-.22,1.2,h))}
  if(xg.visible)XERETA.update(t,dt,{listen:X.listen,scare:X.state==='heard'});
  hatch.rotation.x=X.state!=='away'?-.9:0;hatch.position.set(-1.45,X.state!=='away'?.3:.03,X.state!=='away'?-.45:.1);
  /* Mola */
  const mg=MOLA.group;mg.visible=true;mg.position.set(0,.34,4.25);mg.rotation.set(0,Math.PI,Mo.w>.75&&Mo.state==='box'?Math.sin(t*23)*.012*Mo.w:0);
  const pop=Mo.state==='pop'?ease(clamp(Mo.t/.35,0,1)):0,peek=clamp((Mo.w-.72)/.28,0,1);
  MOLA.update(t,dt,{open:pop||peek*.3,ext:pop?pop*.85:peek*.12,crank:Mo.crank,shake:Mo.w,jaw:pop||peek*.5});
}
const mCrate=box(.8,.34,.8,mBench);add(mCrate,0,.17,4.25);

/* ---------- câmera e HUD ---------- */
function viewDir(dt){
  V.turn=lerp(V.turn,V.turnTo,1-Math.exp(-5.5*dt));V.up=lerp(V.up,V.upTo,1-Math.exp(-7*dt));
  const pull=Math.sin(Math.PI*clamp(V.turn,0,1));
  chair.rotation.y=Math.PI*V.turn;chair.rotation.z=pull*.03;pHead.visible=pull>.22;
  camera.position.set(Math.sin(time*.9)*.004,1.34+pull*.22+Math.sin(time*1.6)*.004,2.18+pull*.75);
  camera.rotation.set(-ptr.y*.18-.1*(1-V.up)+V.up*.6-pull*.16-V.turn*.06+(V.fix?-.16:0),Math.PI*V.turn-ptr.x*(V.fix?.1:.5),0);
  arms.forEach((a,i)=>{a.rotation.x=(V.fix?Math.sin(time*9+i*3)*.08:Math.sin(time*2+i)*.02)+(V.holding&&i===1?.7:0)-(V.turn>.3?.15:0)});
}
function syncHud(){
  const A=V.A,X=V.X,Mo=V.M;
  $('svN').textContent=V.repairs;
  const turned=V.turn>.8;
  $('svMusT').textContent=Mo.w>.75?'QUASE ESTOURANDO':Mo.w>.45?'acelerando':'calma';
  $('svBar').style.display=turned?'':'none';$('svW2').style.width=(Mo.w*100).toFixed(0)+'%';
  $('svWires').hidden=!(V.fix&&V.X.state!=='heard');
  $('svHold').hidden=!turned;$('svFix').hidden=turned;$('svUp').hidden=turned;
  $('svTurn').textContent=V.turnTo?'Voltar (S)':'Virar (S)';$('svUp').textContent=V.upTo?'Olhar p/ frente (W)':'Olhar p/ cima (W)';$('svFix').textContent=V.fix?'Fechar (C)':'Consertar (C)';
  const silence=X.state==='listen'||X.state==='heard';hud.classList.toggle('silence',silence);
  let w='';
  if(silence)w='SILÊNCIO! Ela está escutando. Não toque em nada.';
  else if(X.state==='rise')w='Algo sai do alçapão… solte tudo e fique quieto!';
  else if(A.state==='down')w=V.up>.5?'Corte os fios!':(A.k>.55?'ELA ESTÁ EM CIMA DE VOCÊ!':'Linhas rangendo no teto…');
  else if(Mo.w>.75)w='A caixinha atrás de você vai estourar!';
  if($('svW').textContent!==w)$('svW').textContent=w;
  H.forEach((b,i)=>{if(A.state==='down'&&!A.cut[i]&&V.up>.6)KIT.pin(b,TP[i]);else b.hidden=true});
}

/* ---------- painel de ADM ---------- */
const clr={agulha:()=>Object.assign(V.A,{state:'away',k:0,cut:[0,0,0],t:0,s:0,jerk:0}),xereta:()=>Object.assign(V.X,{state:'away',t:0,k:0,listen:0,s:0}),mola:()=>Object.assign(V.M,{state:'box',w:.1,t:0})};
const calmAll=()=>{for(const k in clr)clr[k]();V.next=7};
const admSvc={
  title:'Noite 3 · A Oficina',
  list:[['agulha','Agulha','#ff5a6a'],['xereta','Xereta','#ffa070'],['mola','Mola','#ffe23a']],
  isOn:id=>!!V.en[id],
  reset:id=>{clr[id]()},
  setOn(id,on){V.en[id]=on?1:0;clr[id]()},
  call(id){V.en[id]=1;calmAll();
    if(id==='agulha'){V.A.state='down';SFX.creak(0);SFX.scratch()}
    else if(id==='xereta'){Object.assign(V.X,{state:'rise',dur:rand(3,4.2)});SFX.clank(-.8)}
    else V.M.w=.85},
  status(id){
    if(id==='agulha')return V.A.state==='down'?'descendo '+Math.round(V.A.k*100)+'%':V.A.state==='fall'?'caindo':'no teto';
    if(id==='xereta')return({away:'no buraco',rise:'subindo',listen:'escutando',heard:'te ouviu',sink:'descendo'})[V.X.state]||V.X.state;
    return V.M.state==='pop'?'estourou':'corda em '+Math.round(V.M.w*100)+'%'},
  resume(){[AGULHA,XERETA,MOLA].forEach(m=>adopt(sc,m));calmAll();V.holding=V.fix=false;V.turn=V.turnTo=V.up=V.upTo=0},
  info:()=>'Consertos '+V.repairs+' · caixinha '+Math.round(V.M.w*100)+'%',
  tools:[['fix','Consertar 1 peça'],['calm','Acalmar a oficina']],
  tool(id){if(id==='fix'){V.repairs++;S.t+=18;V.sel=-1;SFX.bell();newBoard();return'Uma peça consertada: o relógio andou.'}calmAll();return'Oficina calma.'}
};

/* ---------- ciclo do cenário ---------- */
regSet('service',{
  scene:sc,adm:admSvc,
  enter(n,cfg){
    buildHud();reset();newBoard();
    camera.rotation.order='YXZ';
    ALL_MODELS.forEach(m=>{m.group.visible=false});
    [AGULHA,XERETA,MOLA].forEach(m=>adopt(sc,m));
    hud.hidden=false;
    toast(cfg.intro,false,4600);
    setTimeout(()=>{if(S.set==='service'&&S.mode==='play')toast('Fios no teto: olhe para cima. Orelhas: parado. Música: vire e segure.',false,4200)},4800);
    $('nightLbl').textContent='Noite 3';
  },
  exit(){if(hud){hud.hidden=true;H.forEach(b=>{b.hidden=true})}camera.rotation.order='XYZ';V.holding=false},
  update(dt){
    if(!ADM.fzTime)S.t+=dt;
    if(S.t>=S.cfg.dur){win();return}
    updThreats(dt);if(S.mode!=='play')return;
    bulb.intensity=1.1*(Math.random()<.03?.55:1)*(V.X.state==='listen'?.35:1);
    bench.intensity=1.6*(V.X.state==='listen'?.55:1);
    upL.intensity=lerp(upL.intensity,V.A.state==='down'?1.1:0,.1);
    backL.intensity=.85+V.M.w*.5*Math.max(0,Math.sin(time*(3+V.M.w*9)));
    const fixed=V.done.filter(Boolean).length;jobEyes.forEach((e,i)=>{e.userData.m.emissiveIntensity=.3+fixed*.8;e.userData.s.material.opacity=fixed*.15});
    job.rotation.y=Math.sin(time*.4)*.2;
    heads.forEach((h,i)=>{h.rotation.y+=Math.sin(time*.3+i*2)*dt*.12});
    clockHand.rotation.z=-S.t/S.cfg.dur*TAU*.5;
    poseAll(time,dt);syncHud();
  },
  view:viewDir,
  key(e,k){
    noise();
    if(k==='KeyS'||k==='ArrowDown'){turn();return true}
    if(k==='KeyW'||k==='ArrowUp'){lookUp();return true}
    if(k==='KeyC'){toggleFix();return true}
    if(k==='Space'){if(V.turnTo&&!e.repeat){V.holding=true}return true}
    return false;
  }
});
window.addEventListener('keyup',e=>{if(e.code==='Space'&&S.set==='service')V.holding=false});
if(window.__mod)Object.assign(window.__mod,{SVC:V,svcScene:sc,SVCA:{turn,lookUp,cut,wire,toggleFix,hold:v=>{V.holding=v},noise},AGULHA,XERETA,MOLA});
})();
