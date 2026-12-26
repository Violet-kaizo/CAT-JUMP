/* ===== Minigames de fim de noite: 5 jogos diferentes, cada um com um segredo que vale um bolo =====
   MINI.play(n,cb): n=0..4. MINI.ending(kind,cb): 'normal' | 'unlock' | 'true'. Substitui o stub de part6d.
   Os personagens dos minigames são "fotos" tiradas dos próprios modelos 3D. */
(function(){
let root=null,cv=null,cx=null,tm=null,M=null,cbEnd=null,manual=false,keys={},S_=1,W=360,H=360,TOP=60;
const R=mulberry(4321);

/* ---------- fotos dos personagens 3D ---------- */
const SNAP={};
const MODEL={jorjao:()=>JORJAO,queijo:()=>QUEIJO,teia:()=>TEIA,bolinhao:()=>BOLINHAO,agulha:()=>JUMP_DEF.agulha.m(),xereta:()=>JUMP_DEF.xereta.m(),mola:()=>JUMP_DEF.mola.m(),maestro:()=>JUMP_DEF.maestro.m(),convidado:()=>JUMP_DEF.convidado.m(),dono:()=>JUMP_DEF.dono.m()};
function snap(key,head){
  const id=key+(head?'h':'f');if(SNAP[id])return SNAP[id];
  const out=document.createElement('canvas');out.width=out.height=192;let g=null,keep=null;
  try{
    const m=MODEL[key]();g=m.group;const T=THREE,sc=new T.Scene();
    sc.add(new T.HemisphereLight(0xb0a8e0,0x3a2a20,.85));
    const k=new T.DirectionalLight(0xffe4c4,1.05);k.position.set(-3,4,5);sc.add(k);const f=new T.DirectionalLight(0x7a92ff,.8);f.position.set(4,2,-3);sc.add(f);
    keep={par:g.parent,vis:g.visible,p:g.position.clone(),r:g.rotation.clone(),s:g.scale.clone()};
    sc.add(g);g.visible=true;g.position.set(0,0,0);g.rotation.set(0,.22,0);g.scale.set(1,1,1);
    try{m.update(2,.05,key==='mola'?{open:1,ext:.6}:{})}catch(e){}
    sc.updateMatrixWorld(true);
    const box=new T.Box3(),b=new T.Box3(),add=root_=>root_.traverse(o=>{if(!o.isMesh||(o.material&&o.material.depthWrite===false))return;for(let p=o;p;p=p.parent)if(!p.visible)return;b.setFromObject(o);if(isFinite(b.min.x))box.union(b)});
    add(head&&m.head?m.head:g);
    const c=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()),cam=new T.PerspectiveCamera(26,1,.05,60),half=Math.max(sz.x,sz.y)/2*(head?1.04:1.02);
    cam.position.set(c.x,c.y+half*.15,c.z+half/Math.tan(13*Math.PI/180)+sz.z/2);cam.lookAt(c);
    const N=384,rt=new T.WebGLRenderTarget(N,N);rt.texture.encoding=T.sRGBEncoding;
    const prev=renderer.getRenderTarget(),cc=renderer.getClearColor(new T.Color()).getHex(),ca=renderer.getClearAlpha();
    renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(sc,cam);
    const buf=new Uint8Array(N*N*4);renderer.readRenderTargetPixels(rt,0,0,N,N,buf);
    renderer.setRenderTarget(prev);renderer.setClearColor(cc,ca);rt.dispose();
    const tmp=document.createElement('canvas');tmp.width=tmp.height=N;const tg=tmp.getContext('2d'),im=tg.createImageData(N,N);
    for(let y=0;y<N;y++)im.data.set(buf.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);
    tg.putImageData(im,0,0);out.getContext('2d').drawImage(tmp,0,0,192,192);
    SNAP[id]=out;
  }catch(e){const c=out.getContext('2d');c.fillStyle='#c8b8e0';c.beginPath();c.arc(96,96,70,0,7);c.fill();c.fillStyle='#160a14';c.beginPath();c.arc(72,80,12,0,7);c.arc(120,80,12,0,7);c.fill()}
  if(g&&keep){if(keep.par)keep.par.add(g);else g.parent&&g.parent.remove(g);g.visible=keep.vis;g.position.copy(keep.p);g.rotation.copy(keep.r);g.scale.copy(keep.s)}
  return out;
}

/* ---------- desenho ---------- */
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const circ=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const txt=(c,s,x,y,px,col,al)=>{c.font='700 '+px+'px system-ui,sans-serif';c.textAlign=al||'center';c.textBaseline='middle';c.lineWidth=px*.22;c.strokeStyle='rgba(0,0,0,.75)';c.lineJoin='round';c.strokeText(s,x,y);c.fillStyle=col||'#fff';c.fillText(s,x,y)};
const spr=(c,img,x,y,s,rot,sx,sy)=>{c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(sx||1,sy||1);c.drawImage(img,-s/2,-s/2,s,s);c.restore()};
function bg(c,a,b){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)}
function cake(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle='#8a4a2a';rr(c,-22,-6,44,22,4);c.fill();c.fillStyle='#f6c8d8';rr(c,-24,-14,48,12,6);c.fill();for(let i=0;i<5;i++)circ(c,-18+i*9,-2,4,'#f6c8d8');
  c.fillStyle='#fff3c8';c.fillRect(-2,-28,4,15);circ(c,0,-32,4+Math.sin(M?M.t*14:0),'#ffb030');circ(c,-12,-15,4,'#d81a3a');circ(c,12,-15,4,'#d81a3a');c.restore();
}
function hearts(c,n,max,x,y){for(let i=0;i<max;i++){const X=x+i*20;c.fillStyle=i<n?'#ff4a6a':'rgba(255,255,255,.18)';c.beginPath();c.moveTo(X,y+5);c.bezierCurveTo(X-12,y-4,X-6,y-12,X,y-4);c.bezierCurveTo(X+6,y-12,X+12,y-4,X,y+5);c.fill()}}
function burst(x,y,col,n){for(let i=0;i<(n||14);i++){const a=R()*TAU,v=40+R()*170;M.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,l:.5+R()*.35,col,r:2+R()*3})}}
const pop=(s,x,y,col)=>M.pops.push({s,x,y,col,l:.8});
const sfx=(f,d,o)=>{try{tone(f,d||.1,o)}catch(e){}};
const good=()=>{sfx(660,.08,{type:'triangle',gain:.12});sfx(990,.12,{type:'triangle',gain:.1,delay:.06})};
const bad=()=>sfx(110,.25,{type:'sawtooth',gain:.14});

