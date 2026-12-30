/* ---------- Teia: aranha de cabos com lente no lugar do olho ---------- */
TEX.carapace=canvasTex(128,128,(g,w,h)=>{
  const r=mulberry(51);
  g.fillStyle='#1b2230';g.fillRect(0,0,w,h);
  const s=18;
  for(let y=-1;y<h/(s*.87)+1;y++)for(let x=-1;x<w/s+1;x++){
    const px=x*s+(y&1?s/2:0),py=y*s*.87;
    g.strokeStyle='rgba(67,224,208,'+(.1+r()*.3)+')';g.lineWidth=1;
    g.beginPath();for(let k=0;k<6;k++){const a=k/6*TAU+TAU/12;g.lineTo(px+Math.cos(a)*s*.55,py+Math.sin(a)*s*.55)}g.closePath();g.stroke();
  }
  for(let i=0;i<8;i++){g.fillStyle='rgba(8,8,10,'+(.2+r()*.25)+')';g.beginPath();g.ellipse(r()*w,r()*h,6+r()*18,4+r()*10,r()*3,0,TAU);g.fill()}
  g.strokeStyle='rgba(200,215,230,.3)';for(let i=0;i<12;i++){const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*30-15,y+r()*30-15);g.stroke()}
  speckle(g,w,h,300,.3);
},2,2);
TEX.abdomen=canvasTex(128,128,(g,w,h)=>{
  const r=mulberry(61);
  g.fillStyle='#141a26';g.fillRect(0,0,w,h);
  for(let i=0;i<40;i++){g.fillStyle=(i%3?'rgba(4,4,7,':'rgba(40,58,74,')+(.25+r()*.35)+')';g.beginPath();g.ellipse(r()*w,r()*h,4+r()*13,3+r()*9,r()*3,0,TAU);g.fill()}
  /* cabos enrolados no sentido do corpo, tortos, repetindo nas bordas */
  g.lineCap='round';
  for(let i=0;i<9;i++){
    const x=i*w/9+r()*8,k=r()*TAU,amp=3+r()*7;
    for(const [c,lw,dx] of [['rgba(0,0,0,.6)',4.5,1.5],['rgba(46,128,126,.85)',2.6,0],['rgba(190,245,238,.35)',.8,-.6]])for(const o of [-w,0,w]){
      g.strokeStyle=c;g.lineWidth=lw;g.beginPath();
      for(let y=0;y<=h;y+=8){const px=x+o+dx+Math.sin(y/h*TAU+k)*amp;y?g.lineTo(px,y):g.moveTo(px,y)}
      g.stroke();
    }
  }
  g.strokeStyle='rgba(225,232,240,.28)';g.lineWidth=1;for(let i=0;i<16;i++){const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*24-12,y+r()*14-7);g.stroke()}
  speckle(g,w,h,500,.32);
},2,1);
TEX.partyhat=canvasTex(128,128,(g,w,h)=>{
  g.fillStyle='#ff6fa5';g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.85)';for(let i=-4;i<10;i++){g.beginPath();g.moveTo(i*20,0);g.lineTo(i*20+10,0);g.lineTo(i*20+60,h);g.lineTo(i*20+50,h);g.fill()}
  speckle(g,w,h,160,.25);
},1,1);

