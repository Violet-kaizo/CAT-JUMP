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
  g.fillStyle='#1d2431';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=32){g.fillStyle='#3fd0c1';g.fillRect(0,y,w,14);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,y,w,3);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y+12,w,2)}
  for(let i=0;i<10;i++){g.fillStyle='rgba(5,5,8,'+(.2+r()*.3)+')';g.beginPath();g.ellipse(r()*w,r()*h,5+r()*18,3+r()*10,r()*3,0,TAU);g.fill()}
  g.strokeStyle='rgba(235,235,235,.35)';g.lineWidth=1;for(let i=0;i<22;i++){const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+10,y+6,x+20,y-8,x+r()*40,y+r()*14);g.stroke()}
  speckle(g,w,h,400,.3);
},1,1);
TEX.partyhat=canvasTex(128,128,(g,w,h)=>{
  g.fillStyle='#ff6fa5';g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.85)';for(let i=-4;i<10;i++){g.beginPath();g.moveTo(i*20,0);g.lineTo(i*20+10,0);g.lineTo(i*20+60,h);g.lineTo(i*20+50,h);g.fill()}
  speckle(g,w,h,160,.25);
},1,1);

function buildTeia(){
  const g=new THREE.Group();
  const shell=mat(0xffffff,{map:TEX.carapace,roughness:.4,metalness:.5});
  const dark=mat(0x2c3340,{roughness:.4,metalness:.6}),steel=MAT.steel,joint=MAT.joint;
  const redW=mat(0xd83a3a,{roughness:.5});
  const eyeM=emi(0xff3b3b,2),irisM=emi(0x43e0d0,1.8),recM=emi(0xff2020,1.8);
  const body=sph(.22,shell,20,14);body.scale.set(1,.85,1.1);g.add(body);
  const plate=sph(.2,shell,16,10);plate.scale.set(1.05,.5,1.0);g.add(at(plate,0,.12,-.04));
  const abd=sph(.3,mat(0xffffff,{map:TEX.abdomen,roughness:.5}),20,14);abd.scale.set(1,.9,1.15);abd.position.set(0,.03,-.4);g.add(abd);
  /* escotilha de manutenção nas costas do abdômen */
  g.add(at(box(.18,.02,.14,rust2()),0,.3,-.4));
  [-.05,0,.05].forEach((x,i)=>g.add(at(NS(sph(.012,i===1?emi(0xff3b3b,1.6):emi(0x40ff70,1.4),6,5)),x,.318,-.44)));
  for(let i=0;i<3;i++){const sp=cone(.02,.07,steel,6);sp.rotation.x=-Math.PI/2-.4;g.add(at(NS(sp),(i-1)*.03,-.04,-.7))}
  /* caixa da lente */
  const rim=cyl(.15,.15,.07,steel,24);rim.rotation.x=Math.PI/2;rim.position.set(0,.02,.2);g.add(rim);
  const rim2=cyl(.13,.13,.04,dark,24);rim2.rotation.x=Math.PI/2;rim2.position.set(0,.02,.245);g.add(rim2);
  for(let i=0;i<10;i++){const a=i/10*TAU;bolt(g,Math.cos(a)*.14,.02+Math.sin(a)*.14,.238,.011,'z')}
  ring(g,.11,.01,steel,0,.02,.27,'z');ring(g,.085,.008,MAT.joint,0,.02,.275,'z');
  const lens=cyl(.1,.1,.08,mat(0x05060a,{roughness:.05,metalness:.9}),24);lens.rotation.x=Math.PI/2;lens.position.set(0,.02,.235);g.add(lens);
  const iris=M(new THREE.TorusGeometry(.075,.01,8,24),irisM,false);iris.position.set(0,.02,.28);g.add(iris);
  /* lâminas da íris (abrem e fecham) */
  const blades=[];
  for(let i=0;i<8;i++){
    const bp=pivot(0,.02,.285);bp.rotation.z=i/8*TAU;g.add(bp);
    const b=NS(box(.05,.012,.004,mat(0x0b0d12,{roughness:.3,metalness:.8})));b.position.set(.045,0,0);bp.add(b);blades.push({bp,b});
  }
  const pupil=sph(.028,mat(0x6ff7ea,{roughness:.1,metalness:.5}),10,8);pupil.position.set(0,.02,.272);g.add(pupil);
  const flare=NS(sph(.012,emi(0xffffff,2),6,5));flare.position.set(.04,.06,.29);g.add(flare);
  const rec=NS(sph(.016,recM,8,6));rec.position.set(.1,.15,.2);g.add(rec);
  g.add(at(NS(cyl(.004,.004,.22,steel,4)),-.1,.24,.1));
  g.add(at(NS(sph(.01,recM,6,5)),-.1,.35,.1));
  /* olhos: 2 grandes e 6 pequenos */
  [[.12,.14,.16],[-.12,.14,.16],[.07,.2,.14],[-.07,.2,.14]].forEach(e=>g.add(at(sph(.022,eyeM,8,6),e[0],e[1],e[2])));
  [[.16,.1,.12],[-.16,.1,.12],[.03,.22,.12],[-.03,.22,.12],[.1,.19,.1],[-.1,.19,.1]].forEach(e=>g.add(at(NS(sph(.011,eyeM,6,5)),e[0],e[1],e[2])));
  /* presas e palpos */
  const fangs=[];
  for(const sx of [-1,1]){
    const fp=pivot(sx*.07,-.1,.22);g.add(fp);
    fp.add(NS(sph(.032,joint,8,6)));
    const fc=cone(.022,.17,mat(0xefe7d0,{roughness:.3}),8);fc.rotation.x=Math.PI-.2;fp.add(NS(at(fc,0,-.1,.03)));
    fp.add(NS(at(cyl(.02,.025,.06,steel,6),0,-.025,.01)));
    fangs.push({fp,sx});
    const pp=pivot(sx*.13,-.06,.2);g.add(pp);
    NS(limb(pp,[0,0,0],[sx*.04,-.06,.07],.012,steel,5));pp.add(at(NS(sph(.016,joint,6,5)),sx*.04,-.06,.07));
  }
  /* chapéu de festa torto, com elástico */
  const hatP=pivot(0,.3,.02);hatP.rotation.z=-.12;g.add(hatP);
  hatP.add(at(cone(.1,.22,mat(0xffffff,{map:TEX.partyhat,roughness:.5}),14),0,0,0));
  hatP.add(at(sph(.03,mat(0xfff6d2),8,6),0,.13,0));
  ring(hatP,.09,.004,MAT.black,0,-.09,0,'y');
  /* pernas: ancas, fêmur com pistão, joelho com mola, tíbia com cerdas e ponta farpada */
  const legs=[];
  for(const sx of [-1,1]){
    for(let i=0;i<4;i++){
      const lp=pivot(sx*.17,.02,.14-i*.13);
      lp.rotation.y=(sx>0?0:Math.PI)+(sx>0?-1:1)*(.62-i*.34);
      g.add(lp);
      lp.add(sph(.04,joint,8,6));
      ring(lp,.04,.008,steel,0,0,0,'y');
      limb(lp,[0,0,0],[.28,.3,0],.026,shell,8);
      piston(lp,[.03,.04,.03],[.24,.28,.03],.009);
      lp.add(at(sph(.036,joint,8,6),.28,.3,0));
      bolt(lp,.28,.3,.036,.01,'z');
      limb(lp,[.28,.3,0],[.6,-.1,0],.02,dark,7);
      for(let k=0;k<4;k++)ring(lp,.024,.006,steel,.33+k*.06,.24-k*.075,0,'z').rotation.z=-.7;
      lp.add(at(sph(.026,joint,8,6),.6,-.1,0));
      limb(lp,[.6,-.1,0],[.72,-.5,0],.014,steel,6);
      const tip=cone(.012,.07,steel,5);tip.rotation.z=.28;lp.add(NS(at(tip,.735,-.55,0)));
      for(let k=0;k<3;k++){const bs=cone(.004,.04,MAT.black,4);bs.rotation.z=-1.3;lp.add(NS(at(bs,.64+k*.025,-.2-k*.1,.014)))}
      legs.push({lp,sx,i,base:lp.rotation.y});
    }
  }
  const thread=M(new THREE.CylinderGeometry(.006,.006,1,5),mat(0xdedede,{roughness:.6}),false);
  scene.add(thread);
  const glow=glowSprite(0x43e0d0,.6,.55);glow.position.set(0,.02,.3);g.add(glow);
  finishModel(g);
  g.visible=false;thread.visible=false;
  return{
    group:g,thread,irisM,eyeM,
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
      eyeM.emissiveIntensity=2*(.7+Math.sin(t*17)*.1)+sk*(1+Math.random()*3);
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