/* segredo encontrado: dá o bolo e mostra a festa */
function found(x,y){
  if(M.got)return;M.got=true;const novo=giveCake(M.n);M.cakeFx={x,y,t:0};
  burst(x,y,'#ffe27a',30);burst(x,y,'#ff7ab0',20);
  [523,659,784,1047].forEach((f,i)=>sfx(f,.3,{type:'triangle',gain:.12,delay:i*.11}));
  pop(novo?'BOLO SECRETO!':'Você já tinha este bolo',W/2,H*.3,'#ffe27a');
}

/* =================== 1. PIZZA NO RITMO =================== */
const RITMO={title:'Pizza no Ritmo',who:'Jorjão',
  goal:'Toque na faixa quando o ingrediente passar na linha. Acerte 18.',hint:'Só ingrediente vira pizza… será?',
  init(){const notes=[];let lane=1;for(let i=0;i<30;i++){lane=(lane+1+(R()*2|0))%3;const candle=i===11||i===22;notes.push({t:2+i*.62,lane,kind:candle?3:lane,hit:0})}
    return{notes,t:0,hits:0,miss:0,candles:0,flash:[0,0,0],beat:0,dance:0,tops:[]}},
  geo(){const lw=Math.min(104,(W-24)/3),x0=W/2-lw*1.5,hy=H-82;return{lw,x0,hy}},
  update(g,dt){
    g.t+=dt;g.dance=Math.max(0,g.dance-dt*3);for(let i=0;i<3;i++)g.flash[i]=Math.max(0,g.flash[i]-dt*4);
    const b=Math.floor(g.t/.62);if(b!==g.beat){g.beat=b;sfx(70,.09,{type:'sine',gain:.1})}
    for(const n of g.notes)if(!n.hit&&g.t>n.t+.2){n.hit=-1;if(n.kind!==3){g.miss++;bad()}}
    if(g.miss>=7)lose();else if(g.notes.every(n=>n.hit))(g.hits>=18?win:lose)();
  },
  tap(g,lane){
    g.flash[lane]=1;const{lw,x0,hy}=this.geo();let best=null,bd=.17;
    for(const n of g.notes)if(!n.hit&&n.lane===lane&&Math.abs(n.t-g.t)<bd){best=n;bd=Math.abs(n.t-g.t)}
    if(!best)return;best.hit=1;const x=x0+lw*(lane+.5);g.dance=1;
    if(best.kind===3){g.candles++;burst(x,hy,'#ffd23f',18);pop(g.candles+'/2 ✨',x,hy-40,'#ffd23f');good();if(g.candles===2)found(x,hy-30)}
    else{g.hits++;g.tops.push({a:R()*TAU,r:Math.sqrt(R()),k:best.kind});good();burst(x,hy,['#e0342a','#ffd23f','#b8283a'][best.kind],10);pop(bd<.07?'PERFEITO':'BOA',x,hy-36,bd<.07?'#7affc0':'#fff')}
  },
  down(g,x){const{lw,x0}=this.geo();this.tap(g,clamp(Math.floor((x-x0)/lw),0,2))},
  key(g,k){const i={ArrowLeft:0,ArrowDown:1,ArrowRight:2,KeyA:0,KeyS:1,KeyD:2,Digit1:0,Digit2:1,Digit3:2}[k];if(i!==undefined)this.tap(g,i)},
  item(c,k,x,y,r){
    if(k===0){circ(c,x,y,r,'#e0342a');circ(c,x-r*.3,y-r*.3,r*.22,'#ff8a7a');c.fillStyle='#2a8a3a';for(let i=0;i<5;i++){c.beginPath();c.ellipse(x+Math.cos(i*1.26)*r*.3,y-r*.8+Math.sin(i*1.26)*r*.15,r*.3,r*.11,i*1.26,0,TAU);c.fill()}}
    else if(k===1){c.fillStyle='#ffd23f';c.beginPath();c.moveTo(x-r,y+r*.7);c.lineTo(x+r,y+r*.7);c.lineTo(x+r,y-r*.2);c.lineTo(x-r,y-r*.8);c.closePath();c.fill();circ(c,x-r*.3,y+r*.2,r*.18,'#d89a10');circ(c,x+r*.45,y+r*.35,r*.14,'#d89a10')}
    else if(k===2){circ(c,x,y,r,'#a8202e');circ(c,x,y,r*.8,'#c8363e');for(const[a,b]of[[-.3,-.25],[.35,0],[-.1,.4],[.2,-.45]])circ(c,x+a*r,y+b*r,r*.13,'#f0a0a0')}
    else{c.fillStyle='#f4f0ff';c.fillRect(x-r*.3,y-r*.4,r*.6,r*1.4);c.fillStyle='#ff5a9a';for(let i=0;i<3;i++)c.fillRect(x-r*.3,y-r*.2+i*r*.4,r*.6,r*.15);circ(c,x,y-r*.75,r*.32+Math.sin(M.t*18)*1.5,'#ffa020');circ(c,x,y-r*.68,r*.16,'#fff2a0')}
  },
  draw(c,g){
    bg(c,'#2a1030','#5a1e22');const{lw,x0,hy}=this.geo();
    for(let i=0;i<14;i++){c.fillStyle='rgba(255,200,120,'+(.05+.04*Math.sin(g.t*5+i))+')';c.beginPath();c.arc((i*97)%W,(i*53+g.t*14)%H,18+(i%3)*9,0,TAU);c.fill()}
    for(let i=0;i<3;i++){c.fillStyle='rgba(0,0,0,'+(.34-g.flash[i]*.2)+')';rr(c,x0+i*lw+3,TOP,lw-6,H-TOP-8,14);c.fill();
      c.strokeStyle=['#ff6a5a','#ffd23f','#ff7ab0'][i];c.lineWidth=3+g.flash[i]*4;c.beginPath();c.arc(x0+lw*(i+.5),hy,25+g.flash[i]*5,0,TAU);c.stroke();this.item(c,i,x0+lw*(i+.5),H-32,13)}
    c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x0,hy-1.5,lw*3,3);
    const v=(hy-TOP)/1.7;for(const n of g.notes){if(n.hit)continue;const y=hy-(n.t-g.t)*v;if(y<TOP-20||y>H)continue;this.item(c,n.kind,x0+lw*(n.lane+.5),y,19)}
    const side=x0>110;
    if(side){const px=x0/2,py=H*.62;circ(c,px,py,Math.min(58,x0*.42),'#e8b060');circ(c,px,py,Math.min(50,x0*.36),'#c83a22');circ(c,px,py,Math.min(46,x0*.33),'#ffd86a');
      for(const q of g.tops)this.item(c,q.k,px+Math.cos(q.a)*q.r*Math.min(36,x0*.26),py+Math.sin(q.a)*q.r*Math.min(36,x0*.26),7)}
    const js=side?Math.min(150,W-x0-lw*3):74,jx=side?W-(W-x0-lw*3)/2:W-42,jy=side?H*.5:TOP+56;
    spr(c,snap('jorjao',true),jx,jy-g.dance*10,js,Math.sin(g.t*TAU/1.24)*.14,1+g.dance*.06,1-g.dance*.05);
    txt(c,g.hits+'/18',x0+lw*1.5,TOP+16,20,'#ffe27a');hearts(c,Math.max(0,7-g.miss),7,x0+lw*1.5-60,TOP+40);
  }};