function buildTeia(){
  const g=new THREE.Group();
  const shell=mat(0xffffff,{map:TEX.carapace,roughness:.32,metalness:.55});
  const dark=mat(0x222834,{roughness:.35,metalness:.65}),steel=MAT.steel,joint=MAT.joint;
  const redW=mat(0x8e1616,{roughness:.45,metalness:.3}),hair=mat(0x0c0d12,{roughness:.85}),hairB=mat(0x3a6d72,{roughness:.6});
  const fang=mat(0xc4b48e,{roughness:.2,metalness:.15}),black=mat(0x08070a,{roughness:.18,metalness:.5});
  const eyeM=emi(0xc20000,1),irisM=emi(0x43e0d0,1.8),recM=emi(0xd00808,1.3),mark=emi(0xb00818,1.1),venom=emi(0x5fd832,.8);
  const rnd=mulberry(91);
  /* cefalotórax em placas: [z, largura, topo, base] */
  g.add(loft([[-.25,.08,.07,-.07],[-.17,.18,.15,-.13,2.3],[-.02,.23,.185,-.155,2.5],[.11,.195,.165,-.14,2.4],[.19,.14,.125,-.12],[.23,.08,.07,-.08]],shell,26,4));
  g.add(loft([[-.19,.06,.19,.13],[-.08,.13,.225,.14,2.4],[.03,.11,.22,.14,2.4],[.1,.05,.2,.14]],dark,18));
  for(const sx of [-1,1])for(let i=0;i<4;i++)bolt(g,sx*.1,.218-Math.abs(i-1.5)*.006,-.14+i*.06,.01,'y');
  g.add(spike([0,.215,-.14],[0,1,-.9],.022,.07,dark,5));
  /* cintura de cabos até o abdômen */
  [[0,0],[-.05,.03],[.05,.03],[-.03,-.05],[.035,-.045]].forEach((q,i)=>g.add(NS(taper([[q[0],q[1],-.2],[q[0]*1.7,q[1]+.035,-.27],[q[0],q[1],-.34]],.016,.016,i%2?redW:joint,8,6))));
  /* abdômen inchado, peludo, com a marca vermelha */
  const AB=[[-.86,.025,.055,.005],[-.79,.17,.19,-.11],[-.64,.3,.33,-.21],[-.47,.33,.35,-.25],[-.34,.25,.27,-.2],[-.26,.1,.12,-.1]];
  g.add(loft(AB,mat(0xffffff,{map:TEX.abdomen,roughness:.55}),32,5));
  const abAt=(z,j)=>{let i=0;while(i<AB.length-2&&z>AB[i+1][0])i++;return lerp(AB[i][j],AB[i+1][j],clamp((z-AB[i][0])/(AB[i+1][0]-AB[i][0]),0,1))};
  const onAb=(z,a)=>{const w=abAt(z,1),top=abAt(z,2),bot=abAt(z,3),cy=(top+bot)/2,h=(top-bot)/2;return[[Math.sin(a)*w,cy+Math.cos(a)*h,z],[Math.sin(a)/w,Math.cos(a)/h,-.6]]};
  for(let i=0;i<300;i++){
    const z=-.82+rnd()*.52,a=(rnd()-.5)*5.6,[p,n]=onAb(z,a);
    if(Math.abs(a)<.34&&z>-.72&&z<-.38)continue;
    const d=new THREE.Vector3(n[0],n[1],0).normalize();
    g.add(spike(p,[d.x,d.y,-.9],.0055,.05+rnd()*.06,i%6?hair:hairB,3));
  }
  [[-.68,.02],[-.63,.055],[-.585,.03],[-.545,.012],[-.505,.035],[-.455,.065],[-.405,.025]].forEach(q=>{
    const [p]=onAb(q[0],0),m=sph(q[1],mark,12,8);m.scale.set(1,.2,.55);g.add(NS(at(m,0,p[1],q[0])));
  });
  for(const sx of [-1,1])for(let i=0;i<5;i++){const[p]=onAb(-.72+i*.09,sx*.72);g.add(NS(at(sph(.014-Math.abs(i-2)*.002,mark,8,6),p[0],p[1],p[2])))}
  /* fiandeiras e ferrões traseiros */
  for(let i=0;i<3;i++)g.add(NS(taper([[(i-1)*.03,.0,-.82],[(i-1)*.055,-.03,-.9],[(i-1)*.06,-.075,-.93]],.02,.002,steel,8,6)));
  /* escotilha de manutenção com luzes */
  g.add(at(box(.15,.02,.11,rust2()),0,.29,-.33));
  [-.04,0,.04].forEach((x,i)=>g.add(at(NS(sph(.01,i===1?eyeM:venom,6,5)),x,.308,-.34)));
  /* caixa da lente (o olho principal) */
  const rim=cyl(.135,.15,.08,steel,28);rim.rotation.x=Math.PI/2;rim.position.set(0,.02,.2);g.add(rim);
  const rim2=cyl(.12,.125,.045,dark,28);rim2.rotation.x=Math.PI/2;rim2.position.set(0,.02,.245);g.add(rim2);
  for(let i=0;i<10;i++){const a=i/10*TAU;bolt(g,Math.cos(a)*.132,.02+Math.sin(a)*.132,.242,.01,'z')}
  ring(g,.108,.012,dark,0,.02,.27,'z');ring(g,.085,.008,joint,0,.02,.275,'z');
  const lens=cyl(.098,.098,.08,mat(0x05060a,{roughness:.05,metalness:.9}),28);lens.rotation.x=Math.PI/2;lens.position.set(0,.02,.235);g.add(lens);
  const iris=M(new THREE.TorusGeometry(.072,.009,8,30),irisM,false);iris.position.set(0,.02,.28);g.add(iris);
  const blades=[];
  for(let i=0;i<8;i++){
    const bp=pivot(0,.02,.285);bp.rotation.z=i/8*TAU;g.add(bp);
    const b=NS(box(.05,.012,.004,mat(0x0b0d12,{roughness:.3,metalness:.8})));b.position.set(.045,0,0);b.userData.keep=1;bp.add(b);blades.push({bp,b});
  }
  g.add(sz(at(sph(.03,irisM,12,10),0,.02,.27),1,1,.6));
  g.add(sz(at(NS(sph(.02,black,8,8)),0,.02,.29),.35,1.3,.6));
  g.add(at(NS(sph(.008,emi(0xffffff,1.6),6,5)),.035,.055,.29));
  g.add(at(NS(sph(.014,recM,8,6)),.1,.16,.18));
  g.add(NS(taper([[-.09,.17,.08],[-.13,.3,.07],[-.11,.39,.12]],.006,.003,steel,10,5)));
  g.add(at(NS(sph(.011,recM,6,5)),-.11,.39,.12));
  /* coroa de olhos ao redor da lente */
  [[.155,.095,.17,.033],[-.155,.095,.17,.033],[.085,.17,.165,.027],[-.085,.17,.165,.027],[.19,.02,.13,.018],[-.19,.02,.13,.018],[.028,.195,.155,.015],[-.028,.195,.155,.015]].forEach(e=>{
    g.add(at(NS(sph(e[3]*1.3,black,10,8)),e[0]*.96,e[1]*.97,e[2]-.012));
    g.add(at(NS(sph(e[3]*.72,eyeM,10,8)),e[0],e[1],e[2]+e[3]*.55));
    ring(g,e[3]*1.12,e[3]*.24,dark,e[0],e[1],e[2]+e[3]*.35,'z');
  });
  /* quelíceras grossas com presas curvas e palpos */
  const fangs=[];
  for(const sx of [-1,1]){
    g.add(taper([[sx*.06,-.05,.17],[sx*.1,-.08,.25],[sx*.095,-.15,.29]],.058,.045,shell,8,10));
    const fp=pivot(sx*.095,-.15,.29);g.add(fp);
    fp.add(NS(sph(.046,joint,10,8)));
    ring(fp,.043,.008,steel,0,-.012,0,'y');
    fp.add(NS(taper([[0,-.02,.008],[sx*.018,-.11,.05],[sx*.004,-.19,.04],[-sx*.035,-.225,.005]],.033,.002,fang,16,8)));
    fp.add(NS(taper([[0,-.02,.008],[sx*.009,-.064,.03],[sx*.015,-.098,.045]],.037,.027,black,8,8)));
    fp.add(sz(at(NS(sph(.007,venom,6,5)),-sx*.0355,-.231,.005),1,1.5,1));
    for(let i=0;i<8;i++)fp.add(spike([sx*.035,-.005-i*.008,-.01+rnd()*.03],[sx,-.6,.2],.004,.04,hair,3));
    fangs.push({fp,sx});
    const pp=pivot(sx*.15,-.07,.17);g.add(pp);
    pp.add(NS(taper([[0,0,0],[sx*.07,.02,.09],[sx*.085,-.03,.17]],.026,.018,shell,8,7)));
    pp.add(at(NS(sph(.022,redW,8,6)),sx*.085,-.03,.17));
    pp.add(NS(taper([[sx*.085,-.03,.17],[sx*.07,-.12,.21],[sx*.045,-.17,.2]],.016,.002,dark,8,6)));
    for(let i=0;i<12;i++){const u=rnd();pp.add(spike([sx*(.02+u*.065),.01-u*.03,u*.17],[sx*rnd(),.6+rnd(),rnd()-.3],.004,.035,hair,3))}
  }
  /* chapéu de festa torto */
  const hatP=pivot(0,.33,-.02);hatP.rotation.z=-.12;g.add(hatP);
  hatP.add(at(cone(.075,.17,mat(0xffffff,{map:TEX.partyhat,roughness:.5}),16),0,0,0));
  hatP.add(at(sph(.024,mat(0xfff6d2),8,6),0,.095,0));
  ring(hatP,.072,.004,MAT.black,0,-.07,0,'y');
  /* pernas: coxa, fêmur blindado, tíbia, metatarso e garra */
  const legs=[];
  for(const sx of [-1,1]){
    for(let i=0;i<4;i++){
      const lp=pivot(sx*.17,.02,.14-i*.13);
      lp.rotation.y=(sx>0?0:Math.PI)+(sx>0?-1:1)*(.62-i*.34);
      g.add(lp);
      const L=i===0?1.08:i===3?1.02:.94,H=i===0?1.08:1;
      const A=[.08*L,.04,0],K=[.31*L,.34*H,0],C=[.57*L,.14*H,0],D=[.7*L,-.3,0],E=[.76*L,-.56,0];
      lp.add(sph(.048,joint,10,8));
      lp.add(taper([[0,0,0],[.04,.03,0],A],.042,.038,dark,4,8));
      lp.add(at(NS(sph(.042,redW,8,6)),A[0],A[1],0));
      lp.add(taper([A,[(A[0]+K[0])/2-.03,(A[1]+K[1])/2+.035,0],K],.047,.027,shell,10,9));
      piston(lp,[.05,.05,.04],[K[0]-.05,K[1]-.06,.034],.008);
      lp.add(at(sph(.043,joint,10,8),K[0],K[1],0));
      ring(lp,.043,.008,redW,K[0],K[1],0,'z');
      bolt(lp,K[0],K[1],.045,.012,'z');
      lp.add(taper([K,[(K[0]+C[0])/2+.02,(K[1]+C[1])/2+.035,0],C],.033,.022,shell,10,8));
      lp.add(at(sph(.03,joint,8,6),C[0],C[1],0));
      lp.add(taper([C,[(C[0]+D[0])/2+.025,(C[1]+D[1])/2,0],D],.024,.013,dark,10,7));
      lp.add(at(NS(sph(.018,redW,8,6)),D[0],D[1],0));
      lp.add(NS(taper([D,[D[0]+.05,(D[1]+E[1])/2,0],E],.013,.001,fang,8,6)));
      /* cerdas */
      [[A,K,11,.04],[K,C,8,.03],[C,D,9,.022]].forEach(([P,Q,n,r])=>{
        for(let k=0;k<n;k++){const u=(k+.5)/n,a=rnd()*TAU;
          lp.add(spike([lerp(P[0],Q[0],u),lerp(P[1],Q[1],u)+Math.cos(a)*r*.8,Math.sin(a)*r*.8],[.45,Math.cos(a),Math.sin(a)],.0042,.035+rnd()*.045,k%5?hair:hairB,3))}
      });
      legs.push({lp,sx,i,base:lp.rotation.y});
    }
  }
  const thread=M(new THREE.CylinderGeometry(.006,.006,1,5),mat(0xdedede,{roughness:.6}),false);
  scene.add(thread);
  const glow=glowSprite(0x43e0d0,.42,.45);glow.position.set(0,.02,.32);g.add(glow);
  fuse(g);finishModel(g);
  g.visible=false;thread.visible=false;
  return{
    group:g,thread,irisM,eyeM,parts:{legs,fangs,hatP},
    update(t,dt,p){
      const scr=p.scratch||0,sk=p.shock||0;
      legs.forEach(l=>{
        const front=l.i===0;
        l.lp.rotation.z=Math.sin(t*2.4+l.i*1.2+(l.sx>0?0:1.7))*.1+(front?scr*(Math.sin(t*16+l.sx)*.35+.4):0)+sk*(.5+Math.sin(t*45+l.i)*.25);
        l.lp.rotation.y=l.base+Math.sin(t*1.9+l.i)*.05*(l.sx>0?1:-1)+sk*Math.sin(t*38+l.i*2)*.12;
      });
      fangs.forEach(f=>{f.fp.rotation.x=-(.15+scr*.25*Math.abs(Math.sin(t*12))+sk*.5);f.fp.rotation.z=f.sx*(.12+sk*.3)});
      const ap=clamp(.45+scr*.35-sk*.3+Math.sin(t*1.5)*.06,.05,1);
      blades.forEach((b,i)=>{b.b.position.x=.02+ap*.045+(sk?Math.sin(t*50+i)*.01*sk:0)});
      irisM.emissiveIntensity=1.8*(.75+Math.sin(t*4)*.2)+scr*1.2+sk*(1.5+Math.random()*2);
      eyeM.emissiveIntensity=1*(.7+Math.sin(t*17)*.1)+sk*(1+Math.random()*3);
      recM.emissiveIntensity=Math.sin(t*3)>0?1.8:.25;
      hatP.rotation.z=-.12+Math.sin(t*1.7)*.03+Math.sin(t*44)*.1*sk;
      g.position.y=(p.baseY||0)+Math.sin(t*1.6)*.05;
      /* espasmos nas patas quando a câmera falha e glitch ao aparecer */
      if(!sk&&Math.random()<.01)legs[Math.floor(Math.random()*legs.length)].lp.rotation.z+=.35;
      glitchApply(g,p.glitch||0,t);
    }
  };
}
function rust2(){return mat(0xffffff,{map:TEX.rust,roughness:.45,metalness:.75})}
