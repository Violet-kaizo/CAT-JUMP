/* ===== polimento extra dos modelos ===== */
(function(){
const black=mat(0x0a0608,{roughness:.25}),brass=mat(0xc9a24a,{roughness:.3,metalness:.85}),iron=mat(0x9aa0aa,{roughness:.3,metalness:.85}),lace=mat(0xf2e8d8,{roughness:.85});
const add=(p,o,x,y,z)=>{o.position.set(x,y,z);p.add(o);return o};
const torus=(R,r,m,arc)=>M(new THREE.TorusGeometry(R,r,8,30,arc||TAU),m);
const find=k=>ALL_MODELS.filter(m=>m&&m.kind===k);

/* Convidados: órbitas fundas, cílios, porcelana quebrada mostrando as engrenagens, saia em camadas */
find('convidado').forEach(m=>{
  const h=m.head,g=m.group,k=m.k,ribbon=mat([0x6a1030,0x102c60,0x6a4408][k],{roughness:.5}),crack=mat(0x241410,{roughness:.8});
  for(const s of[-1,1]){
    add(h,torus(.056,.0055,crack),s*.07,.035,.172).scale.y=1.28;
    const br=add(h,torus(.052,.006,black,Math.PI*.6),s*.07,.085,.182);br.rotation.z=Math.PI*.2+s*.18;
    for(let i=0;i<3;i++){const l=box(.005,.036,.005,black);l.rotation.z=-s*(.7+i*.35);add(h,l,s*(.12+i*.004),.062-i*.03,.168)}
  }
  /* caco que falta: buraco escuro com engrenagem dentro */
  const side=k===1?-1:1,hole=add(h,KIT.ball(.062,black,1,1.15,.4),side*.11,.135,.13);hole.rotation.y=side*.6;
  const gr=new THREE.Group();add(h,gr,side*.12,.135,.156);gr.rotation.y=side*.6;
  gr.add(torus(.022,.008,brass));for(let i=0;i<8;i++){const a=i/8*TAU,t=box(.01,.016,.008,brass);t.rotation.z=a;add(gr,t,-Math.sin(a)*.033,Math.cos(a)*.033,0)}
  for(let i=0;i<7;i++){const a=i/7*TAU,sh=M(new THREE.ConeGeometry(.016,.035,3),lace);sh.rotation.z=a+Math.PI;add(gr,sh,-Math.sin(a)*.06,Math.cos(a)*.066,-.004)}
  /* juntas de boneca no pescoço, ombros e saia */
  add(g,torus(.056,.009,brass),0,1.49,0).rotation.x=Math.PI/2;
  for(const[y,r]of[[.56,.338],[.74,.247]]){add(g,torus(r,.011,lace),0,y,0).rotation.x=Math.PI/2;
    for(let i=0;i<20;i++){const a=(i+.5)/20*TAU;add(g,sph(.014,lace,7,6),Math.cos(a)*r,y-.022,Math.sin(a)*r)}}
  for(const s of[-1,1])add(g,KIT.ball(.035,ribbon,1.3,.7,.5),s*.035,1.4,.155).rotation.z=s*.5;
  add(g,sph(.018,brass,8,6),0,1.4,.168);
});

/* Maestro: cabeça maior (o rosto aparece), bigode encerado, monóculo, dragonas e casaca bordada */
find('maestro').forEach(m=>{
  const h=m.head,b=m.parts.body;h.scale.setScalar(1.2);
  for(const s of[-1,1])h.add(KIT.tube([[s*.006,-.052,.165],[s*.05,-.066,.168],[s*.1,-.045,.155],[s*.108,-.012,.148]],.0075,black,16,6));
  add(h,torus(.043,.006,brass),.052,.035,.158);
  h.add(KIT.tube([[.092,.02,.158],[.14,-.06,.165],[.12,-.2,.17]],.0028,brass,12,4));
  for(const s of[-1,1]){
    add(b,KIT.ball(.085,brass,1.35,.45,1),s*.27,1.985,0);
    for(let i=0;i<7;i++)add(b,cyl(.006,.009,.09,brass,5),s*(.19+i*.028),1.925,.05+Math.sin(i/6*Math.PI)*.02);
    for(let i=0;i<4;i++){const y=1.84-i*.11;b.add(KIT.tube([[s*.035,y,.243-i*.024],[s*.095,y+.012,.228-i*.024],[s*.135,y+.038,.19-i*.022]],.0055,brass,10,5))}
  }
});

const AG=find('agulha')[0],XE=find('xereta')[0],MO=find('mola')[0];

/* Agulha: alfinetes, remendos costurados e barra de renda na saia */
(function(){
  const h=AG.head,pinC=[0xd83a3a,0x3a7ac8,0xe8c34a,0x3aa86a].map(c=>mat(c,{roughness:.25}));
  for(let i=0;i<9;i++){const a=-1.2+i*.3,d=new THREE.Vector3(Math.sin(a),.75+((i*7)%3)*.15,-.15+((i*5)%4)*.08).normalize(),p=new THREE.Group();
    p.position.set(0,.14,-.02).addScaledVector(d,.2);p.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);h.add(p);
    add(p,cyl(.004,.004,.14,iron,5),0,.07,0);add(p,sph(.018,pinC[i%4],8,6),0,.145,0)}
  for(const s of[-1,1])for(let i=0;i<3;i++){const l=box(.004,.022,.004,black);l.rotation.z=s*(.5-i*.35);add(h,l,-.085+s*.075,.1+i*.004,.19)}
  add(h,torus(.079,.008,brass),-.085,.04,.205);
})();

/* Bolinhão: pescoço erguido (cara à mostra), remendos, rebites e a coroa menos estourada */
(function(){
  const P=BOLINHAO.parts,neck=BOLINHAO.head.parent,sp=P.spine;neck.position.set(0,1.3,.3);
  const pano=mat(0x6d4a3a,{roughness:.95}),fio=mat(0xe8dcc0,{roughness:.8});
  const patch=(p,x,y,z,w,hh,ry,rz)=>{const q=new THREE.Group();add(p,q,x,y,z);q.rotation.set(0,ry,rz);q.add(box(w,hh,.025,pano));
    for(let i=-2;i<=2;i++){for(const s of[-1,1]){const a=box(.014,.055,.012,fio);a.rotation.z=.25;add(q,a,i*w/5,s*hh/2,.016);const c=box(.055,.014,.012,fio);c.rotation.z=.25;add(q,c,s*w/2,i*hh/5,.016)}}};
  patch(sp,-.45,.8,.36,.22,.2,-.8,.2);patch(sp,.4,.2,.42,.18,.2,.7,-.3);
  for(let i=0;i<14;i++){const a=-1.3+i*.2;add(P.spine,sph(.022,iron,8,6),Math.sin(a)*.44,1.14,Math.cos(a)*.2+.3)}
  const bh=BOLINHAO.head;
  for(const s of[-1,1]){add(bh,torus(.104,.013,pano),s*.17,.22,.33);
    for(let i=0;i<3;i++)bh.add(KIT.tube([[s*.1,-.01+i*.028,.6],[s*.25,.02+i*.04,.62],[s*.4,-.03+i*.06,.52]],.0035,fio,10,4))}
})();

/* Xereta e Mola: rebites e cravos de latão */
for(let i=0;i<10;i++){const a=i/10*TAU;add(XE.head,sph(.014,brass,7,6),Math.cos(a)*.11,.16+Math.sin(a)*.02,Math.sin(a)*.11)}
for(let i=0;i<12;i++){const a=i/12*TAU;add(MO.head,sph(.03,i%2?brass:lace,8,6),Math.cos(a)*.15,-.17,Math.sin(a)*.14)}

/* texturas nítidas de lado */
ALL_MODELS.forEach(m=>m.group.traverse(o=>{const t=o.material&&o.material.map;if(t&&t.anisotropy<4){t.anisotropy=4;t.needsUpdate=true}}));
})();