/* =================== 2. MEMÓRIA DA TEIA =================== */
const FACES=['jorjao','queijo','teia','bolinhao','agulha','mola'];
const MEMO={title:'Memória da Teia',who:'Teia',
  goal:'Ache os 6 pares antes do tempo acabar.',hint:'Alguém está pendurado vendo você jogar.',
  init(){const d=[];for(let i=0;i<6;i++)d.push(i,i);for(let i=d.length-1;i>0;i--){const j=R()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}
    FACES.forEach(f=>snap(f,true));
    return{cards:d.map(f=>({f,k:0,up:false,ok:false,wob:0})),open:[],wait:0,t:0,left:80,pairs:0,pokes:0,poke:0,drop:0}},
  geo(){const cols=W>H?4:3,rows=12/cols,side=W>H?96:0,aw=W-24-side,ah=H-TOP-(W>H?18:96),cw=Math.min(aw/cols,ah/rows*.82,104),ch=cw/.82;
    return{cols,cw,ch,x0:(W-side-cw*cols)/2,y0:TOP+(W>H?12:82)+Math.max(0,(ah-ch*rows)/2),side}},
  spider(g){const G=this.geo(),len=(W>H?H*.34:42)+Math.sin(g.t*1.3)*6,a=Math.sin(g.t*1.9)*.16,ax=W>H?W-52:W-46,ay=W>H?TOP-10:TOP-4;return{ax,ay,x:ax+Math.sin(a)*len,y:ay+Math.cos(a)*len}},
  update(g,dt){
    g.t+=dt;g.left-=dt;g.poke=Math.max(0,g.poke-dt*3);if(g.drop>0)g.drop+=dt;
    for(const q of g.cards){q.k=clamp(q.k+(q.up||q.ok?dt:-dt)*6,0,1);q.wob=Math.max(0,q.wob-dt*2.5)}
    if(g.wait>0){g.wait-=dt;if(g.wait<=0){g.open.forEach(q=>q.up=false);g.open=[]}}
    if(g.pairs===6&&g.cards.every(q=>q.k>=1)){g.end=(g.end||0)+dt;if(g.end>.6)win()}else if(g.left<=0)lose();
  },
  flip(g,i){const q=g.cards[i];if(!q||q.up||q.ok||g.wait>0||g.pairs===6)return;q.up=true;g.open.push(q);sfx(420+g.open.length*120,.07,{type:'square',gain:.06});
    if(g.open.length===2){const[a,b]=g.open;if(a.f===b.f){a.ok=b.ok=true;a.wob=b.wob=1;g.open=[];g.pairs++;good();const G=this.geo();[a,b].forEach(z=>{const j=g.cards.indexOf(z);burst(G.x0+(j%G.cols+.5)*G.cw,G.y0+(Math.floor(j/G.cols)+.5)*G.ch,'#b08aff',12)})}else g.wait=.8}},
  down(g,x,y){const s=this.spider(g);
    if(Math.hypot(x-s.x,y-s.y)<30&&!M.got){g.pokes++;g.poke=1;sfx(1400-g.pokes*200,.09,{type:'square',gain:.07});if(g.pokes>=3){g.drop=.001;found(s.x,s.y+26)}return}
    const G=this.geo(),cxx=Math.floor((x-G.x0)/G.cw),cy=Math.floor((y-G.y0)/G.ch);if(cxx>=0&&cxx<G.cols&&cy>=0&&cy*G.cols+cxx<12)this.flip(g,cy*G.cols+cxx)},
  key(){},
  draw(c,g){
    bg(c,'#150f28','#2a1640');const G=this.geo();
    c.strokeStyle='rgba(220,200,255,.13)';c.lineWidth=1;for(const[ox,oy]of[[0,0],[W,H]]){for(let i=0;i<8;i++){const a=i/7*Math.PI/2+(ox?Math.PI:0);c.beginPath();c.moveTo(ox,oy);c.lineTo(ox+Math.cos(a)*260,oy+Math.sin(a)*260);c.stroke()}for(let r=45;r<260;r+=38){c.beginPath();c.arc(ox,oy,r,ox?Math.PI:0,(ox?Math.PI:0)+Math.PI/2);c.stroke()}}
    g.cards.forEach((q,i)=>{const x=G.x0+(i%G.cols+.5)*G.cw,y=G.y0+(Math.floor(i/G.cols)+.5)*G.ch,w=G.cw-8,h=G.ch-8,sx=Math.abs(1-2*q.k),face=q.k>.5;
      c.save();c.translate(x,y+Math.sin(g.t*2+i)*1.2);c.scale(Math.max(.04,sx)*(1+q.wob*.1),1+q.wob*.1);c.rotate(Math.sin(q.wob*18)*q.wob*.08);
      c.fillStyle='rgba(0,0,0,.4)';rr(c,-w/2+3,-h/2+5,w,h,10);c.fill();
      const gr=c.createLinearGradient(0,-h/2,0,h/2);if(face){gr.addColorStop(0,q.ok?'#d8ffe8':'#fff4dc');gr.addColorStop(1,q.ok?'#7ad8a8':'#d8b8e8')}else{gr.addColorStop(0,'#6a4ab0');gr.addColorStop(1,'#342060')}
      c.fillStyle=gr;rr(c,-w/2,-h/2,w,h,10);c.fill();c.strokeStyle=q.ok?'#2aa86a':'#e8c86a';c.lineWidth=2.5;c.stroke();
      if(face)c.drawImage(snap(FACES[q.f],true),-w*.48,-w*.48,w*.96,w*.96);
      else{c.strokeStyle='rgba(255,230,180,.55)';c.lineWidth=1.4;for(let k=0;k<8;k++){const a=k/8*TAU;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*w*.38,Math.sin(a)*w*.38);c.stroke()}for(const r of[.14,.26,.36]){c.beginPath();for(let k=0;k<=8;k++){const a=k/8*TAU;c.lineTo(Math.cos(a)*w*r,Math.sin(a)*w*r)}c.stroke()}}
      c.restore()});
    const s=this.spider(g),fall=g.drop>0?g.drop*g.drop*500:0;
    c.strokeStyle='rgba(235,230,255,.8)';c.lineWidth=1.2;c.beginPath();c.moveTo(s.ax,s.ay);c.lineTo(s.x,s.y);c.stroke();
    spr(c,snap('teia',false),s.x+(g.poke?Math.sin(g.t*60)*g.poke*5:0),s.y+4,62,Math.sin(g.t*3)*.12);
    if(g.drop>0&&fall<H)cake(c,s.x,s.y+24+fall,.8);
    txt(c,'Pares '+g.pairs+'/6',16,TOP+16,17,'#e8d8ff','left');txt(c,Math.max(0,Math.ceil(g.left))+' s',16,TOP+40,17,g.left<15?'#ff8a7a':'#ffe27a','left');
  }};

