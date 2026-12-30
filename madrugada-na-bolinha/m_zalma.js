/* ===== ALMA: peças novas e personalidade dos animatrônicos das noites 3 a 6 =====
   Cada personagem mantém as poses do jogo (p) e ganha, por cima, manias próprias.
   Tudo é calculado a partir do tempo, sem estado aleatório. */
(function(){
const V=(x,y,z)=>new THREE.Vector3(x||0,y||0,z||0),UP=V(0,1,0);
/* janela de uma mania: a cada `per` s, dura `dur` s; devolve 0..1 dentro dela, -1 fora */
const ev=(t,per,dur,off)=>{const u=(((t+(off||0))%per)+per)%per/dur;return u<1?u:-1};
const bump=u=>u<0?0:Math.sin(Math.PI*u);
const smooth=u=>u*u*(3-2*u);
const gate=(u,a,b)=>u<0?0:u<a?smooth(u/a):u>b?smooth((1-u)/(1-b)):1;
const mix=(v,x,y,z,k)=>v.set(lerp(v.x,x,k),lerp(v.y,y,k),lerp(v.z,z,k));
const group=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);p.add(g);return g};
const put=(p,o,x,y,z)=>{o.position.set(x||0,y||0,z||0);p.add(o);return o};
const rod=(p,r,m)=>put(p,cyl(r,r,1,m,6));
function wrap(m,fn){const o=m.update;m.update=function(t,dt,p){p=p||{};o.call(m,t,dt,p);fn(t,Math.min(.05,dt||0),p)}}
const noteTex=canvasTex(64,64,g=>{g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=5;
  g.beginPath();g.ellipse(22,46,12,9,-.4,0,TAU);g.fill();g.beginPath();g.moveTo(32,44);g.lineTo(32,8);g.quadraticCurveTo(52,16,48,32);g.stroke()});
const puffTex=canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
function bits(parent,n,map,col,size,add){
  const l=[];for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map,color:col,transparent:true,depthWrite:false,opacity:0,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));s.scale.set(size,size,1);parent.add(s);l.push(s)}
  return l;
}
const brass=()=>mat(0xc89a3a,{roughness:.28,metalness:.9});

