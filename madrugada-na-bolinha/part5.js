/* ---------- registro dos animatrônicos e posições ---------- */
const JORJAO=buildJorjao(), QUEIJO=buildQueijinho(), TEIA=buildTeia();
scene.add(JORJAO.group);scene.add(QUEIJO.group);scene.add(TEIA.group);
const ELASTICO=buildElastico(), RETALHO=buildRetalho(), LUME=buildLume(), BOLINHAO=buildBolinhao();
[ELASTICO,RETALHO,LUME,BOLINHAO].forEach(m=>{m.group.visible=false;scene.add(m.group)});
const J_NODES=[
  {p:[-60,.5,-3.7],ry:0,room:'palco'},
  {p:[-58.2,0,1.2],ry:Math.PI/2+.3,room:'salão'},
  {p:[-60.6,0,29.2],ry:-.6,room:'cozinha'},
  {p:[-9.2,0,-1.0],ry:Math.PI/2,room:'corredor'},
  {p:[-6.2,0,-1.0],ry:Math.PI/2,room:'corredor'},
  {p:[-3.95,0,-0.95],ry:Math.PI/2,room:'porta'}
];
const Q_DUCT={x:3.78,y:1.72,z:-.7,ry:-Math.PI/2};
function placeJorjao(n){
  const nd=J_NODES[n];
  JORJAO.group.position.set(nd.p[0],nd.p[1],nd.p[2]);
  JORJAO.group.rotation.y=nd.ry;
}
function placeTeia(i){
  if(i<0){TEIA.group.visible=false;TEIA.thread.visible=false;return}
  const c=CAMS[i];
  TEIA.group.position.set(c.lens[0],c.lens[1],c.lens[2]);
  TEIA.group.userData.y0=c.lens[1];
  TEIA.group.lookAt(c.pos[0],c.pos[1],c.pos[2]);
  TEIA.group.visible=true;
  const top=c.lens[1]+.3,len=Math.max(.2,c.ceil-top);
  TEIA.thread.scale.set(1,len,1);
  TEIA.thread.position.set(c.lens[0],top+len/2,c.lens[2]);
  TEIA.thread.visible=true;
}