/* =================== 3. MARTELO NA OFICINA =================== */
const BADS=['agulha','xereta','mola'];
const MART={title:'Martelo na Oficina',who:'Oficina',
  goal:'Bata na Agulha, na Xereta e no Mola. Poupe as bonecas.',hint:'Uma das caixas nunca abre.',
  init(){BADS.concat('convidado').forEach(f=>snap(f,true));return{holes:Array.from({length:9},()=>({who:null,t:0,up:0,hit:0,sq:0})),t:0,next:.8,score:0,lives:3,left:45,knock:0,shk:0,hammer:null,open:0}},
  geo(){const s=Math.min((W-20)/3,(H-TOP-40)/3,120);return{s,x0:W/2-s*1.5,y0:TOP+34+Math.max(0,(H-TOP-40-s*3)/2)}},
  update(g,dt){
    g.t+=dt;g.left-=dt;g.next-=dt;g.shk=Math.max(0,g.shk-dt*3);if(g.open)g.open=Math.min(1,g.open+dt*3);if(g.hammer){g.hammer.l-=dt*5;if(g.hammer.l<=0)g.hammer=null}
    if(g.next<=0){g.next=Math.max(.42,.85-g.score*.028);const free=[0,1,2,3,5,6,7,8].filter(i=>!g.holes[i].who);
      if(free.length){const h=g.holes[free[R()*free.length|0]];h.who=R()<.72?BADS[R()*3|0]:'convidado';h.t=Math.max(.8,1.35-g.score*.03);h.up=0;h.hit=0;sfx(300+R()*200,.05,{type:'square',gain:.04})}}
    for(const h of g.holes){if(!h.who)continue;h.t-=dt;h.sq=Math.max(0,h.sq-dt*5);if(h.hit){h.hit+=dt;if(h.hit>.28)h.who=null;continue}h.up=clamp(h.up+(h.t>.15?dt*7:-dt*7),0,1);if(h.t<=0)h.who=null}
    if(g.score>=15)win();else if(g.lives<=0||g.left<=0)lose();
  },
  whack(g,i){const G=this.geo(),x=G.x0+(i%3+.5)*G.s,y=G.y0+(Math.floor(i/3)+.5)*G.s;g.hammer={x,y,l:1};
    if(i===4){g.knock++;g.shk=1;sfx(160,.12,{type:'square',gain:.14});if(g.knock===3&&!M.got){g.open=.01;found(x,y)}else if(g.knock<3)pop('toc',x,y-G.s*.3,'#e8c89a');return}
    const h=g.holes[i];if(!h.who||h.hit||h.up<.4)return;h.hit=.001;h.sq=1;
    if(h.who==='convidado'){g.lives--;bad();pop('Essa não!',x,y-G.s*.4,'#ff8a7a');burst(x,y,'#ffffff',10)}else{g.score++;good();burst(x,y,'#ffe27a',14);pop('+1',x,y-G.s*.4,'#7affc0')}},
  down(g,x,y){const G=this.geo(),a=Math.floor((x-G.x0)/G.s),b=Math.floor((y-G.y0)/G.s);if(a>=0&&a<3&&b>=0&&b<3)this.whack(g,b*3+a)},
  key(g,k){const m=/^(?:Digit|Numpad)([1-9])$/.exec(k);if(m)this.whack(g,+m[1]-1)},
  draw(c,g){
    bg(c,'#2a1810','#4a2a18');c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=2;for(let y=0;y<H;y+=26){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();for(let x=(y/26%2)*30;x<W;x+=60){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+26);c.stroke()}}
    const G=this.geo(),s=G.s;
    g.holes.forEach((h,i)=>{const x=G.x0+(i%3+.5)*s+(i===4&&g.shk?Math.sin(g.t*55)*g.shk*5:0),y=G.y0+(Math.floor(i/3)+.5)*s,w=s*.84,base=y+s*.18;
      c.fillStyle='#1a0c08';rr(c,x-w/2,base-s*.16,w,s*.2,8);c.fill();
      if(h.who){c.save();c.beginPath();c.rect(x-s/2,y-s*.7,s,s*.7+s*.2);c.clip();const sz=s*.9,py=base+sz*.42-h.up*sz*.72;
        spr(c,snap(h.who,true),x,py+h.sq*14,sz,Math.sin(g.t*7+i)*.06+(h.hit?h.hit*1.4:0),1+h.sq*.25,1-h.sq*.3);c.restore()}
      const gr=c.createLinearGradient(0,base,0,base+s*.3);gr.addColorStop(0,'#b86a30');gr.addColorStop(1,'#6a3414');c.fillStyle=gr;rr(c,x-w/2,base,w,s*.28,6);c.fill();
      c.fillStyle='#d9a62a';c.fillRect(x-w/2,base+s*.05,w,3);for(const d of[-1,1])circ(c,x+d*w*.4,base+s*.18,2.5,'#f0d080');
      if(i===4&&g.open){c.save();c.translate(x,base);cake(c,0,-s*.14*g.open,s/110*g.open);c.restore()}});
    if(g.hammer){const k=g.hammer.l;c.save();c.translate(g.hammer.x+s*.3,g.hammer.y-s*.12);c.rotate(-.9+(1-k)*-.1+(k>.55?(k-.55)*2.4:0));c.fillStyle='#8a5a30';rr(c,-5,-6,10,s*.55,4);c.fill();c.fillStyle='#c0c6d0';rr(c,-s*.24,-s*.16,s*.48,s*.24,6);c.fill();c.fillStyle='#8a909c';c.fillRect(-s*.24,-s*.02,s*.48,s*.08);c.restore()}
    txt(c,g.score+'/15',W/2-70,TOP+14,20,'#ffe27a');hearts(c,g.lives,3,W/2-18,TOP+16);txt(c,Math.max(0,Math.ceil(g.left))+' s',W/2+76,TOP+14,17,'#fff');
  }};

