/* ---------- Queijinho: rato mecânico de ventilação ---------- */
function buildQueijinho(){
  const g=new THREE.Group();
  const B=pivot(0,0,0);g.add(B);                       /* tudo dentro de B: B treme no susto */
  const fur=mat(0x97846f,{map:TEX.mouse,roughness:.95}),furL=mat(0xb9a692,{map:TEX.mouse,roughness:.95}),furD=mat(0x4c4036,{map:TEX.mouse,roughness:.95});
  const skinP=mat(0xb06a78,{roughness:.55}),steel=MAT.steel,joint=MAT.joint,tooth=mat(0xd9c279,{roughness:.3});
  const claw=mat(0x2b1a1a,{roughness:.3,metalness:.3}),gum=mat(0x6e1f27,{roughness:.35}),maw=mat(0x1d0508,{roughness:.85});
  const rust=mat(0xffffff,{map:TEX.rust,roughness:.45,metalness:.75});
  const redW=mat(0xd83a3a,{roughness:.5}),blueW=mat(0x3a6fc2,{roughness:.5});
  const eyeM=emi(0xd80000,1.1),ledG=emi(0x40ff70,1.6),ledR=emi(0xff3030,1.6);
  const lidM=mat(0x4c4036,{map:TEX.mouse,roughness:.9,side:THREE.DoubleSide});
  const earF=mat(0x857261,{map:TEX.mouse,roughness:.95,side:THREE.DoubleSide}),earP=mat(0x7d3b4b,{roughness:.6,side:THREE.DoubleSide});
  const checkM=mat(0xffffff,{map:TEX.check,roughness:.9});
  const rnd=mulberry(29);
  /* tufo de pelo arrepiado */
  const tuft=(p,x,y,z,dir,len,m)=>p.add(spike([x,y,z],[dir[0]+(rnd()-.5)*.5,dir[1]+(rnd()-.5)*.4,dir[2]+(rnd()-.5)*.4],.011+rnd()*.008,len*(.7+rnd()*.6),m||furD,4));

  /* tronco corcunda e magro: [z, largura, topo, base] */
  B.add(loft([[-.5,.05,.35,.27],[-.4,.14,.47,.2],[-.24,.175,.55,.2],[-.08,.12,.49,.23],[.06,.125,.47,.22],[.2,.155,.52,.2],[.34,.14,.55,.23],[.47,.075,.56,.37]],fur,24,4));
  B.add(loft([[-.36,.07,.3,.185],[-.2,.11,.3,.185],[0,.08,.3,.205],[.18,.11,.3,.185],[.34,.09,.32,.215]],furL,16));
  /* costelas de metal aparecendo na cintura */
  for(let i=0;i<4;i++){const z=-.11+i*.065;for(const sx of [-1,1])B.add(NS(taper([[sx*.012,.495,z],[sx*.105,.45,z],[sx*.14,.35,z+.012],[sx*.09,.255,z+.022],[sx*.02,.225,z+.028]],.011,.007,steel,10,5)))}
  /* costas abertas: coluna, fios e bateria */
  for(let i=0;i<9;i++){const z=-.27+i*.065,y=.545-Math.abs(z+.02)*.04-(Math.abs(z)<.12?.04:0);B.add(at(NS(faceRot(cyl(.028,.028,.024,steel,8),'z')),0,y,z));B.add(spike([0,y+.018,z],[0,1,-.55],.012,.045,joint,4))}
  cable(B,[[.04,.53,.18],[.075,.53,.02],[.05,.55,-.2]],.009,redW);
  cable(B,[[-.04,.53,.18],[-.075,.53,0],[-.05,.55,-.22]],.009,blueW);
  B.add(at(box(.09,.045,.11,mat(0x2a2f38,{roughness:.5,metalness:.5})),0,.565,-.3));
  B.add(at(NS(sph(.013,ledG,6,5)),0,.595,-.28));B.add(at(NS(sph(.011,ledR,6,5)),.028,.593,-.33));
  /* pelo eriçado nos ombros e na anca */
  for(let i=0;i<90;i++){
    const back=i<50,z=back?.14+rnd()*.28:-.47+rnd()*.24,a=(rnd()-.5)*2.5,w=back?.14:.155,x=Math.sin(a)*w,y=.37+Math.cos(a)*.165;
    tuft(B,x,y,z,[Math.sin(a)*.6,Math.cos(a)*.6,-1],.085,i%3?furD:fur);
  }
  /* lenço xadrez no pescoço */
  const collar=M(new THREE.TorusGeometry(.085,.028,8,18),checkM,false);collar.position.set(0,.53,.47);collar.rotation.x=Math.PI/2-.85;B.add(collar);
  B.add(taper([[0,.47,.55],[.01,.4,.58],[.03,.34,.56]],.05,.002,checkM,8,5));

  /* braços finos com garras compridas */
  const armS=[];
  for(const sx of [-1,1]){
    const ap=pivot(sx*.15,.38,.36);B.add(ap);
    ap.add(sph(.052,joint,10,8));bolt(ap,sx*.05,0,0,.012,'x');
    ap.add(taper([[0,0,0],[sx*.05,-.035,.11],[sx*.07,-.1,.24]],.062,.028,fur,8,9));
    ap.add(at(NS(sph(.038,joint,8,6)),sx*.07,-.1,.24));
    piston(ap,[sx*.03,0,.03],[sx*.095,-.1,.22],.01);
    ap.add(taper([[sx*.07,-.1,.24],[sx*.078,-.22,.36],[sx*.08,-.34,.46]],.038,.019,furD,8,8));
    ap.add(at(box(.016,.085,.035,rust),sx*.108,-.2,.34));
    for(let i=0;i<5;i++)tuft(ap,sx*.085,-.07-i*.012,.17+i*.028,[sx*.4,.3,-1],.06,furD);
    const hand=pivot(sx*.08,-.34,.46);ap.add(hand);
    hand.add(loft([[-.01,.024,.01,-.02],[.04,.052,.012,-.022],[.075,.04,.006,-.016]],skinP,10));
    const fing=[];
    for(let k=-1;k<=1;k++){
      const f=pivot(k*.033,-.008,.062);hand.add(f);
      f.add(NS(taper([[0,0,0],[k*.008,.006,.05],[k*.012,-.012,.092]],.014,.01,skinP,6,6)));
      const f2=pivot(k*.012,-.012,.092);f.add(f2);
      f2.add(NS(sph(.012,joint,6,5)));
      f2.add(NS(taper([[0,0,0],[k*.006,-.008,.055]],.01,.008,skinP,3,6)));
      f2.add(NS(taper([[k*.006,-.008,.052],[k*.008,-.015,.092],[k*.009,-.05,.11]],.009,.001,claw,7,5)));
      fing.push(f,f2);
    }
    armS.push({ap,hand,sx,fing});
  }
  /* pernas traseiras: coxa larga, canela fina com mola */
  const legsQ=[];
  for(const sx of [-1,1]){
    const hp=pivot(sx*.14,.3,-.34);B.add(hp);legsQ.push({hp,sx});
    hp.add(sph(.055,joint,8,6));
    hp.add(sz(at(sph(.1,fur,14,10),sx*.055,.055,-.09),.72,1,1.35));
    hp.add(taper([[0,0,0],[sx*.06,.1,-.13],[sx*.1,.14,-.24]],.07,.032,fur,8,9));
    hp.add(at(NS(sph(.036,joint,8,6)),sx*.1,.14,-.24));
    hp.add(taper([[sx*.1,.14,-.24],[sx*.13,-.06,-.22],[sx*.14,-.28,-.14]],.038,.018,furD,10,8));
    piston(hp,[sx*.02,.04,-.04],[sx*.1,.1,-.2],.012);
    for(let k=0;k<5;k++)ring(hp,.03,.007,steel,sx*.134,-.1-k*.028,-.19+k*.008,'y');
    for(let i=0;i<6;i++)tuft(hp,sx*.11,.09-i*.02,-.1-i*.012,[sx*.6,.5,-1],.07,furD);
    hp.add(loft([[-.17,.028,-.27,-.31],[-.08,.048,-.265,-.31],[0,.052,-.275,-.31]],skinP,10).translateX(sx*.14));
    for(let k=-1;k<=1;k++){
      const x=sx*.14+k*.033;
      hp.add(NS(taper([[x-k*.012,-.29,-.02],[x+k*.006,-.287,.05],[x+k*.012,-.3,.085]],.013,.008,skinP,5,5)));
      hp.add(NS(taper([[x+k*.012,-.299,.083],[x+k*.015,-.3,.11],[x+k*.017,-.318,.122]],.007,.001,claw,4,5)));
    }
  }
  B.add(taper([[0,.4,.38],[0,.52,.48],[0,.6,.56]],.062,.05,joint,8,10));
  ring(B,.06,.012,steel,0,.47,.45,'y');

  /* ---------- cabeça ---------- */
  const head=pivot(0,.66,.62);B.add(head);
  head.add(loft([[-.2,.05,.055,-.06],[-.12,.155,.15,-.12],[-.01,.19,.165,-.125],[.1,.165,.13,-.11],[.19,.115,.075,-.09],[.3,.072,.035,-.085],[.42,.045,.008,-.075],[.49,.018,-.02,-.055]],fur,28,4));
  head.add(sz(at(sph(.036,mat(0x4a1c24,{roughness:.25}),12,10),0,-.025,.49),1.15,.85,.9));
  for(const sx of [-1,1])head.add(at(NS(sph(.009,MAT.black,6,6)),sx*.018,-.02,.522));
  /* bochechas e almofadas do focinho */
  for(const sx of [-1,1]){
    head.add(sz(at(sph(.05,furL,12,10),sx*.035,-.05,.4),.9,.8,1.3));
    for(let i=0;i<12;i++)tuft(head,sx*(.14+rnd()*.035),-.075+rnd()*.07,-.07+rnd()*.14,[sx,-.35,-.8],.095,i%2?furD:fur);
  }
  for(let i=0;i<14;i++)tuft(head,(rnd()-.5)*.14,.14+rnd()*.025,-.12+rnd()*.14,[0,1,-.9],.075,i%2?furD:fur);
  /* placa da testa arrancada, com parafusos */
  head.add(at(box(.085,.012,.08,steel),-.035,.157,.03));
  head.add(at(NS(box(.07,.008,.008,MAT.black)),-.035,.165,.03));
  bolt(head,-.07,.166,.06,.009,'y');bolt(head,0,.166,0,.009,'y');
  /* mandíbula articulada com dentinhos serrilhados */
  const jaw=pivot(0,-.1,.12);head.add(jaw);
  jaw.add(loft([[-.02,.062,0,-.045],[.09,.082,0,-.066],[.2,.055,-.004,-.05],[.29,.028,-.006,-.032]],furD,18,3));
  jaw.add(loft([[.02,.05,.006,-.008],[.14,.055,.012,-.008],[.27,.022,.008,-.008]],maw,10,2));
  jaw.add(loft([[.05,.028,.016,.006],[.15,.034,.026,.008],[.23,.012,.018,.008]],skinP,10,3));
  head.add(loft([[.11,.085,-.085,-.102,3],[.24,.062,-.082,-.099,3],[.42,.034,-.068,-.086,3]],maw,12,2));
  for(const sx of [-1,1]){
    jaw.add(NS(taper([[sx*.056,.002,.03],[sx*.07,.004,.1],[sx*.043,0,.22],[sx*.014,-.004,.285]],.009,.007,gum,16,5)));
    head.add(NS(taper([[sx*.09,-.092,.13],[sx*.062,-.088,.25],[sx*.03,-.074,.4],[sx*.008,-.068,.46]],.01,.007,gum,16,5)));
    for(let i=0;i<6;i++){
      const u=i/5;
      jaw.add(spike([sx*lerp(.066,.02,u),.002,lerp(.08,.27,u)],[sx*.2,1,0],.0085,i%2?.034:.052,tooth,4));
      head.add(spike([sx*lerp(.072,.022,u),-.086,lerp(.19,.43,u)],[sx*.2,-1,0],.0085,i%2?.034:.055,tooth,4));
    }
    /* incisivos grandes de roedor */
    head.add(NS(taper([[sx*.019,-.07,.44],[sx*.021,-.115,.466],[sx*.019,-.158,.452]],.018,.005,tooth,10,6)));
    jaw.add(NS(taper([[sx*.012,-.008,.275],[sx*.014,.05,.305],[sx*.013,.085,.285]],.011,.002,tooth,8,5)));
  }
  const lids=[],glows=[],eyes=[];
  for(const sx of [-1,1]){
    const eR=sx<0?.062:.052;
    head.add(at(NS(sph(eR+.022,MAT.black,12,9)),sx*.092,.05,.158));
    const ep=pivot(sx*.094,.055,.19);head.add(ep);
    ep.add(sph(eR*.82,MAT.black,12,10));
    ep.add(at(NS(sph(eR*.36,eyeM,10,8)),0,0,eR*.66));
    eyes.push(ep);
    ring(head,eR+.006,.01,sx<0?rust:joint,sx*.094,.055,.21);
    const lp=pivot(sx*.094,.055,.19);head.add(lp);
    lp.add(NS(M(new THREE.SphereGeometry(eR+.01,14,8,0,TAU,0,Math.PI/2),lidM,false)));
    lp.rotation.z=-sx*.45;lids.push(lp);
    head.add(taper([[sx*.02,.095,.235],[sx*.09,.135,.23],[sx*.17,.14,.14]],.022,.012,furD,10,6));
    const gs=glowSprite(0xc40000,.22,.65);gs.position.set(0,0,eR*.9);ep.add(gs);glows.push(gs);
    for(let k=0;k<4;k++){const y=-.035-k*.014;head.add(NS(taper([[sx*.05,y,.42],[sx*.2,y+.035-k*.03,.45],[sx*(.34-k*.015),y-.005-k*.05,.4]],.0024,.0006,joint,9,4)))}
  }
  /* orelhas em concha: a esquerda rasgada, a direita remendada */
  const dish=(pts,m,a0,len)=>{const o=M(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),30,a0,len),m,false);o.rotation.x=Math.PI/2;return o};
  const ears=[];
  for(const sx of [-1,1]){
    const ep=pivot(sx*.155,.13,-.04);head.add(ep);
    const torn=sx<0,a0=torn?3.95:0,len=torn?TAU-.75:TAU,cx=sx*.055,cy=.1;
    ep.add(at(dish([[.001,-.03],[.07,-.025],[.13,-.008],[.165,.02],[.175,.042]],earF,a0,len),cx,cy,0));
    ep.add(at(dish([[.001,-.022],[.06,-.017],[.108,-.001],[.132,.02]],earP,a0,len),cx,cy,.004));
    ep.add(NS(taper([[0,0,-.01],[cx*.5,cy*.4,-.03],[cx*.8,cy*.7,-.03]],.032,.02,joint,6,7)));
    if(torn){
      cable(ep,[[cx-.11,cy+.07,.035],[cx-.05,cy+.1,.04],[cx-.02,cy+.045,.03]],.005,redW);cable(ep,[[cx-.1,cy+.03,.035],[cx-.03,cy+.02,.045]],.004,blueW);
    }else{
      for(let k=0;k<5;k++){const x=cx-.07+k*.032,y=cy+.05+k*.008;ep.add(at(NS(box(.007,.045,.008,MAT.black)),x,y,.03))}
      ep.add(NS(taper([[cx-.085,cy+.045,.032],[cx+.075,cy+.085,.032]],.004,.004,MAT.black,3,4)));
      ring(ep,.022,.006,steel,cx+.12,cy-.07,.035,'z');
    }
    ears.push({ep,sx});
  }
  /* chapéu de queijo mordido */
  const hat=pivot(.055,.165,-.01);hat.rotation.z=-.32;head.add(hat);
  hat.add(at(cone(.1,.21,mat(0xffffff,{map:TEX.cheese,roughness:.5}),18),0,.1,0));
  ring(hat,.097,.009,MAT.black,0,.004,0,'y');
  [[0,.05,.076],[.042,.11,.024],[-.066,.035,-.05]].forEach(h=>hat.add(at(NS(sph(.022,MAT.black,6,6)),h[0],h[1],h[2])));
  hat.add(at(NS(sph(.022,redW,8,6)),0,.215,0));

  /* cauda pelada, em anéis, com ferrão */
  const tailB=[],tailM=mat(0xa8707c,{roughness:.5});
  for(let i=0;i<10;i++){
    const s=new THREE.Group(),r=.036-i*.0028;
    const seg=NS(M(new THREE.CylinderGeometry(r*.8,r,.1,8),tailM,false));seg.rotation.x=-Math.PI/2;seg.position.z=-.044;s.add(seg);
    s.add(NS(M(new THREE.TorusGeometry(r*.98,r*.16,5,10),joint,false)));
    if(i===9){const tip=spike([0,0,-.085],[0,0,-1],.015,.09,steel,5);s.add(tip)}
    s.position.set(0,.3,-.46-i*.088);B.add(s);tailB.push(s);
  }
  fuse(g);finishModel(g);
  const gaze=makeGaze(),st={crouch:0,reach:0,hiss:0,leap:0,walk:0,ph:0,hy:0,hx:0,lean:0},back=new THREE.Vector3(0,0,-1),dir=new THREE.Vector3();
  return{
    group:g,head,glows,eyeM,parts:{B,armS,ears,jaw,tail:tailB},
    update(t,dt,p){
      const fl=p.flinch||0,sc=p.scare||0;
      st.crouch=dmp(st.crouch,dv(p.crouch,0),8,dt);
      st.reach=dmp(st.reach,Math.max(dv(p.reach,0),p.claw?.3:0),10,dt);
      st.hiss=dmp(st.hiss,Math.max(p.hiss||0,sc?1:0),12,dt);
      st.leap=dmp(st.leap,dv(p.leap,0),16,dt);
      st.walk=dmp(st.walk,dv(p.walk,0),6,dt);
      const w=st.walk;st.ph+=dt*(4.5+w*7)*w;const ph=st.ph;
      /* corpo: ondula ao engatinhar, encolhe ao espiar, arqueia ao chiar, estica no salto */
      B.position.y=Math.abs(Math.sin(ph))*.04*w-st.crouch*.1+st.hiss*.03+Math.abs(Math.sin(t*37))*.02*fl;
      B.position.x=Math.sin(t*61)*.012*fl;
      B.rotation.x=st.crouch*.2-st.hiss*.32-st.leap*.5+Math.sin(ph*2)*.03*w;
      B.rotation.y=Math.sin(ph)*.08*w+Math.sin(t*1.3)*.02;
      B.rotation.z=Math.sin(t*53)*.05*fl+Math.sin(ph)*.05*w;
      /* olhos lideram a cabeça; micro-sacadas e trava no jogador */
      const scan=dv(p.scan,0);
      st.hy=dmp(st.hy,scan,7,dt);st.hx=dmp(st.hx,dv(p.tilt,0)-st.hiss*.3-fl*.6+st.crouch*.1,9,dt);
      head.rotation.y=st.hy+Math.sin(t*5)*.015+Math.sin(t*40)*.07*fl+Math.sin(ph*2)*.07*w+(sc?Math.sin(t*33)*.08:0);
      /* no susto a cabeça compensa o corpo empinado e encara o jogador */
      head.rotation.x=(sc?-.1-B.rotation.x:st.hx)+Math.sin(t*2.3)*.03+Math.abs(Math.sin(ph))*.12*w;
      head.rotation.z=Math.sin(t*1.1)*.04+Math.sin(ph)*.06*w;
      const ge=gaze.step(t,dt,dv(p.lock,0),fl),lead=clamp((scan-st.hy)*1.2,-.5,.5);
      eyes.forEach((e,i)=>{e.rotation.y=ge[i].x*.6+lead;e.rotation.x=ge[i].y*.6});
      const blink=Math.max(0,Math.sin(t*.8+2)-.985)*66;
      lids.forEach(l=>{l.rotation.x=-.6+Math.min(1,blink+fl*1.1+st.crouch*.15)*2.05-st.hiss*.35});
      jaw.rotation.x=Math.max(st.hiss,fl*.9,st.leap*.8)*.7+(sc?.28:0)+Math.sin(t*(fl>0?36:st.hiss>.3?26:8))*.03*(st.hiss+fl>0?4:1)+Math.max(0,Math.sin(t*17))*.05*w;
      ears.forEach(e=>{
        const tw=Math.max(0,Math.sin(t*(1.9+e.sx*.3)+e.sx)-.93)*14;
        e.ep.rotation.y=-e.sx*(.2+fl*1.0+st.hiss*.9+tw*.25-st.leap*.45);
        e.ep.rotation.z=e.sx*(Math.sin(t*3+e.sx)*.02+fl*.4+tw*.15)-e.sx*st.hiss*.2;
      });
      /* braços: passo alternado, alcance, chiado, salto */
      for(const a of armS){
        const side=a.sx>0?0:Math.PI;
        a.ap.rotation.x=Math.sin(ph+side)*.75*w+Math.sin(t*2+(a.sx>0?1:0))*.04-st.reach*1.1-st.hiss*.9-st.leap*1.5-fl*.9+(p.claw?Math.sin(t*14+a.sx)*.12:0);
        a.ap.rotation.z=a.sx*(st.hiss*.5+st.reach*.12+st.leap*.2);
        a.hand.rotation.x=-.2*Math.sin(ph+side)*w;
        a.fing.forEach((f,i)=>{f.rotation.x=-(.1+st.reach*.45+st.hiss*.4+(p.claw?Math.sin(t*14+i)*.2:0))+Math.sin(ph+i)*.08*w-fl*.6});
      }
      /* pernas traseiras: impulsionam o engatinhar e o salto */
      for(const l of legsQ){
        const side=l.sx>0?Math.PI:0;
        l.hp.rotation.x=Math.sin(ph+side)*.6*w+st.leap*.9-st.crouch*.25+st.hiss*.12;
        l.hp.rotation.z=l.sx*(.04+st.crouch*.2);
      }
      tailB.forEach((s,i)=>{
        const sw=1+w*2+st.hiss*2.5;
        s.position.y=.3+Math.sin(t*3+i*.6)*.06*(i+1)*.35*sw+st.leap*.04*i;
        s.position.x=Math.sin(t*2.2+i*.5+ph)*.03*(i+1)*.3*sw+Math.sin(t*50+i)*.02*fl;
      });
      tailB.forEach((s,i)=>{const n=tailB[i+1];if(n)dir.copy(n.position).sub(s.position).normalize();else if(i)dir.copy(s.position).sub(tailB[i-1].position).normalize();s.quaternion.setFromUnitVectors(back,dir)});
      hat.rotation.z=-.32+Math.sin(t*44)*.08*fl+Math.sin(ph*2)*.05*w;
      ledG.emissiveIntensity=Math.sin(t*5)>0?1.8:.3;ledR.emissiveIntensity=Math.sin(t*9)>.3?1.8:.2;
      eyeM.emissiveIntensity=1.1*(.7+Math.sin(t*19)*.08+Math.sin(t*3.1)*.2)+fl*(1+Math.random()*4)+st.hiss*1.5;
      glows.forEach(gs=>gs.scale.setScalar(.24+st.hiss*.12+fl*.12));
      glitchApply(g,p.glitch||0,t);
    }
  };
}