const ALMA={};
/* ---------- AGULHA: costureira caprichosa. Costura sem parar, para de repente, encara e estala a tesoura ---------- */
ALMA.agulha=function(m){
  const g=m.group,P=m.parts,head=m.head,gold=brass(),steel=mat(0xc9ced8,{roughness:.22,metalness:.95}),
    cloth=KIT.std(KIT.patch('retalho2',['#c8a24a','#a83a4a','#3a6a8a','#e0d0b0'])),thread=mat(0xd8202c,{roughness:.5,emissive:0x3a0408});
  /* oclinhos de meia-lua na ponta do rosto */
  const gl=group(head,0,-.012,.246);
  for(const s of[-1,1]){const a=M(new THREE.TorusGeometry(.064,.008,6,20,Math.PI),gold);a.rotation.z=Math.PI;gl.add(at(a,s*.087,0,0));put(gl,box(.13,.008,.008,gold),s*.087,0,0);
    put(gl,box(.008,.008,.19,gold),s*.152,0,-.09)}
  put(gl,box(.046,.008,.008,gold),0,-.004,0);
  /* fita métrica pendurada no pescoço */
  const tape=canvasTex(256,16,(c,w,h)=>{c.fillStyle='#f2c81e';c.fillRect(0,0,w,h);c.fillStyle='#1a1008';for(let x=0;x<w;x+=8)c.fillRect(x,0,x%40?1:3,x%40?7:12)},3,1);
  g.add(KIT.tube([[-.19,.8,.3],[-.17,1.08,.2],[-.13,1.34,.2],[-.11,1.49,.02],[0,1.5,-.11],[.11,1.49,.02],[.14,1.34,.2],[.19,1.12,.21],[.2,.93,.27]],.019,new THREE.MeshStandardMaterial({map:tape,roughness:.6}),60,6));
  /* tesoura de alfaiate na mão direita de cima */
  const sz=group(P.arms[1].hand,0,.1,.02),blades=[-1,1].map(s=>{const h=group(sz);
    const b=cone(.035,.36,steel,4);b.scale.z=.3;put(h,b,s*.014,.19,0);
    const ring_=M(new THREE.TorusGeometry(.05,.015,8,18),gold);put(h,ring_,s*.055,-.09,0);put(h,box(.022,.1,.018,steel),s*.028,-.03,0);return{h,s}});
  put(sz,sph(.018,gold,8,6),0,0,.02);
  /* retalho e linha que ela costura com as mãos de baixo */
  const patchG=group(g),pc=box(.24,.19,.014,cloth);patchG.add(pc);
  for(let i=0;i<5;i++)put(patchG,box(.028,.006,.006,thread),-.09+i*.045,.02+(i%2)*.018,.012);
  const needle=group(g);put(needle,cyl(.006,.001,.2,steel,6),0,0,0);
  const line=rod(g,.0045,thread);
  const A=V(),T=V(),B=V(),D=V(),C=V(),N=V();
  wrap(m,(t,dt,p)=>{
    const sc_=p.scare?1:0,r=sc_?1:(p.reach||0),stop=gate(ev(t,9.5,2.6),.12,.85)*(1-sc_),w=(1-clamp(r*1.6,0,1))*(1-sc_);
    const u=ev(t*1.25,1,1),pull=u<.35?smooth(u/.35):1-smooth((u-.35)/.65);   /* 1 = agulha entrou no pano */
    const k=lerp(pull,0,stop);
    C.set(-.14,.98+Math.sin(t*1.9)*.008,.47);
    N.set(lerp(.33,-.02,k),lerp(1.24,.99,k),lerp(.42,.5,k));
    [2,3].forEach(i=>{const a=P.arms[i];if(w<=0)return;
      A.set(a.s*.14,1.14,0);T.copy(a.l.end);const to=i===2?C:N;mix(T,to.x+(i===2?-.06:.04),to.y-(i===2?.05:0),to.z-.04,w);
      B.set(a.s,.1,-.35);a.l.set(A,T,B);a.hand.position.copy(a.l.end);D.subVectors(a.l.end,a.l.elbow).normalize();a.hand.quaternion.setFromUnitVectors(UP,D)});
    patchG.visible=needle.visible=line.visible=w>.6;
    if(patchG.visible){patchG.position.copy(C);patchG.rotation.set(-.3,.25,.12+Math.sin(t*2.5)*.04);
      needle.position.copy(N);needle.rotation.z=Math.PI/2+(u<.35?.2:-.5);KIT.span(line,T.set(C.x+.05,C.y+.01,C.z+.02),N)}
    /* cantarola enquanto costura; quando para, deita a cabeça e te encara por cima dos óculos */
    head.position.y=1.74+Math.sin(u*TAU)*.012*w*(1-stop);
    if(!sc_){head.rotation.z=lerp(head.rotation.z+Math.sin(t*2.6)*.07*w,.5,stop);head.rotation.y*=1-stop;head.rotation.x+=-.14*stop+Math.sin(u*TAU)*.035*w*(1-stop)}
    gl.position.y=-.012-.02*stop;
    /* tesoura: dois estalos secos de tempos em tempos; rápidos no susto */
    const sn=ev(t,3.4,.7),snip=sc_?Math.abs(Math.sin(t*19)):stop?Math.abs(Math.sin(t*12)):sn<0?.55:Math.abs(Math.cos(sn*TAU));
    blades.forEach(b=>{b.h.rotation.z=-b.s*(.04+snip*.36)});
    if(!sc_&&stop>0){const a=P.arms[1];A.set(.14,1.36,0);T.copy(a.l.end);mix(T,.36,1.78,.46,stop);B.set(1,.5,-.6);a.l.set(A,T,B);a.hand.position.copy(a.l.end);D.subVectors(a.l.end,a.l.elbow).normalize();a.hand.quaternion.setFromUnitVectors(UP,D)}
    P.spool.rotation.z=Math.sin(t*2.1)*.22;P.spool.rotation.x=Math.cos(t*1.7)*.12;
    if(stop>0)P.eR.userData.s.material.opacity=.5+.5*stop;
  });
};
/* ---------- XERETA: toupeiro fofoqueiro. Fareja, anota tudo num caderninho e encosta o estetoscópio para ouvir ---------- */
ALMA.xereta=function(m){
  const g=m.group,P=m.parts,head=m.head,chrome=mat(0xcfd4dc,{roughness:.18,metalness:.95}),rubber=mat(0x141018,{roughness:.55}),gold=brass();
  const page=canvasTex(128,96,(c,w,h)=>{c.fillStyle='#f4ecd2';c.fillRect(0,0,w,h);c.strokeStyle='#8a9ac0';c.lineWidth=2;for(let y=18;y<h;y+=14){c.beginPath();c.moveTo(6,y);c.lineTo(w-6,y);c.stroke()}
    c.strokeStyle='#2a1a10';c.lineWidth=2.5;for(let y=16;y<h-10;y+=14){c.beginPath();let x=10;c.moveTo(x,y);while(x<w-14-(y%3)*14){x+=5;c.lineTo(x,y-((x*7)%9))}c.stroke()}});
  const book=group(P.paws[0],.02,.1,.04);put(book,box(.24,.026,.19,mat(0x8a1c2c,{roughness:.6})),0,0,0);
  const pg=plane(.21,.165,new THREE.MeshStandardMaterial({map:page,roughness:.8}));pg.rotation.x=-Math.PI/2;put(book,pg,0,.015,0);
  book.rotation.set(.75,.15,0);
  const pen=group(P.paws[1],-.04,.11,.06);put(pen,cyl(.017,.017,.2,mat(0xf0b820,{roughness:.45}),7),0,.05,0);put(pen,cone(.017,.05,mat(0xe8c8a0),7),0,-.075,0).rotation.x=Math.PI;put(pen,sph(.022,mat(0xd87a8a),8,6),0,.155,0);
  /* estetoscópio */
  const loop=M(new THREE.TorusGeometry(.215,.017,7,28),rubber);loop.rotation.x=Math.PI/2+.22;put(g,loop,0,.93,.015);
  const tube=[...Array(9)].map(()=>rod(g,.016,rubber));
  const disc=group(g);const d1=cyl(.085,.085,.035,chrome,20);d1.rotation.x=Math.PI/2;disc.add(d1);
  const d2=M(new THREE.TorusGeometry(.078,.012,7,22),gold);put(disc,d2,0,0,.02);put(disc,KIT.ball(.05,rubber,1,1,.25),0,0,.02);
  const q=bits(g,3,canvasTex(64,64,c=>{c.fillStyle='#fff';c.font='bold 56px sans-serif';c.textAlign='center';c.fillText('?',32,52)}),0xffe27a,.19,false);
  const A=V(),B=V(),C=V(),a1=V(),a2=V();
  wrap(m,(t,dt,p)=>{
    const sc_=p.scare?1:0,l=clamp(p.listen||0,0,1)*(1-sc_),write=gate(ev(t,8.5,3.4),.12,.85)*(1-l)*(1-sc_);
    const pw=P.paws;pw.forEach(o=>{o.position.z=.18;o.rotation.set(0,0,0)});
    /* escreve a fofoca: patas juntas, lápis rabiscando */
    mix(pw[0].position,-.17,.68,.38,write);mix(pw[1].position,.11+Math.sin(t*17)*.035*write,.7+Math.sin(t*23)*.012,.42,write);
    /* ouvindo: estica o estetoscópio na sua direção */
    mix(pw[1].position,.45+Math.sin(t*3)*.04,.9,.46,l);
    /* batuca as garras, impaciente */
    const dr=(1-write)*(1-l)*(1-sc_)*gate(ev(t,5.2,1.6,2),.1,.9);
    pw.forEach((o,i)=>{o.rotation.x=-Math.max(0,Math.sin(t*16-i*1.6))*.22*dr});
    book.visible=pen.visible=!sc_;
    /* mangueira do estetoscópio até o disco */
    C.set(0,.55,.47);if(l>0)mix(C,pw[1].position.x-.02,pw[1].position.y+.03,pw[1].position.z+.22,l);
    disc.position.copy(C);disc.rotation.y=-.3*l;disc.rotation.z=Math.sin(t*2)*.1*(1-l);disc.scale.setScalar(1+l*.15+Math.max(0,Math.sin(t*9))*.08*l);disc.visible=!sc_;
    a1.set(-.17,.92,.14);a2.set(lerp(0,.02,l),lerp(.55,.72,l),.56);
    let prev=A.copy(a1);
    tube.forEach((s,i)=>{const u=(i+1)/tube.length,v=1-u;B.set(v*v*a1.x+2*v*u*a2.x+u*u*C.x,v*v*a1.y+2*v*u*a2.y+u*u*C.y,v*v*a1.z+2*v*u*a2.z+u*u*C.z);s.visible=!sc_;KIT.span(s,prev,B);prev=A.copy(B)});
    /* orelhas de radar, cada uma por si */
    P.ears.forEach((e,i)=>{const s=i?1:-1,perk=bump(ev(t,i?4.3:3.1,.8,i*1.7))*(1-l)*(1-sc_);e.rotation.z+=-s*.3*perk;e.rotation.y+=Math.sin(t*.9+i*2.4)*.3*(1-l)*(1-sc_)});
    /* farejada: levanta o focinho em três puxadas */
    const f=ev(t,3.0,.7),fb=bump(f)*(1-sc_);
    head.rotation.x+=-.2*fb+(f>=0?Math.sin(f*TAU*3)*.05:0)*fb;
    P.nose.scale.multiplyScalar(1+fb*.22);
    head.rotation.z+=.24*write+Math.sin(t*1.1)*.05*write;head.rotation.y*=1-write*.8;
    head.rotation.x+=.22*write;
    /* risadinha de quem descobriu um segredo */
    const h=bump(ev(t,11,1.1,4))*(1-sc_)*(1-l);
    head.position.y=1.1+Math.abs(Math.sin(t*19))*.035*h;P.jaw.rotation.x+=Math.abs(Math.sin(t*19))*.3*h;head.position.z=.03+l*.1;
    q.forEach((s,i)=>{const u=(t*.7+i/3)%1;s.position.set((i-1)*.34+Math.sin(u*5+i)*.06,1.55+u*.45,.2);s.material.opacity=bump(u)*l*.9});
  });
};
/* ---------- MOLA: artista exibido. Espia pela fresta, e quando salta faz pose, acena, aponta e mostra a língua ---------- */
ALMA.mola=function(m){
  const g=m.group,P=m.parts,head=m.head,gold=brass(),black=mat(0x0c0810,{roughness:.35}),red=mat(0xc0141c,{roughness:.45}),pink=mat(0xe05a7a,{roughness:.35}),yellow=mat(0xffd23f,{roughness:.4}),blue=mat(0x2a4ac0,{roughness:.4});
  /* cartolinha torta */
  const hat=group(head,0,.245,.07);put(hat,cyl(.13,.13,.018,black,20),0,0,0);put(hat,cyl(.082,.09,.17,black,20),0,.09,0);put(hat,cyl(.092,.092,.036,red,20),0,.032,0);put(hat,sph(.022,yellow,8,6),.02,.035,.095);
  /* gravata borboleta de bolinhas */
  const bow=group(head,0,-.245,.25);
  for(const s of[-1,1]){const c=cone(.085,.17,yellow,4);c.rotation.z=s*Math.PI/2;c.scale.z=.35;put(bow,c,s*.09,0,0);for(const[x,y]of[[.1,.03],[.13,-.035]])put(bow,sph(.016,blue,6,5),s*x,y,.028)}
  put(bow,sph(.036,red,10,8),0,0,.02);
  for(const s of[-1,1])put(head,KIT.ball(.045,mat(0xff6a7a,{roughness:.6}),1,.75,.25),s*.165,-.045,.168);
  /* língua comprida de três gomos */
  const tongue=group(head,0,-.135,.225),seg=[];let par=tongue;
  for(let i=0;i<3;i++){const s=group(par,0,i?-.075:0,0);put(s,KIT.ball(.055,pink,1-i*.1,1.05,.32),0,-.038,0);seg.push(s);par=s}
  /* caixa: placa com o nome, cantoneiras e fechadura */
  const plate=canvasTex(128,40,(c,w,h)=>{c.fillStyle='#d9a62a';c.fillRect(0,0,w,h);c.strokeStyle='#5a2a08';c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#3a0a14';c.font='bold 26px serif';c.textAlign='center';c.fillText('MOLA',w/2,29)});
  put(g,plane(.34,.106,new THREE.MeshStandardMaterial({map:plate,roughness:.35,metalness:.4})),0,.17,.372);
  for(const x of[-1,1])for(const z of[-1,1])for(const y of[.06,.58])put(g,box(.075,.075,.075,gold),x*.35,y,z*.345);
  const notes=bits(g,5,noteTex,0xffe27a,.16,false);
  const A=V(),T=V(),B=V();let last=0,play=0;
  wrap(m,(t,dt,p)=>{
    const sc_=p.scare?1:0,open=sc_?1:(p.open||0),ext=sc_?.95:(p.ext||0),out=clamp((ext-.3)/.45,0,1)*(1-sc_),jw=sc_?1:(p.jaw||0);
    /* espiadinha: antes de pular, levanta os olhos pela fresta e se abaixa */
    const peek=!sc_&&open>.05&&open<.55&&ext<.3?gate(ev(t,2.1,1.25),.22,.72):0;
    head.position.y+=peek*.22+Math.abs(Math.sin(t*10))*.055*out;
    head.position.z=peek*.05+.04*out;
    head.rotation.y=Math.sin(t*3.1)*.3*out+Math.sin(t*5)*.22*peek;
    const sq=Math.sin(t*20)*.05*out;head.scale.set(1+sq,1-sq,1+sq);
    hat.rotation.z=-.24+Math.sin(t*9)*.12*(out+sc_)-peek*.1;hat.position.y=.245+Math.max(0,Math.sin(t*10))*.06*out;
    bow.rotation.z=Math.sin(t*7)*.14*(out+sc_)+Math.sin(t*22)*.1*sc_;
    /* língua balança solta */
    tongue.visible=jw>.15;
    seg.forEach((s,i)=>{s.rotation.x=i?-.2-Math.sin(t*(sc_?29:11)-i)*.3:-.55-jw*.2;s.rotation.z=Math.sin(t*(sc_?23:8)-i*1.2)*.25*jw});
    /* mãos: a direita acena para a plateia, a esquerda aponta para você */
    if(out>0)P.hands.forEach(q=>{A.set(q.s*.12,head.position.y-.2,0);T.copy(q.l.end);
      if(q.s>0)mix(T,.5+Math.sin(t*9)*.13,head.position.y+.08,.22,out);
      else mix(T,-.2,head.position.y-.2,.55+Math.max(0,Math.sin(t*6))*.07,out);
      B.set(q.s,-1,-.3);q.l.set(A,T,B);q.h.position.copy(q.l.end);q.h.rotation.z=q.s>0?Math.sin(t*9)*.6:0});
    /* caixinha de música: as notas sobem enquanto a manivela gira */
    const cr=p.crank||0,turning=Math.abs(cr-last)>.002&&!sc_&&open<.3;last=cr;play=clamp(play+(turning?dt*4:-dt*2),0,1);
    notes.forEach((s,i)=>{const u=(t*.55+i/5)%1;s.position.set(.42+Math.sin(u*7+i*2)*.14-u*.25,.55+u*.95,.1);s.material.opacity=bump(u)*play;s.material.rotation=Math.sin(t*3+i)*.3});
  });
};
/* ---------- MAESTRO: diva. Rege em três tempos, faz reverência, ajeita o bigode e perde a cartola quando se irrita ---------- */
ALMA.maestro=function(m){
  const g=m.group,P=m.parts,head=m.head,gold=brass(),dark=mat(0x0c0712,{roughness:.4});
  /* bigode encaracolado e monóculo */
  const bigs=[-1,1].map(s=>{const b=group(head,s*.004,-.047,.156);
    b.add(KIT.tube([[0,0,0],[s*.045,-.02,.004],[s*.095,-.012,-.006],[s*.122,.022,-.016],[s*.102,.045,-.016],[s*.084,.028,-.012]],.0095,dark,22,6));return{b,s}});
  const mono=group(head,.052,.035,.178);mono.add(M(new THREE.TorusGeometry(.046,.007,7,24),gold));
  mono.add(KIT.tube([[.045,-.01,0],[.1,-.09,-.01],[.085,-.19,-.02],[.04,-.23,-.03]],.0028,gold,16,4));
  /* capa: preta por fora, vermelha por dentro, ondula ao andar */
  const cg=new THREE.PlaneGeometry(1,1,8,10),cpos=cg.attributes.position,cape=group(g);
  const red=new THREE.MeshStandardMaterial({color:0x4e020e,roughness:.62,emissive:0x0e0103}),blk=new THREE.MeshStandardMaterial({color:0x120a1c,roughness:.4,side:THREE.BackSide});
  for(const mm of[red,blk]){const o=new THREE.Mesh(cg,mm);o.frustumCulled=false;o.castShadow=true;cape.add(o)}
  const col=[-1,1].map(s=>{const c=cone(.13,.3,red,4);c.scale.z=.25;c.rotation.z=-s*.55;return put(cape,c,s*.24,2.1,-.14)});
  const notes=bits(g,6,noteTex,0xffe27a,.17,false);
  const A=V(),T=V(),B=V(),P0=V(.46,1.55,.55),P1=V(.8,1.86,.45),P2=V(.42,2.22,.45),Q=V();
  wrap(m,(t,dt,p)=>{
    const sc_=p.scare?1:0,w=p.walk||0,ph=p.phase||0,chase=p.chase||0,calm=(1-sc_)*(1-chase);
    const bow=gate(ev(t,8.5,2.2,3),.3,.7)*calm*(1-w),a=bow*.55,ca=Math.cos(a),sa=Math.sin(a);
    const bob=P.body.position.y;
    P.body.rotation.x+=a;P.body.position.y=bob+1.2*(1-ca);P.body.position.z=-1.2*sa;P.body.rotation.z=Math.sin(ph)*.07*w;
    head.position.y=1.2+(head.position.y-1.2)*ca;head.position.z+=(2.46-1.2)*sa;head.rotation.x=a*.55-.1*chase;
    head.position.x=-Math.sin(ph)*.035*w;
    /* compasso de três tempos */
    const beat=(t*1.55)%3,i=Math.floor(beat),f=smooth(clamp((beat-i)*1.5,0,1)),seq=[P0,P1,P2];
    Q.copy(seq[(i+2)%3]).lerp(seq[i],f);
    const shh=gate(ev(t,13,2.0,6),.2,.8)*calm*(1-bow);
    P.arms.forEach(q=>{
      if(!calm)return;
      A.set(q.s*.27,1.2+(1.92+bob-1.2)*ca,(1.92-1.2)*sa);
      if(q.s>0){T.copy(Q);mix(T,.55,1.5,.55,bow)}
      else{T.set(-.5,1.55+Math.sin(t*2.07)*.14,.42);mix(T,-.62,1.3,.05,w*.7);mix(T,.1,1.55,.62,bow);mix(T,-.07,2.3,.36,shh)}
      B.set(q.s,-.3,-.5);q.l.set(A,T,B);q.h.position.copy(q.l.end);q.h.rotation.z=q.s<0?Math.sin(t*2.07)*.25*(1-shh)+2.9*shh:0;
      if(q.s>0){P.baton.position.copy(q.l.end);P.baton.rotation.set(-.55+Math.sin(beat*TAU)*.3,(i-1)*.35*f,0)}});
    if(!calm)P.arms.forEach(q=>{q.h.rotation.z=0});
    if(shh>0){head.rotation.z=lerp(head.rotation.z,-.22,shh);head.rotation.y=lerp(head.rotation.y,0,shh)}
    /* cartola salta da cabeça quando ele se irrita */
    const hot=Math.max(chase,sc_),hop=hot*(.14+Math.abs(Math.sin(t*11))*.12);
    P.hat.position.set(.03,.37+hop+bow*.03,bow*.04);P.hat.rotation.set(bow*.25,hot?t*7:0,-.13-Math.sin(t*1.3)*.05);
    bigs.forEach(q=>{q.b.rotation.z=q.s*(Math.sin(t*4.4)*.08+bump(ev(t,3.9,.5))*.3+hot*.35)});
    mono.position.y=.035-hot*(.09+Math.sin(t*14)*.02);mono.rotation.z=hot*Math.sin(t*12)*.6;
    /* capa */
    const fly=Math.max(w*.35,chase*.9,sc_*.7);
    for(let iy=0;iy<=10;iy++)for(let ix=0;ix<=8;ix++){const u=ix/8-.5,v=iy/10,wav=Math.sin(t*(4+chase*5)-v*4.5+u*4)*(.025+fly*.09)*v;
      cpos.setXYZ(iy*9+ix,u*(.52+v*(.95+fly*.5+bow*.3)),2.0-v*1.5+fly*v*v*.3,-.2-v*.1+u*u*.42-fly*v*v*.75+wav)}
    cpos.needsUpdate=true;cg.computeVertexNormals();
    cape.position.set(0,bob+1.2*(1-ca),-1.2*sa);cape.rotation.x=a;
    col.forEach((c,k)=>{c.rotation.x=-.15+Math.sin(t*3+k*3)*.05});
    notes.forEach((s,k)=>{const u=(t*.45+k/6)%1,an=k*1.05+t*.8;s.position.set(Math.cos(an)*(.35+u*.3),2.25+u*.75,Math.sin(an)*(.3+u*.2));s.material.opacity=bump(u)*(1-bow*.7);s.material.color.setHex(hot?0xff3a20:k%2?0xffe27a:0xc89aff);s.material.rotation=Math.sin(t*(hot?14:3)+k)*.4});
  });
};
/* ---------- CONVIDADOS: cada um com brinquedo, poses e susto próprios ---------- */
const POSES=[
  /* Bia, a aniversariante (balão) */
  [[[-.42,1.2,.2],[.54,1.8,.14],.25,0],[[-.4,1.28,.28],[.07,1.28,.64],-.22,.05],[[-.5,.86,.14],[.52,.86,.14],.4,.28],[[-.58,1.5,.42],[.58,1.5,.42],0,-.08],[[-.4,1.15,.24],[.06,1.56,.25],-.36,.2]],
  /* Duda, a chorona (ursinho) */
  [[[-.11,1.13,.34],[.12,1.2,.35],-.3,.22],[[-.12,1.1,.34],[.09,1.68,.25],.3,.2],[[-.11,1.4,.66],[.11,1.4,.66],.12,-.05],[[-.09,1.69,.25],[.09,1.69,.25],0,.32],[[-.42,.8,.14],[.3,1.22,.32],.38,.18]],
  /* Lili, a arteira (língua de sogra) */
  [[[-.14,1.04,-.26],[.14,1.04,-.26],.32,.14],[[-.34,1.0,.22],[.03,1.57,.27],-.26,-.05],[[-.62,1.82,.14],[.62,1.82,.14],0,-.12],[[-.34,.95,.2],[.4,1.76,.4],.42,.08],[[-.3,1.63,.32],[.3,1.63,.32],-.42,.1]]];
const SCARE=[[[-.28,1.6,.66],[.28,1.6,.66]],[[-.25,1.58,.3],[.25,1.58,.3]],[[-.5,1.76,.4],[.5,1.76,.4]]];
ALMA.convidado=function(m){
  const g=m.group,P=m.parts,head=m.head,k=m.k,A=V(),T=V(),B=V(),arms=P.arms;
  const setArm=(a,q)=>{A.set(a.s*.21,1.3,0);T.fromArray(q);B.set(a.s,-1,-.4);a.l.set(A,T,B);a.h.position.copy(a.l.end)};
  let cur=k,prop,seen=true,caught=-9,bear,string,balloon,drops,blow,segs=[];
  if(k===0){
    const rm=mat(0xd81c34,{roughness:.12,metalness:.25,emissive:0x30040a});
    balloon=group(g);put(balloon,KIT.ball(.2,rm,1,1.18,1),0,0,0);put(balloon,cone(.04,.06,rm,8),0,-.25,0);put(balloon,KIT.ball(.035,mat(0xffffff,{roughness:.2,emissive:0x777777}),.6,1.4,.2),-.08,.09,.17);
    string=rod(g,.0035,mat(0xe8e0d0));
    const bm=mat(0xff4a8a,{roughness:.35});for(const s of[-1,1]){const l=KIT.ball(.075,bm,1.25,.75,.45);l.rotation.z=s*.45;put(head,l,-.14+s*.075,.19+s*.02,.07)}put(head,sph(.032,bm,10,8),-.14,.19,.1);
  }else if(k===1){
    const fur=KIT.std(KIT.fur('urso','#8a5a34')),tan=mat(0xd8b488,{roughness:.9}),bk=mat(0x0a0608,{roughness:.2});
    bear=group(g);put(bear,KIT.ball(.11,fur,1,1.15,.85),0,-.05,0);put(bear,KIT.ball(.095,fur),0,.13,.01);put(bear,KIT.ball(.042,tan,1.2,.9,.9),0,.11,.09);
    for(const s of[-1,1]){put(bear,KIT.ball(.038,fur,1,1,.6),s*.075,.21,0);put(bear,sph(.014,bk,6,5),s*.035,.15,.09);const br=cyl(.033,.03,.12,fur,8);br.rotation.z=s*.9;put(bear,br,s*.12,-.02,.02);const lg=cyl(.038,.038,.11,fur,8);lg.rotation.z=s*.35;put(bear,lg,s*.065,-.18,.02)}
    put(bear,box(.034,.008,.008,bk),-.035,.15,.104).rotation.z=.8;put(bear,sph(.015,mat(0x2a6ab8,{roughness:.3}),8,6),.0,-.03,.1);
    /* choro: riscos de tinta escorrida, gotas e boquinha virada para baixo */
    for(const s of[-1,1])head.add(KIT.tube([[s*.068,-.025,.19],[s*.082,-.08,.172],[s*.074,-.13,.152]],.0065,mat(0x14101c,{roughness:.2}),10,5));
    P.smile.rotation.z=Math.PI*.075;P.smile.position.y=-.19;P.smile.position.z=.15;
    drops=[-1,1].map(s=>({s,d:put(head,KIT.ball(.017,new THREE.MeshStandardMaterial({color:0xaad8ff,roughness:.05,emissive:0x2a5a90}),1,1.5,1),s*.08,-.1,.18)}));
  }else{
    const c1=mat(0xffd23f,{roughness:.4}),c2=mat(0xff3a7a,{roughness:.4}),c3=mat(0x2ac0e0,{roughness:.4}),steel=mat(0xc9ced8,{roughness:.2,metalness:.95});
    blow=group(head,0,-.115,.185);const mp=cyl(.02,.02,.07,c3,10);mp.rotation.x=Math.PI/2;put(blow,mp,0,0,.02);
    let par=group(blow,0,0,.05);for(let i=0;i<9;i++){const s=group(par,0,0,i?.048:0),c=cyl(.021-i*.0012,.022-i*.0012,.052,i%2?c2:c1,9);c.rotation.x=Math.PI/2;put(s,c,0,0,.024);segs.push(s);par=s}
    put(head,KIT.ball(.038,mat(0xe05a7a,{roughness:.3}),1,1.2,.35),.055,-.155,.158);
    /* garfo de bolo na mão direita */
    const fk=group(arms[1].h,.0,-.08,.04);put(fk,cyl(.012,.012,.26,steel,8),0,-.06,0);put(fk,box(.09,.022,.014,steel),0,-.2,0);for(const x of[-.034,0,.034])put(fk,cone(.008,.1,steel,6),x,-.26,0).rotation.x=Math.PI;
  }
  const place=()=>{const q=POSES[k][cur];arms.forEach((a,j)=>setArm(a,q[j]));head.rotation.z=q[2];head.rotation.x=q[3];head.rotation.y=0};
  m.pose=i=>{cur=i%5;place()};
  wrap(m,(t,dt,p)=>{
    const sc_=p.scare?1:0,sn=p.seen===undefined?true:!!p.seen;
    if(sn&&!seen)caught=t;seen=sn;
    /* flagrado: a cabeça ainda treme um instante e depois congela */
    const age=t-caught,j=age>=0&&age<1.4?Math.exp(-age*3.2)*Math.sin(age*21):0;
    if(sc_){arms.forEach((a,i)=>{const q=SCARE[k][i];setArm(a,[q[0]+Math.sin(t*33+i*2)*.02,q[1]+Math.cos(t*29+i)*.02,q[2]])});head.rotation.z=Math.sin(t*(k===1?18:30))*(k===2?.34:.2);head.rotation.x=k===1?-.2:0;head.rotation.y=k===1?Math.sin(t*25)*.3:0}
    else{place();head.rotation.z+=j*.16}
    const hl=arms[0].l.end,hr=arms[1].l.end,q=POSES[k][cur];
    if(balloon){
      const pop=sc_?clamp((t%10)*3,0,1):0;
      balloon.position.set(hl.x-.14+Math.sin(t*.9)*.07+j*.12,hl.y+.86+Math.sin(t*1.4)*.025,hl.z-.08+Math.cos(t*.7)*.05);
      balloon.rotation.z=Math.sin(t*.9)*.12+j*.3;balloon.scale.setScalar(sc_?1.15+Math.abs(Math.sin(t*24))*.25:1);
      KIT.span(string,hl,T.set(balloon.position.x,balloon.position.y-.27*balloon.scale.x,balloon.position.z));
    }
    if(bear){
      bear.rotation.set(0,0,j*.35);
      if(sc_||cur<3&&cur!==1)bear.position.set((hl.x+hr.x)/2,(hl.y+hr.y)/2+.01,(hl.z+hr.z)/2-.02);
      else if(cur===1)bear.position.set(hl.x+.02,hl.y+.02,hl.z);
      else if(cur===3){bear.position.set(.34,.11,.34);bear.rotation.set(-1.35,0,.7)}
      else{bear.position.set(hl.x-.03,hl.y-.2,hl.z);bear.rotation.z=-2.7+j*.4+Math.sin(t*1.6)*.05}
      if(sc_&&drops)bear.position.set((hl.x+hr.x)/2,1.18,.34);
      drops.forEach((d,i)=>{const u=(t*(sc_?3:.8)+i*.5)%1;d.d.position.set(d.s*(.078+(sc_?u*.14:0)),-.08-u*(sc_?.08:.12),.176+(sc_?u*.1:0));d.d.scale.setScalar(bump(u)*(sc_?1.8:1))});
    }
    if(blow){
      const e=sc_?.8+Math.abs(Math.sin(t*9))*.2:clamp((p.near||0)*.8+Math.max(0,1-Math.max(0,age)*1.4)*.7+(cur===2?.6:0),0,1);
      segs.forEach((s,i)=>{s.rotation.x=(1-e)*(i<2?.1:.78)+(sc_?Math.sin(t*31+i)*.05:0)});
      blow.visible=cur!==1||sc_;
    }
  });
  m.pose(cur);
};
/* ---------- BOLINHÃO: guloso. Esfrega a barriga, estala o pescoço, lambe os beiços e solta fumaça ---------- */
ALMA.bolinhao=function(m){
  const P=m.parts,head=m.head,spine=P.spine,pink=mat(0xb0303a,{roughness:.3,emissive:0x2a0408});
  const bibT=canvasTex(256,160,(c,w,h)=>{c.fillStyle='#e6dcc4';c.fillRect(0,0,w,h);c.strokeStyle='#b01c28';c.lineWidth=14;c.strokeRect(0,0,w,h);
    c.fillStyle='#e87a9a';c.fillRect(34,62,80,46);c.fillStyle='#fff4e0';c.fillRect(34,62,80,13);for(let x=40;x<114;x+=18){c.beginPath();c.arc(x,75,8,0,Math.PI);c.fill()}c.fillStyle='#3a6ac8';c.fillRect(70,36,8,26);c.fillStyle='#ffb020';c.beginPath();c.arc(74,28,8,0,TAU);c.fill();
    c.fillStyle='#7a0c18';c.font='bold 46px sans-serif';c.textAlign='center';c.fillText('BOLO!',178,100);
    for(const[x,y,r,cl]of[[200,40,22,'rgba(130,20,20,.75)'],[140,128,16,'rgba(90,50,20,.6)'],[52,128,12,'rgba(130,20,20,.6)'],[226,120,10,'rgba(90,50,20,.7)']]){c.fillStyle=cl;c.beginPath();c.ellipse(x,y,r,r*.7,x,0,TAU);c.fill()}
    speckle(c,w,h,500,.25)});
  const bg=new THREE.PlaneGeometry(.78,.44,8,3),bp=bg.attributes.position;
  for(let i=0;i<bp.count;i++){const x=bp.getX(i),y=bp.getY(i);bp.setZ(i,-x*x*1.15-Math.max(0,y)*.25);if(y<0)bp.setY(i,y+x*x*.45)}
  bg.computeVertexNormals();
  const bib=group(spine,0,.86,.74);bib.scale.setScalar(.66);const bm=new THREE.Mesh(bg,new THREE.MeshStandardMaterial({map:bibT,roughness:.85,side:THREE.DoubleSide}));bm.position.y=-.2;bm.castShadow=true;bib.add(bm);
  /* língua pendurada */
  const tongue=group(head,.06,-.135,.4),seg=[];let par=tongue;
  for(let i=0;i<3;i++){const s=group(par,0,i?-.085:0,0);put(s,KIT.ball(.062,pink,1.1-i*.12,1,.3),0,-.043,0);seg.push(s);par=s}
  /* no susto os olhos apagam e sobra só um ponto de luz em cada um */
  const fury=[-1,1].map(s=>{const e=group(head,s*.17,.22,.4);put(e,sph(.019,new THREE.MeshBasicMaterial({color:0xffffff}),10,8),0,0,0);const gl=glowSprite(0xff0000,.17,.9);gl.position.z=.02;e.add(gl);return e});
  const smoke=bits(spine,9,puffTex,0x8a8490,.3,false),embers=bits(spine,12,puffTex,0xff8a2a,.055,true);
  wrap(m,(t,dt,p)=>{
    const sc_=p.scare?1:0,roar=p.roar||0,maw=p.maw||0,fur=p.furnace===undefined?.3:p.furnace;
    const free=!sc_&&!p.stagger&&roar<.05&&(p.reach||0)<.05&&!p.slam&&maw<.15&&(p.walk||0)<1.2;
    const u=free?ev(t,4.6,3.0):-1,which=Math.floor(t/4.6)%3,on=gate(u,.2,.8);
    const br=Math.sin(t*(1.7+fur*2.2));spine.scale.set(1+br*.018,1+br*.012,1+br*.028);
    bib.rotation.x=br*.03+Math.sin(t*3.2)*.06*(p.walk||0)+roar*-.3;bib.rotation.z=Math.sin(t*3.2)*.05*(p.walk||0);
    for(const a of P.arms){a.el.rotation.z=0;a.sh.rotation.y=0}
    const R=P.arms[1],L=P.arms[0];
    if(on>0&&which===0){ /* esfrega a barriga com fome */
      R.sh.rotation.x=lerp(R.sh.rotation.x,-.34+Math.sin(t*6)*.13,on);R.sh.rotation.z=lerp(R.sh.rotation.z,-.14+Math.cos(t*6)*.1,on);
      R.el.rotation.x=lerp(R.el.rotation.x,-1.15,on);R.el.rotation.z=-.85*on;
      head.rotation.x+=.22*on;head.rotation.z+=Math.sin(t*3)*.12*on;
    }else if(on>0&&which===1){ /* estala o pescoço, um lado e o outro */
      const s=Math.sin(clamp(u,0,1)*TAU);head.rotation.z+=Math.sign(s)*Math.pow(Math.abs(s),.35)*.45*on;
      for(const a of P.arms)a.sh.rotation.z+=a.s*.22*on;
    }else if(on>0){ /* afia as garras uma na outra */
      for(const a of P.arms){a.sh.rotation.x=lerp(a.sh.rotation.x,-.7,on);a.sh.rotation.z=lerp(a.sh.rotation.z,-a.s*(.06+Math.sin(t*11+a.s*1.5)*.06),on);a.el.rotation.x=lerp(a.el.rotation.x,-1.0+Math.sin(t*11)*a.s*.18,on);a.el.rotation.z=-a.s*.55*on}
      head.rotation.x+=.18*on;
    }
    const lick=gate(ev(t,5.3,1.1,2),.3,.7)*(sc_?0:1);
    seg.forEach((s,i)=>{s.rotation.x=(i?-.15:-.3)-lick*(i?.95:1.5)+Math.sin(t*(sc_?27:3)-i)*(sc_?.3:.1);s.rotation.z=Math.sin(t*(sc_?21:2.2)-i*1.3)*(.1+sc_*.25)+lick*Math.sin(t*9)*.3});
    smoke.forEach((s,i)=>{const n=i%3,q=(t*(.35+fur*.4)+i*.37)%1;s.position.set(-.25+n*.25+Math.sin(q*5+i)*.1*q,1.5+q*(.7+fur*.4),-.4-q*.3);s.scale.setScalar(.12+q*.5);s.material.opacity=bump(q)*(.2+fur*.25)});
    /* no susto, a fornalha não pode apagar a cara dele */
    if(sc_){m.furG.material.opacity*=.14;m.furG.scale.setScalar(1);m.coreG.material.opacity*=.3;m.furnM.emissiveIntensity*=.4;m.coreM.emissiveIntensity*=.4}
    fury.forEach((e,i)=>{e.visible=!!sc_;e.position.x=(i?.17:-.17)+Math.sin(t*47+i*3)*.006;e.scale.setScalar(1+Math.abs(Math.sin(t*23))*.25)});
    if(sc_){m.eyeM.emissiveIntensity*=.12;P.eye2M.emissiveIntensity*=.12;P.eglow.forEach(s=>{s.material.opacity*=.12})}
    embers.forEach((s,i)=>{const q=(t*(.5+fur*.5)+i*.618)%1,an=i*2.4;s.position.set(Math.sin(an)*.22+Math.sin(q*9+an)*.08,.55+q*(.5+fur*.5),.68+q*.22);s.material.opacity=bump(q)*clamp(fur*.9,0,1)});
  });
};
/* ---------- O DONO: anfitrião à moda antiga. Cumprimenta com o chapéu, bate na porta, e às vezes a engrenagem falha ---------- */
ALMA.dono=function(m){
  const g=m.group,P=m.parts,head=m.head,red=mat(0x9a0c20,{roughness:.45}),gold=brass();
  /* restos do casaco de apresentador: lapelas vermelhas, botões e ombreiras douradas */
  const coat=mat(0x6a0612,{roughness:.6,emissive:0x140104});
  for(const s of[-1,1]){
    const rim=(y,ang)=>{const k=Math.sqrt(Math.max(.08,1-Math.pow((y-.55)/.627,2)));return[s*.584*Math.sin(ang)*k,y,.515*Math.cos(ang)*k]};
    P.body.add(KIT.tube([.1,.3,.5,.7,.88,1.02].map(y=>rim(y,.7)),.05,coat,26,7));
    for(const y of[.3,.54,.78]){const q=rim(y,.72);put(P.body,sph(.032,gold,10,8),q[0]*1.06,q[1],q[2]+.045)}
    const ep=group(P.body,s*.6,1.03,.02);ep.rotation.z=-s*.34;put(ep,cyl(.14,.165,.05,gold,20),0,0,0);put(ep,sph(.075,coat,12,8),0,.02,0);
    for(let i=0;i<11;i++){const a=(i/10-.5)*3.4;put(ep,cyl(.011,.011,.13,gold,5),s*Math.cos(a)*.155,-.075,Math.sin(a)*.155)}
  }
  /* o chapeuzinho azul do NICO, que ele nunca soltou */
  const nico=group(g,0,.98,.66),bl=mat(0x2a6ae0,{roughness:.4,emissive:0x081a48});
  put(nico,cone(.13,.32,bl,22),0,.16,0);put(nico,sph(.042,mat(0xffffff,{roughness:.6}),10,8),0,.33,0);
  const br=M(new THREE.TorusGeometry(.13,.016,8,24),mat(0xffd23f,{roughness:.4}));br.rotation.x=Math.PI/2;put(nico,br,0,.01,0);
  put(nico,sph(.028,mat(0xffd23f,{roughness:.3,emissive:0x604000}),8,6),0,.13,.092);
  const A=V(),T=V(),B=V();
  wrap(m,(t,dt,p)=>{
    const sc_=p.scare?1:0,calm=p.calm||0,knock=p.knock&&!sc_?1:0,w=p.walk||0;
    const tip=!sc_&&!calm&&!knock?gate(ev(t,9.0,2.6,4),.28,.74):0;
    const set=(q,x,y,z,k)=>{A.set(q.s*.55,P.body.position.y+.82,0);T.copy(q.l.end);mix(T,x,y,z,k);B.set(q.s,-.2,-.5);q.l.set(A,T,B);q.h.position.copy(q.l.end)};
    P.arms.forEach(q=>{q.h.rotation.set(0,0,0)});
    let lift=0;
    if(tip>0){ /* tira o chapéu para cumprimentar */
      lift=gate(ev(t,9.0,2.6,4),.4,.62);
      set(P.arms[0],-.27-lift*.14,2.52+lift*.12,.38,tip);P.arms[0].h.rotation.z=2.3*tip;
      head.rotation.x+=.2*tip;head.rotation.z=lerp(head.rotation.z,-.1,tip);
    }
    P.hat.position.set(.09-lift*.2,.43+lift*.2,.02+lift*.1);P.hat.rotation.set(lift*.3,0,-.22+lift*.55);
    if(knock){ /* toc, toc, toc; depois cola a cara para escutar */
      const k=ev(t,2.3,.95),hit=k<0?0:Math.abs(Math.sin(k*Math.PI*3));
      set(P.arms[1],.82,2.02,.56+hit*.36,1);P.arms[1].h.rotation.x=-1.4;
      head.rotation.z=lerp(head.rotation.z,.36,k<0?1:0);head.position.z+=k<0?.1:0;
    }
    /* falha do mecanismo: tranco seco na cabeça */
    const gk=ev(t,3.7,.16);if(gk>=0&&!sc_&&!calm){const s=Math.floor(t/3.7)%2?1:-1;head.rotation.z+=s*.34;head.rotation.y-=s*.22;P.jaw.rotation.x+=.3}
    /* mancando: a perna de ferro arrasta */
    P.body.rotation.z+=Math.abs(Math.sin(t*5*.5))*.07*w;
    nico.visible=!!calm;
    if(calm){nico.position.set(0,.93+Math.sin(t*1.4)*.012,.74);nico.rotation.z=Math.sin(t*.7)*.05;
      P.arms.forEach(q=>{set(q,q.s*.17,.95,.66,1);q.h.rotation.z=-q.s*.7});head.rotation.x=.34;head.rotation.z=.18}
  });
};

/* aplica em todos */
const list=ALL_MODELS.slice();
for(const id of['agulha','xereta','mola','maestro','bolinhao','dono','convidado']){const d=JUMP_DEF[id];if(d&&list.indexOf(d.m())<0)list.push(d.m())}
list.forEach(m=>{const f=m.kind&&ALMA[m.kind];if(!f)return;f(m);
  m.group.traverse(o=>{if(o.isMesh&&o.castShadow===false&&o.material&&!o.material.transparent)o.receiveShadow=true});
  m.update(0,0,{})});
})();