/* =================== 4. CORRERIA NO SONHO =================== */
const CORRE={title:'Correria no Sonho',who:'Sonho',
  goal:'Toque para pular (toque de novo no ar). Fuja por 30 segundos.',hint:'Os balões dourados voam alto. Os três.',
  init(){snap('maestro',false);return{t:0,y:0,vy:0,j:0,obs:[],next:1.6,lives:3,inv:0,sp:200,ball:[{at:8},{at:16},{at:24}].map(b=>({at:b.at,got:false})),balls:0,m:0,stars:Array.from({length:40},()=>[R(),R(),R()*2+.5])}},
  ground(){return H-54},
  px(){return Math.max(96,W*.24)},
  jump(g){if(g.y<=0&&g.j===0||g.j<2){g.vy=g.j===0?540:470;g.j++;sfx(380+g.j*160,.1,{type:'triangle',gain:.09})}},
  down(g){this.jump(g)},
  key(g,k){if(k==='Space'||k==='ArrowUp'||k==='KeyW')this.jump(g)},
  update(g,dt){
    g.t+=dt;g.sp=200+g.t*2.6;g.inv=Math.max(0,g.inv-dt);g.m=Math.max(0,g.m-dt*.25);
    g.vy-=1500*dt;g.y+=g.vy*dt;if(g.y<=0){g.y=0;g.vy=0;g.j=0}
    g.next-=dt;const arr=g.t+(W+40-this.px())/g.sp;/* nada de obstáculo na hora do balão */
    if(g.next<=0&&g.t<28.5&&!g.ball.some(b=>!b.got&&arr>b.at-.9&&arr<b.at+1)){g.next=1.05+R()*.65;const k=R()*3|0;g.obs.push({k,x:W+40,w:[32,28,24][k],h:[36,30,46][k]})}
    const px=this.px(),gy=this.ground();
    for(const o of g.obs){o.x-=g.sp*dt;if(!g.inv&&Math.abs(o.x-px)<o.w/2+10&&g.y<o.h-6){g.lives--;g.inv=1.2;g.m=Math.min(1,g.m+.55);bad();burst(px,gy-g.y-24,'#ff5a7a',14)}}
    g.obs=g.obs.filter(o=>o.x>-50);
    for(const b of g.ball){if(b.got)continue;const x=px+(b.at-g.t)*g.sp,y=gy-182;if(Math.abs(x-px)<24&&Math.abs((gy-g.y-24)-y)<40){b.got=true;g.balls++;burst(px,y,'#ffd23f',20);good();pop(g.balls+'/3',px,y-26,'#ffd23f');if(g.balls===3)found(px,y)}}
    if(g.lives<=0)lose();else if(g.t>=30)win();
  },
  draw(c,g){
    bg(c,'#160a3a','#8a4a9a');const gy=this.ground(),px=this.px();
    for(const s of g.stars){c.globalAlpha=.4+.5*Math.abs(Math.sin(g.t*2+s[0]*9));circ(c,((s[0]*W-g.t*g.sp*.08*s[2])%W+W)%W,TOP+s[1]*(gy-TOP-60),s[2],'#fff')}c.globalAlpha=1;
    circ(c,W*.72,TOP+50,30,'#ffeeb0');circ(c,W*.72+11,TOP+42,26,'#3a1e62');
    for(let i=0;i<5;i++){const x=((i*170-g.t*g.sp*.25)%(W+160)+W+160)%(W+160)-80;c.fillStyle='rgba(40,16,70,.75)';rr(c,x,gy-110-(i%3)*34,70,110+(i%3)*34,8);c.fill();c.fillStyle='rgba(255,226,122,.55)';for(let k=0;k<3;k++)c.fillRect(x+12+k*19,gy-90-(i%3)*34,10,14)}
    for(let i=-1;i<W/44+1;i++){const x=i*44-(g.t*g.sp)%88;c.fillStyle=i%2?'#e8d0f0':'#4a2a66';c.fillRect(x,gy,44,H-gy)}c.fillStyle='rgba(255,255,255,.4)';c.fillRect(0,gy,W,3);
    if(g.t>26){const dx=px+(30-g.t)*g.sp+20;c.fillStyle='#ffe9a0';rr(c,dx-26,gy-96,52,96,10);c.fill();c.fillStyle='#7a2a2a';rr(c,dx-20,gy-90,40,90,6);c.fill();txt(c,'SAÍDA',dx,gy-70,12,'#ffe27a')}
    spr(c,snap('maestro',false),px-92+g.m*46,gy-66+Math.sin(g.t*9)*5,150,Math.sin(g.t*9)*.05);
    for(const b of g.ball){if(b.got)continue;const x=px+(b.at-g.t)*g.sp,y=gy-182+Math.sin(g.t*4+b.at)*4;if(x<-30||x>W+30)continue;
      c.strokeStyle='#eee';c.lineWidth=1;c.beginPath();c.moveTo(x,y+16);c.quadraticCurveTo(x+6,y+28,x,y+40);c.stroke();c.fillStyle='#ffd23f';c.beginPath();c.ellipse(x,y,14,17,0,0,TAU);c.fill();circ(c,x-5,y-6,4,'#fff6c8')}
    for(const o of g.obs){const x=o.x;
      if(o.k===0){c.fillStyle='#f6c8d8';rr(c,x-16,gy-20,32,20,5);c.fill();c.fillStyle='#fff';rr(c,x-10,gy-34,20,15,5);c.fill();circ(c,x,gy-37,4,'#d81a3a')}
      else if(o.k===1){circ(c,x,gy-15,15,'#f4ecd8');c.strokeStyle='#2a1a30';c.lineWidth=2.5;c.beginPath();c.arc(x,gy-15,15,0,TAU);c.moveTo(x,gy-15);c.lineTo(x+Math.cos(g.t*7)*10,gy-15+Math.sin(g.t*7)*10);c.moveTo(x,gy-15);c.lineTo(x,gy-23);c.stroke()}
      else{c.fillStyle='#c87a3a';c.fillRect(x-11,gy-46,6,46);c.fillRect(x-11,gy-22,22,6);c.fillRect(x+6,gy-20,5,20);c.fillRect(x-11,gy-46,16,5)}}
    /* o vigia de pijama */
    if(!(g.inv&&Math.floor(g.t*14)%2)){const y=gy-g.y,run=g.y>0?.6:Math.sin(g.t*16),sq=g.y>0?1+clamp(g.vy/2600,-.08,.14):1+Math.abs(run)*.03;
      c.save();c.translate(px,y);c.scale(2-sq,sq);c.lineCap='round';
      c.strokeStyle='#2a3a7a';c.lineWidth=7;c.beginPath();c.moveTo(-3,-18);c.lineTo(-3+run*11,-2);c.moveTo(3,-18);c.lineTo(3-run*11,-2);c.stroke();
      c.fillStyle='#4a6ad8';rr(c,-10,-38,20,24,8);c.fill();c.strokeStyle='#e8b080';c.lineWidth=5;c.beginPath();c.moveTo(4,-33);c.lineTo(14+run*5,-25);c.stroke();
      circ(c,1,-49,12,'#e8b080');circ(c,6,-50,2,'#1a0a10');c.fillStyle='#e8503a';c.beginPath();c.moveTo(-11,-54);c.quadraticCurveTo(0,-72,11,-55);c.fill();c.beginPath();c.moveTo(-6,-62);c.quadraticCurveTo(-20,-66,-22+run*2,-52);c.lineTo(-13,-55);c.fill();circ(c,-22+run*2,-50,4,'#fff');c.restore()}
    hearts(c,g.lives,3,22,TOP+16);txt(c,g.balls+'/3 🎈',22,TOP+40,15,'#ffe27a','left');
    c.fillStyle='rgba(0,0,0,.45)';rr(c,W/2-70,TOP+8,140,10,5);c.fill();c.fillStyle='#7affc0';rr(c,W/2-70,TOP+8,Math.max(10,140*Math.min(1,g.t/30)),10,5);c.fill();
  }};

/* =================== 5. APAGA A FORNALHA =================== */
const FOGO={title:'Apaga a Fornalha',who:'Bolinhão',
  goal:'Arraste para mirar a água. Apague 20 chamas antes que caiam.',hint:'O retrato na parede está olhando.',
  init(){snap('bolinhao',false);snap('dono',true);return{t:0,x:W/2,tx:W/2,drops:[],fl:[],next:.9,shot:0,out:0,heat:0,pt:0,glow:0,fall:0}},
  port(){return{x:38,y:TOP+78,w:56,h:66}},
  down(g,x){g.tx=x},
  move(g,x){g.tx=x},
  key(){},
  update(g,dt){
    g.t+=dt;g.glow=Math.max(0,g.glow-dt*3);if(g.fall>0)g.fall+=dt;
    const dir=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);if(dir)g.tx=clamp(g.tx+dir*420*dt,20,W-20);
    g.x+=clamp(g.tx-g.x,-520*dt,520*dt);g.x=clamp(g.x,26,W-26);
    g.shot-=dt;if(g.shot<=0){g.shot=.14;g.drops.push({x:g.x+(R()-.5)*8,y:H-74})}
    g.next-=dt;if(g.next<=0){g.next=Math.max(.72,1.2-g.out*.024);g.fl.push({x:80+R()*(W-110),y:TOP+40,v:30+R()*20+g.out,hp:1.5,ph:R()*6})}
    const P=this.port();
    for(const d of g.drops){d.y-=430*dt;
      if(!d.dead&&!g.fall&&Math.abs(d.x-P.x)<P.w/2&&d.y<P.y+P.h/2){d.dead=true;g.pt++;g.glow=1;burst(d.x,P.y+P.h/2,'#8ad0ff',5);if(g.pt%5===0){const n=g.pt/5;sfx(120+n*60,.14,{type:'square',gain:.1});if(n<5)pop(['ei…','para…','ai…','NÃO…'][n-1],P.x+40,P.y,'#ffd0c4')}if(g.pt===25&&!M.got){g.fall=.001;found(P.x,P.y)}}
      for(const f of g.fl)if(!d.dead&&f.hp>0&&Math.abs(d.x-f.x)<18&&Math.abs(d.y-f.y)<20){d.dead=true;f.hp-=.5;burst(d.x,d.y,'#8ad0ff',3);if(f.hp<=0){g.out++;good();burst(f.x,f.y,'#ddd',12)}}}
    g.drops=g.drops.filter(d=>!d.dead&&d.y>TOP);
    for(const f of g.fl){if(f.hp<=0)continue;f.y+=f.v*dt;f.x+=Math.sin(g.t*3+f.ph)*22*dt;if(f.y>H-40){f.hp=0;g.heat++;bad();burst(f.x,H-30,'#ff6a20',20)}}
    g.fl=g.fl.filter(f=>f.hp>0);
    if(g.out>=20)win();else if(g.heat>=5)lose();
  },
  flame(c,x,y,r,t){for(const[k,col]of[[1,'#e8400a'],[.66,'#ff9a10'],[.36,'#ffe870']]){const R_=r*k,w=Math.sin(t*13+x+k*5)*R_*.25;c.fillStyle=col;c.beginPath();c.moveTo(x-R_,y);c.quadraticCurveTo(x-R_*.9,y-R_,x+w,y-R_*2);c.quadraticCurveTo(x+R_*.9,y-R_,x+R_,y);c.arc(x,y,R_,0,Math.PI);c.fill()}},
  draw(c,g){
    bg(c,'#2a0c08','#1a0604');for(let y=TOP;y<H;y+=24)for(let x=(y/24%2)*24-24;x<W;x+=48){c.fillStyle='rgba(150,60,35,.28)';c.fillRect(x+2,y+2,44,20)}
    const hg=c.createLinearGradient(0,TOP,0,TOP+70);hg.addColorStop(0,'rgba(255,120,20,.75)');hg.addColorStop(1,'rgba(255,80,0,0)');c.fillStyle=hg;c.fillRect(0,TOP,W,70);
    for(let x=14;x<W;x+=34)this.flame(c,x,TOP+16+Math.sin(g.t*5+x)*3,11,g.t);
    spr(c,snap('bolinhao',false),W-50,H-116+Math.sin(g.t*4)*3,108,Math.sin(g.t*2)*.05);
    const P=this.port();
    if(g.fall>0){c.fillStyle='#120406';rr(c,P.x-20,P.y-18,40,36,4);c.fill();cake(c,P.x,P.y+6,.72)}
    c.save();c.translate(P.x,P.y+(g.fall?g.fall*g.fall*600:0));c.rotate(g.fall?g.fall*3:Math.sin(g.t*26)*g.glow*.07);
    c.fillStyle='#c89a3a';rr(c,-P.w/2,-P.h/2,P.w,P.h,5);c.fill();c.fillStyle='#1a0a14';c.fillRect(-P.w/2+5,-P.h/2+5,P.w-10,P.h-10);
    const lx=clamp((g.x-P.x)/W,-.5,.5)*7;c.drawImage(snap('dono',true),-27+lx,-27,54,54);
    if(g.glow||g.pt>9){const a=Math.max(g.glow,g.pt>9?.35:0);for(const d of[-1,1]){c.fillStyle='rgba(255,40,20,'+a+')';c.beginPath();c.arc(d*8+lx,-3,3.4,0,TAU);c.fill()}}c.restore();
    for(const f of g.fl){this.flame(c,f.x,f.y,9+f.hp*4,g.t);circ(c,f.x-4,f.y-3,2.4,'#2a0800');circ(c,f.x+4,f.y-3,2.4,'#2a0800')}
    for(const d of g.drops){c.fillStyle='#7ac8ff';c.beginPath();c.ellipse(d.x,d.y,3.4,7,0,0,TAU);c.fill();circ(c,d.x-1,d.y-2,1.4,'#eaf8ff')}
    /* balde com mangueira */
    const bx=g.x,by=H-46;c.strokeStyle='#2a6a3a';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(bx,by+12);c.bezierCurveTo(bx-40,H+10,bx-90,H-30,-10,H-12);c.stroke();
    c.fillStyle='#8aa0b8';c.beginPath();c.moveTo(bx-19,by-12);c.lineTo(bx+19,by-12);c.lineTo(bx+13,by+20);c.lineTo(bx-13,by+20);c.fill();c.fillStyle='#4ab0ff';c.beginPath();c.ellipse(bx,by-12,19,6,0,0,TAU);c.fill();c.fillStyle='#d9a62a';rr(c,bx-5,by-30,10,18,3);c.fill();
    txt(c,g.out+'/20',W-20,TOP+88,21,'#ffe27a','right');hearts(c,Math.max(0,5-g.heat),5,W-100,TOP+116);
  }};

const GAMES=[RITMO,MEMO,MART,CORRE,FOGO];
const LV=GAMES.map(G=>({title:G.title,who:G.who,goal:G.goal,hint:G.hint}));

/* =================== moldura comum =================== */
function css(){
  if($('micss'))return;
  const s=document.createElement('style');s.id='micss';
  s.textContent='#ovMini{position:absolute;inset:0;z-index:30;background:#05060a;color:#f3ead6;touch-action:none}#ovMini[hidden]{display:none}'
  +'#ovMini canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}'
  +'#ovMini .mtop{position:absolute;left:0;right:0;top:0;padding:max(10px,env(safe-area-inset-top,0px)) max(14px,var(--sr,0px)) 8px max(14px,var(--sl,0px));display:flex;justify-content:space-between;gap:10px;align-items:flex-start;pointer-events:none;background:linear-gradient(rgba(0,0,0,.85),transparent)}'
  +'#ovMini .mtop b{display:block;font-size:1rem}#ovMini .mtop span{display:block;font-size:.78rem;opacity:.85;max-width:34em}#ovMini .mtop .btn{pointer-events:auto;min-height:40px}'
  +'#ovMini .mcard{position:absolute;inset:0;display:grid;place-content:center;gap:12px;text-align:center;background:rgba(3,4,8,.84);padding:20px}#ovMini .mcard[hidden]{display:none}#ovMini .mcard h2{margin:0;font-size:1.5rem}#ovMini .mcard p{margin:0;max-width:30em}'
  +'#ovMini .mcard .btn{justify-self:center;min-width:180px;min-height:48px}#ovMini .mcard .btn[hidden]{display:none}';
  document.head.appendChild(s);
}
function build(){
  if(root)return;css();
  root=document.createElement('div');root.id='ovMini';root.hidden=true;
  root.innerHTML='<canvas></canvas><div class="mtop"><div><b id="miT"></b><span id="miG"></span></div><button type="button" class="btn alt" id="miSkip">Pular</button></div>'
  +'<div class="mcard" id="miCard" hidden><h2 id="miH"></h2><p id="miP"></p><button type="button" class="btn go" id="miOk">Continuar</button><button type="button" class="btn alt" id="miRe">Jogar de novo</button></div>';
  stage.appendChild(root);cv=root.querySelector('canvas');cx=cv.getContext('2d');
  $('miSkip').addEventListener('click',()=>finish());$('miOk').addEventListener('click',()=>finish());$('miRe').addEventListener('click',()=>{if(M&&!M.ending)start(M.n)});
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*(cv.width/r.width)/S_,(e.clientY-r.top)*(cv.height/r.height)/S_]};
  let held=null;
  cv.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();held=e.pointerId;try{cv.setPointerCapture(held)}catch(_){}const p=pos(e);press(p[0],p[1])});
  cv.addEventListener('pointermove',e=>{if(held===e.pointerId&&M&&!M.result&&M.G&&M.G.move){const p=pos(e);M.G.move(M.g,p[0],p[1])}});
  const up=e=>{if(held===e.pointerId)held=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  window.addEventListener('keydown',e=>{if(!M||!M.G||root.hidden||M.result)return;keys[e.code]=true;if(/^(Space|Arrow|Key[WASD])/.test(e.code))e.preventDefault();if(!e.repeat)M.G.key(M.g,e.code)});
  window.addEventListener('keyup',e=>{keys[e.code]=false});
}
function press(x,y){if(M&&M.G&&!M.result)M.G.down(M.g,x,y)}
function size(){
  const r=cv.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),w=Math.max(200,Math.floor(r.width*dpr)),h=Math.max(200,Math.floor(r.height*dpr));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  S_=Math.min(w,h)/360;W=w/S_;H=h/S_;TOP=(W>H?62:78)*dpr/S_;
}
function draw(){
  if(!M||!M.G)return;size();const c=cx;c.setTransform(S_,0,0,S_,0,0);
  M.G.draw(c,M.g);
  for(const p of M.fx){c.globalAlpha=clamp(p.l*2.4,0,1);circ(c,p.x,p.y,p.r,p.col)}c.globalAlpha=1;
  for(const p of M.pops){c.globalAlpha=clamp(p.l*2,0,1);txt(c,p.s,p.x,p.y-(.8-p.l)*34,19,p.col)}c.globalAlpha=1;
  if(M.cakeFx&&M.cakeFx.t<1.6){const k=M.cakeFx.t,u=ease(clamp(k/.7,0,1));c.globalAlpha=clamp((1.6-k)*2,0,1);cake(c,lerp(M.cakeFx.x,W/2,u),lerp(M.cakeFx.y,H/2,u)-Math.sin(u*Math.PI)*60,.6+u*1.6);c.globalAlpha=1}
}
function tick(dt){
  if(!M||!M.G)return;M.t+=dt;
  if(!M.result)M.G.update(M.g,dt);else M.endT+=dt;
  for(const p of M.fx){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt}M.fx=M.fx.filter(p=>p.l>0);
  for(const p of M.pops)p.l-=dt;M.pops=M.pops.filter(p=>p.l>0);
  if(M.cakeFx)M.cakeFx.t+=dt;
  if(M.result&&!M.cardOn&&M.endT>(M.got?1.5:.7))showCard();
  draw();
}
function win(){if(M&&!M.result){M.result='win';M.endT=0;[523,784,1047].forEach((f,i)=>sfx(f,.22,{type:'triangle',gain:.11,delay:i*.12}))}}
function lose(){if(M&&!M.result){M.result='lose';M.endT=0;sfx(160,.4,{type:'sawtooth',gain:.12,slide:60})}}
function showCard(){
  M.cardOn=true;const has=progress.cakes[M.n],ok=M.result==='win';
  $('miH').textContent=ok?'Noite '+(M.n+1)+' concluída':'Quase!';
  $('miP').textContent=(has?'🎂 Bolo desta noite guardado ('+cakeCount()+'/5).':'Ainda há um bolo escondido aqui. Pista: '+M.G.hint);
  $('miRe').hidden=!!(has&&ok);$('miCard').hidden=false;try{$('miOk').focus()}catch(e){}
}
function finish(){
  if(!root||root.hidden)return;
  root.hidden=true;$('miCard').hidden=true;clearInterval(tm);tm=null;M=null;keys={};
  const f=cbEnd;cbEnd=null;if(f)f();
}
function start(n){
  const G=GAMES[n];M={n,G,g:null,t:0,fx:[],pops:[],result:null,got:false,cardOn:false,endT:0,last:performance.now()};
  $('miCard').hidden=true;$('miOk').hidden=false;$('miSkip').hidden=false;$('miT').textContent=G.title;$('miG').textContent=G.goal;
  size();M.g=G.init();keys={};
  clearInterval(tm);tm=setInterval(()=>{const now=performance.now(),dt=Math.min(.05,(now-(M?M.last:now))/1000);if(M)M.last=now;if(!manual)tick(dt)},16);
  draw();
}
function play(n,cb){build();cbEnd=cb;root.hidden=false;start(n)}
/* fecha sem seguir o fluxo da noite (painel de ADM) */
function close(){
  if(!root||root.hidden)return;
  clearInterval(tm);tm=null;M=null;keys={};cbEnd=null;root.hidden=true;
  const c=$('miCard');c.hidden=true;c.style.background=c.style.alignContent=c.style.paddingTop='';$('miP').style.whiteSpace='';$('miSkip').hidden=false;
}

/* ---------- finais ---------- */
const END={
 normal:{t:'A fornalha apagou',lines:['O Bolinhão desabou e a fornalha enfim ficou fria.','A pizzaria ficou em silêncio, mas não vazia.','Em algum lugar, bolos esperam por quem souber procurar.'],cakes:true},
 unlock:{t:'Cinco bolos, uma porta',lines:['Os cinco bolos estavam no lugar certo.','Uma porta que nunca existiu abriu no fim do corredor.','Alguém que não saiu daquela fantasia ainda espera por você.','A noite 6 foi liberada.'],cakes:true},
 true:{t:'Amanheceu de verdade',lines:['O Dono sentou e a fantasia enfim descansou.','Os cinco bolos estavam na mesa, um por um.','Nas vitrines, as luzes se apagaram sozinhas.','Lá fora, o sol nasceu de verdade.','Obrigado por jogar Madrugada na Bolinha.'],cakes:true,sun:true}
};
function ending(kind,cb){
  build();const E=END[kind]||END.normal;
  root.hidden=false;M=null;$('miCard').hidden=true;$('miRe').hidden=true;$('miSkip').hidden=true;$('miT').textContent=E.t;$('miG').textContent='';
  const card=$('miCard'),cnt=cakeCount();let t=0,li=0;
  clearInterval(tm);
  const paint=()=>{
    size();const W_=cv.width,H_=cv.height,c=cx,u=Math.min(W_,H_)/100;c.setTransform(1,0,0,1,0,0);
    const sun=E.sun?Math.min(1,t/12):0;
    const g=c.createLinearGradient(0,0,0,H_);g.addColorStop(0,sun?'rgb('+Math.round(5+sun*60)+','+Math.round(6+sun*40)+','+Math.round(14+sun*70)+')':'#05060a');g.addColorStop(1,sun?'rgb('+Math.round(10+sun*200)+','+Math.round(10+sun*110)+','+Math.round(20+sun*40)+')':'#0c0a12');c.fillStyle=g;c.fillRect(0,0,W_,H_);
    if(sun){c.fillStyle='rgba(255,220,140,'+sun*.9+')';c.beginPath();c.arc(W_/2,H_*(.72-sun*.28),u*14,0,6.3);c.fill()}
    const cxm=W_/2,cyb=H_*.74;c.fillStyle='#3a2a1e';c.fillRect(cxm-u*34,cyb+u*6,u*68,u*5);
    for(let i=0;i<5;i++){const a0=-Math.PI/2+i*(Math.PI*2/5),a1=a0+Math.PI*2/5,has=i<cnt;
      c.fillStyle=has?(i%2?'#f4d6e0':'#f9e7c4'):'rgba(255,255,255,.06)';c.beginPath();c.moveTo(cxm,cyb);c.ellipse(cxm,cyb,u*17,u*7,0,a0,a1);c.closePath();c.fill();
      if(has){const am=(a0+a1)/2,fx=cxm+Math.cos(am)*u*9,fy=cyb+Math.sin(am)*u*3.6;c.fillStyle='#fff3c8';c.fillRect(fx-u*.3,fy-u*3.2,u*.6,u*3);c.fillStyle='rgba(255,'+Math.round(170+Math.random()*60)+',60,.95)';c.beginPath();c.ellipse(fx,fy-u*3.8,u*.7,u*1.1+Math.random()*u*.3,0,0,6.3);c.fill()}}
    c.fillStyle='rgba(0,0,0,.14)';for(let y=0;y<H_;y+=4)c.fillRect(0,y,W_,1);
  };
  $('miOk').hidden=true;$('miH').textContent=E.t;card.hidden=false;card.style.background='rgba(3,4,8,0)';card.style.alignContent='start';card.style.paddingTop='12%';
  $('miP').textContent=E.lines[0];li=1;
  tm=setInterval(()=>{t+=.016;paint();if(t>li*3.2&&li<E.lines.length){li++;$('miP').textContent=E.lines.slice(0,li).join('\n');$('miP').style.whiteSpace='pre-line'}if(li>=E.lines.length&&t>li*3.2){$('miOk').hidden=false}},16);
  cbEnd=()=>{clearInterval(tm);tm=null;card.style.background='';card.style.alignContent='';card.style.paddingTop='';$('miSkip').hidden=false;$('miP').style.whiteSpace='';root.hidden=true;card.hidden=true;if(cb)cb()};
  M={ending:1};
}
Object.assign(MINI,{play,ending,close,skip(){finish()},LV});
if(window.__mod)Object.assign(window.__mod,{MI:{tick,press,get M(){return M},setManual(v){manual=v},size:()=>({W,H,TOP}),GAMES,LV,snap}});
})();
