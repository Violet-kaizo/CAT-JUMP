/* ===== Minigames em pixel art: "A Sexta Cadeira", 5 capítulos (um por noite), cada um com um segredo que vale um bolo.
   MINI.play(n,cb): n=0..4. MINI.ending(kind,cb): 'normal' | 'unlock' | 'true'. Substitui o stub de part6d. ===== */
(function(){
const PW=160,PH=120;
let root=null,cv=null,cx=null,buf=null,b=null,tm=null,M=null,cbEnd=null,manual=false,keys={},view={k:1,ox:0,oy:0};
const R=mulberry(4321);

/* ---------- pixel art ---------- */
const PAL={k:'#141018',w:'#f4f0e0',g:'#56b24a',G:'#2f7034',p:'#f090a8',y:'#ffd23f',r:'#e0453c',R:'#8e2430',b:'#4a7ad8',B:'#24386e',n:'#9a6438',N:'#5a3420',s:'#f0bc90',l:'#b4b0c4',L:'#6a647e',v:'#8a58c8',V:'#46286e',o:'#f08a2a',c:'#5ad8d0'};
const ART={
  mouse:['.kk......kk.','kllk....kllk','klpk....kplk','klllkkkklllk','.kllllllllk.','.kllkllkllk.','.kllllllllk.','..kllppllk..','...kkkkkk...','..kwwwwwwk..','.klkwwwwklk.','.klkwrrwklk.','..kkwwwwkk..','...kwwwwk...','...klkklk...','..kkk..kkk..'],
  croc:['...kkkkkk...','..kwwwwwwk..','..kwwwwwwk..','...kwwwwk...','..kkkkkkkk..','.kggkggkggk.','.kgwkggwkgk.','.kggggggggk.','kggggggggggk','kwkwkwkwkwkk','.kGGGGGGGGk.','..kkggggkk..','.kgkgyygkgk.','.kk.gyyg.kk.','...kgkkgk...','..kkk..kkk..'],
  spider:['......kk......','....kkvvkk....','...kvvvvvvk...','k.kvwkvvkwvk.k','.kkvkkvvkkvkk.','...kvvvvvvk...','kkkkvrvvrvkkkk','k...kvvvvk...k','.kkk.kkkk.kkk.','k............k'],
  kid:['..kkkkkk..','.kHHHHHHk.','kHHHHHHHHk','kHsssssHHk','kskssssksk','kssssssssk','.kssrrssk.','..kkkkkk..','.kXXXXXXk.','kskXXXXksk','kkkXXXXkkk','..kBBBBk..','..kBkkBk..','.kkk..kkk.'],
  guard:['...kkkk...','..kBBBBk..','.kBByyBBk.','kkkkkkkkkk','.kssssssk.','.kskssksk.','.kssssssk.','..kkkkkk..','.kbbbybbk.','kbkbbbbkbk','kskbbbbksk','..kBBBBk..','..kBkkBk..','.kkk..kkk.'],
  osvaldo:['..kkkkkk..','.kllllllk.','klsssssslk','kskssssksk','kssssssssk','ksNNNNNNsk','.kssssssk.','..kwwwwk..','.knwwwwnk.','knknwwnknk','ksknnnnksk','..kNNNNk..','..kNkkNk..','.kkk..kkk.'],
  boli:['.......yy.......','......krrk......','..kk.kryyrk.kk..','.knnkkrrrrkknnk.','.knpnkkkkkknpnk.','..kknnnnnnnnkk..','..knnnnnnnnnnk..','.knnwknnnnkwnnk.','.knnkknnnnkknnk.','.knnnnNNNNnnnnk.','.knnnNkkkkNnnnk.','..knNwkwkwkNnk..','...kkkkkkkkkk...','..kNNnnnnnnNNk..','.kNNknnyynnkNNk.','.kkk.knnnnk.kkk.','....knNkkNnk....','...kkkk..kkkk...'],
  hJ:['..wwww..','..wwww..','.kggggk.','kgkggkgk','kggggggk','kwkwkwkk','kGGGGGGk','.kkkkkk.'],
  hQ:['kk....kk','kpk..kpk','klkkkklk','.kllllk.','.kkllkk.','.kllllk.','..kppk..','...kk...'],
  hT:['........','k.kkkk.k','.kvvvvk.','kvrvvrvk','.kvvvvk.','k.kkkk.k','.k.kk.k.','k......k'],
  hG:['..kkkk..','.kBByBk.','kkkkkkkk','.kssssk.','.kksskk.','.kssssk.','.kbbbbk.','.kk..kk.'],
  slice:['....o....','....y....','....c....','..kkkkk..','.kpppppk.','kpwpwpwpk','knnnnnnnk','kwwwwwwwk','knnnnnnnk','.kkkkkkk.'],
  heart:['.rr.rr.','rprrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],
  key:['.yyy......','y...y.....','y...yyyyyy','y...y..y.y','.yyy......'],
  page:['kkkkk..','kwwwkk.','kwLLwwk','kwwwwwk','kwLLLwk','kwwwwwk','kwLLwwk','kkkkkkk'],
  badge:['..kkkk..','..kllk..','kkkkkkkk','kwwwwwwk','kwrrrwwk','kwwrwwwk','kwrwwwwk','kkkkkkkk']
};
const cache={};
function img(name,swap){
  const id=name+(swap?JSON.stringify(swap):'');if(cache[id])return cache[id];
  const rows=ART[name],c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const g=c.getContext('2d');
  rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){let k=r[x];if(swap&&swap[k])k=swap[k];if(PAL[k]){g.fillStyle=PAL[k];g.fillRect(x,y,1,1)}}});
  return cache[id]=c;
}
/* âncora no pé, ao centro */
function spr(name,x,y,o){
  o=o||{};const im=img(name,o.swap),s=o.s||1,w=im.width*s,h=im.height*s;x=Math.round(x-w/2);y=Math.round(y-h);
  if(o.flip){b.save();b.translate(x+w,y);b.scale(-1,1);b.drawImage(im,0,0,w,h);b.restore()}else b.drawImage(im,x,y,w,h);
}
const rect=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(Math.round(x),Math.round(y),w,h)};
const box=(x,y,w,h,c,edge)=>{rect(x,y,w,h,edge||PAL.k);rect(x+1,y+1,w-2,h-2,c)};
function disc(x,y,r,c){for(let i=-r;i<=r;i++){const d=Math.floor(Math.sqrt(r*r-i*i));rect(x-d,y+i,d*2+1,1,c)}}
const KID=[{X:'r',H:'N'},{X:'b',H:'y'},{X:'g',H:'k'},{X:'y',H:'o'},{X:'v',H:'n'}],NICO={X:'l',H:'N'};

/* fonte 3x5 com acentos */
const FONT={};
('A=.X.|X.X|XXX|X.X|X.X;B=XX.|X.X|XX.|X.X|XX.;C=.XX|X..|X..|X..|.XX;D=XX.|X.X|X.X|X.X|XX.;E=XXX|X..|XX.|X..|XXX;F=XXX|X..|XX.|X..|X..;'+
 'G=.XX|X..|X.X|X.X|.XX;H=X.X|X.X|XXX|X.X|X.X;I=XXX|.X.|.X.|.X.|XXX;J=..X|..X|..X|X.X|.X.;K=X.X|X.X|XX.|X.X|X.X;L=X..|X..|X..|X..|XXX;'+
 'M=X.X|XXX|XXX|X.X|X.X;N=XX.|X.X|X.X|X.X|X.X;O=.X.|X.X|X.X|X.X|.X.;P=XX.|X.X|XX.|X..|X..;Q=.X.|X.X|X.X|XX.|.XX;R=XX.|X.X|XX.|X.X|X.X;'+
 'S=.XX|X..|.X.|..X|XX.;T=XXX|.X.|.X.|.X.|.X.;U=X.X|X.X|X.X|X.X|XXX;V=X.X|X.X|X.X|.X.|.X.;W=X.X|X.X|XXX|XXX|X.X;X=X.X|X.X|.X.|X.X|X.X;'+
 'Y=X.X|X.X|.X.|.X.|.X.;Z=XXX|..X|.X.|X..|XXX;0=XXX|X.X|X.X|X.X|XXX;1=.X.|XX.|.X.|.X.|XXX;2=XX.|..X|.X.|X..|XXX;3=XX.|..X|.X.|..X|XX.;'+
 '4=X.X|X.X|XXX|..X|..X;5=XXX|X..|XX.|..X|XX.;6=.XX|X..|XXX|X.X|XXX;7=XXX|..X|.X.|.X.|.X.;8=XXX|X.X|XXX|X.X|XXX;9=XXX|X.X|XXX|..X|XX.;'+
 '/=..X|..X|.X.|X..|X..;:=...|.X.|...|.X.|...;-=...|...|XXX|...|...;.=...|...|...|...|.X.;?=XX.|..X|.X.|...|.X.;!=.X.|.X.|.X.|...|.X.')
 .split(';').forEach(d=>{FONT[d[0]]=d.slice(2).split('|')});
const ACC={a:[[2,-2],[1,-1]],h:[[1,-2],[0,-1],[2,-1]],t:[[1,-2],[2,-2],[0,-1],[1,-1]],c:[[1,5]]};
const MAP={'Á':'Aa','É':'Ea','Í':'Ia','Ó':'Oa','Ú':'Ua','Â':'Ah','Ê':'Eh','Ô':'Oh','Ã':'At','Õ':'Ot','Ç':'Cc'};
function txt(s,x,y,col,o){
  o=o||{};s=String(s).toUpperCase();const sc=o.s||1,w=(s.length*4-1)*sc;
  x=Math.round(o.al==='l'?x:o.al==='r'?x-w:x-w/2);y=Math.round(y);
  for(const[dx,dy,c]of[[1,1,PAL.k],[0,0,col||PAL.w]]){
    b.fillStyle=c;
    for(let i=0;i<s.length;i++){
      const m=MAP[s[i]],g=FONT[m?m[0]:s[i]],ox=x+i*4*sc+dx;if(!g)continue;
      for(let r=0;r<5;r++)for(let q=0;q<3;q++)if(g[r][q]==='X')b.fillRect(ox+q*sc,y+r*sc+dy,sc,sc);
      if(m)for(const[q,r]of ACC[m[1]])b.fillRect(ox+q*sc,y+r*sc+dy,sc,sc);
    }
  }
}
const hearts=(n,x,y)=>{for(let i=0;i<3;i++){if(i<n)b.drawImage(img('heart'),x+i*9,y);else rect(x+i*9+2,y+2,3,2,'rgba(255,255,255,.3)')}};
const bar=(x,y,w,k,col)=>{box(x,y,w,5,'#2a2038');rect(x+1,y+1,Math.round((w-2)*clamp(k,0,1)),3,col)};

/* ---------- som e efeitos ---------- */
const sfx=(f,d,o)=>{try{tone(f,d||.1,o)}catch(e){}};
const blip=(f,d)=>sfx(f,d||.08,{type:'square',v:.07});
const good=()=>{blip(660);sfx(990,.12,{type:'square',v:.07,delay:.07})};
const bad=()=>sfx(130,.22,{type:'square',v:.11,slide:.6});
function burst(x,y,col,n){for(let i=0;i<(n||10);i++){const a=R()*TAU,v=15+R()*55;M.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,l:.4+R()*.4,col})}}
const pop=(s,x,y,col)=>M.pops.push({s,x,y,col,l:1});
function found(x,y){
  if(M.got)return;M.got=true;const novo=giveCake(M.n);LORE.unlock('c'+(M.n+1));M.cake={x,y,t:0};
  burst(x,y,PAL.y,24);burst(x,y,PAL.p,16);
  [523,659,784,1047].forEach((f,i)=>sfx(f,.18,{type:'square',v:.07,delay:i*.1}));
  pop(novo?'BOLO SECRETO!':'SEGREDO!',PW/2,34,PAL.y);
}
function hurt(g,x,y){g.lives--;g.inv=1.2;bad();burst(x,y,PAL.r,12);if(g.lives<=0)lose()}

/* =================== 1. A FESTA (1987) =================== */
const SEATS=[[56,58],[80,58],[104,58],[56,92],[104,92]],NAMES=['ANA','BETO','CAIO','DUDA','EVA'];
const FESTA={title:'A Festa',date:'14/03/1987',
  intro:'Cinco nomes na lista, seis cadeiras na mesa. Você é o Queijinho: leve o bolo para quem levantar a mão.',
  goal:'Toque no balcão para pegar a fatia, depois na criança. Sirva 8.',
  hint:'Alguém no canto não está na lista.',
  story:'Todos cantaram parabéns. No canto, um menino sem crachá olhava a mesa. O nome dele não estava na lista.',
  secret:'"Obrigado. Eu sou o Nico." Foi a única vez que alguém ouviu esse nome.',
  counter:{x:22,y:48},nico:{x:132,y:110},
  stand(i){const[x,y]=SEATS[i];return{x:x-11,y:y+2}},
  init(){return{x:30,y:100,way:[],hold:false,served:0,lives:3,inv:0,t:0,next:.8,ord:[0,0,0,0,0],flip:false,walk:0}},
  go(g,x,y){
    x=clamp(x,8,152);y=clamp(y,42,114);g.way=[];
    /* contorna a mesa */
    if((g.y<70)!==(y<70)){const side=(g.x+x)/2<80?30:130;g.way.push({x:side,y:g.y},{x:side,y})}
    g.way.push({x,y});
  },
  down(g,x,y){
    if(x<42&&y<52)return this.go(g,this.counter.x,this.counter.y);
    if(x>128&&y>92)return this.go(g,this.nico.x,this.nico.y);
    for(let i=0;i<5;i++){const[sx,sy]=SEATS[i];if(Math.abs(x-sx)<12&&Math.abs(y-(sy-8))<16){const p=this.stand(i);return this.go(g,p.x,p.y)}}
    this.go(g,x,y);
  },
  key(){},
  update(g,dt){
    g.t+=dt;g.inv=Math.max(0,g.inv-dt);
    const ax=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),ay=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
    if(ax||ay){g.way=[];g.x=clamp(g.x+ax*62*dt,8,152);g.y=clamp(g.y+ay*62*dt,42,114);g.walk+=dt;if(ax)g.flip=ax<0}
    else if(g.way.length){const p=g.way[0],dx=p.x-g.x,dy=p.y-g.y,d=Math.hypot(dx,dy),s=66*dt;g.walk+=dt;if(Math.abs(dx)>1)g.flip=dx<0;if(d<=s){g.x=p.x;g.y=p.y;g.way.shift()}else{g.x+=dx/d*s;g.y+=dy/d*s}}
    g.next-=dt;if(g.next<=0){g.next=Math.max(1.5,2.7-g.served*.14);const free=[0,1,2,3,4].filter(i=>!g.ord[i]);if(free.length){g.ord[free[R()*free.length|0]]=11;blip(520,.05)}}
    for(let i=0;i<5;i++){if(!g.ord[i])continue;g.ord[i]-=dt;if(g.ord[i]<=0){g.ord[i]=0;hurt(g,SEATS[i][0],SEATS[i][1]-10);continue}
      const p=this.stand(i);if(g.hold&&Math.hypot(g.x-p.x,g.y-p.y)<9){g.hold=false;g.ord[i]=0;g.served++;good();burst(SEATS[i][0],SEATS[i][1]-14,PAL.p,9);if(g.served>=8)win()}}
    if(!g.hold&&Math.hypot(g.x-this.counter.x,g.y-this.counter.y)<9){g.hold=true;blip(880,.05)}
    if(g.hold&&!M.got&&Math.hypot(g.x-this.nico.x,g.y-this.nico.y)<10){g.hold=false;found(this.nico.x+10,this.nico.y-10)}
  },
  draw(g){
    rect(0,0,PW,30,'#4a2a66');for(let x=0;x<PW;x+=8)rect(x,28,4,2,'#f090a8');
    for(let x=0;x<PW;x+=10)for(let y=30;y<PH;y+=10)rect(x,y,10,10,(x+y)/10%2?'#5a3a5e':'#6c4a6c');
    box(46,14,68,11,PAL.R);txt('PARABÉNS',80,17,PAL.y);
    [[6,8,'r'],[150,10,'b'],[134,7,'y'],[30,6,'g']].forEach(([x,y,c],i)=>{const yy=y+Math.round(Math.sin(g.t*2+i));disc(x,yy,4,PAL[c]);rect(x,yy+5,1,9,PAL.l)});
    box(6,32,32,12,PAL.n);rect(7,33,30,3,'#c08a50');spr('slice',14,37);spr('slice',29,37);
    for(const[x,y]of[[80,92]]){box(x-6,y-16,12,9,'#7a4a2a');box(x-7,y-8,14,4,'#9a6438')}
    const kid=i=>{const[x,y]=SEATS[i];box(x-7,y-17,14,13,'#7a4a2a');spr('kid',x,y-(g.ord[i]&&Math.sin(g.t*9)>0?1:0),{swap:KID[i]});if(i>2)txt(NAMES[i],x,y+1,PAL.l);else if(!g.ord[i])txt(NAMES[i],x,y-23,PAL.l)};
    const table=()=>{box(40,60,80,16,PAL.p);rect(41,61,78,3,'#ffc0d0');for(let x=44;x<118;x+=12)rect(x,72,4,4,PAL.w);box(70,56,20,9,PAL.w);for(let i=0;i<5;i++){rect(72+i*4,52,1,4,PAL.c);rect(72+i*4,50,1,2,Math.sin(g.t*12+i)>0?PAL.y:PAL.o)}};
    const me=()=>{const bob=(g.way.length||keys.ArrowLeft||keys.ArrowRight)&&Math.sin(g.walk*18)>0?1:0;spr('mouse',g.x,g.y-bob,{flip:g.flip});if(g.hold)spr('slice',g.x,g.y-17-bob)};
    [0,1,2].forEach(kid);if(g.y<66)me();table();if(g.y>=66&&g.y<92)me();kid(3);kid(4);if(g.y>=92)me();
    for(let i=0;i<5;i++)if(g.ord[i]){const[x,y]=SEATS[i],bx=x+7,by=y-27;box(bx-6,by,13,13,PAL.w);spr('slice',bx,by+12);bar(x-7,y-21,14,g.ord[i]/11,g.ord[i]<4?PAL.r:PAL.g)}
    rect(124,90,36,30,'rgba(10,4,20,.62)');spr('kid',146,112,{swap:NICO});rect(146,104,2,2,PAL.w);if(!M.got&&Math.sin(g.t*2)>.2)txt('...',146,90,PAL.l);
    txt('FATIAS '+g.served+'/8',4,4,PAL.w,{al:'l'});hearts(g.lives,129,3);
  }};

/* =================== 2. ESCONDE-ESCONDE (1987) =================== */
const SPOTS=[{x:16,y:56,o:'curtain'},{x:44,y:84,o:'table'},{x:60,y:50,o:'arcade'},{x:96,y:92,o:'boxes'},{x:126,y:60,o:'sofa'},{x:146,y:96,o:'plant'},{x:20,y:106,o:'pit'},{x:112,y:40,o:'boxes'}];
function prop(s){
  const x=s.x,y=s.y-2;
  if(s.o==='curtain'){box(x-9,y,18,22,PAL.R);for(let i=-6;i<8;i+=5)rect(x+i,y+1,2,20,PAL.r);rect(x-11,y-2,22,2,PAL.y)}
  else if(s.o==='table'){box(x-11,y,22,5,PAL.p);box(x-9,y+4,18,11,'#b86080')}
  else if(s.o==='arcade'){box(x-9,y,18,20,PAL.B);box(x-6,y+2,12,7,PAL.c);rect(x-4,y+12,2,2,PAL.r);rect(x+1,y+12,2,2,PAL.y)}
  else if(s.o==='sofa'){box(x-12,y,24,8,PAL.g);box(x-14,y+6,28,8,PAL.G)}
  else if(s.o==='plant'){disc(x,y+4,6,PAL.G);disc(x-4,y+6,4,PAL.g);disc(x+4,y+7,4,PAL.g);box(x-5,y+9,10,8,PAL.n)}
  else if(s.o==='pit'){box(x-13,y+1,26,11,PAL.B);for(let i=0;i<12;i++)disc(x-10+i%6*4,y+3+(i/6|0)*4,2,[PAL.r,PAL.y,PAL.c,PAL.g][i%4])}
  else{box(x-10,y,20,15,PAL.n);rect(x-9,y+6,18,1,PAL.N);rect(x,y+1,1,13,PAL.N)}
}
const HIDE={title:'Esconde-esconde',date:'14/03/1987',
  intro:'Depois do bolo, as crianças se esconderam. A Teia é o olho da casa: ache todas antes das luzes acenderem.',
  goal:'Arraste a luz pelo salão. Quando vir uma criança, toque nela. Ache as 5.',
  hint:'Há um desenho de giz na parede.',
  story:'Cinco voltaram para a mesa. O sexto não voltou. Seu Osvaldo trancou a porta dos fundos e disse: "Já foi embora."',
  secret:'O desenho a giz mostra um rato, um crocodilo, uma aranha e um menino. Embaixo: "vocês vão me procurar?"',
  draw1:{x:84,y:24},R:21,
  init(){const s=SPOTS.map((_,i)=>i);for(let i=s.length-1;i>0;i--){const j=R()*(i+1)|0;[s[i],s[j]]=[s[j],s[i]]}
    return{kids:s.slice(0,5).map((k,i)=>({k,i,ok:false,t:0})),lx:80,ly:66,found:0,left:45,t:0}},
  head(q){const s=SPOTS[q.k];return{x:s.x,y:s.y-7}},
  lit(g,x,y){return Math.hypot(x-g.lx,y-g.ly)<this.R},
  down(g,x,y){
    const d=this.draw1;
    if(!M.got&&Math.hypot(x-d.x,y-d.y)<11&&this.lit(g,d.x,d.y))found(d.x,d.y);
    for(const q of g.kids){const h=this.head(q);if(!q.ok&&Math.hypot(x-h.x,y-h.y)<11&&this.lit(g,h.x,h.y)){q.ok=true;g.found++;good();burst(h.x,h.y,PAL.y,10);pop('ACHEI!',h.x,h.y-10,PAL.y);if(g.found===5)win()}}
    this.move(g,x,y);
  },
  move(g,x,y){g.lx=clamp(x,0,PW);g.ly=clamp(y,0,PH)},
  key(g,k){if(k==='Space'||k==='Enter')this.down(g,g.lx,g.ly)},
  update(g,dt){
    g.t+=dt;g.left-=dt;for(const q of g.kids)if(q.ok)q.t+=dt;
    const ax=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),ay=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
    if(ax||ay)this.move(g,g.lx+ax*80*dt,g.ly+ay*80*dt);
    if(g.left<=0)lose();
  },
  draw(g){
    rect(0,0,PW,36,'#3a2a52');for(let x=0;x<PW;x+=16)rect(x,0,8,36,'#44305e');rect(0,34,PW,2,PAL.N);
    for(let y=36;y<PH;y+=12)for(let x=0;x<PW;x+=12)rect(x,y,12,12,(x+y)/12%2?'#4a3048':'#5a3c56');
    /* giz: rato, crocodilo, aranha e um menino */
    const d=this.draw1,ch='rgba(240,240,255,.85)';[[-12,0],[-4,0],[4,0]].forEach(([dx])=>{rect(d.x+dx,d.y-2,5,5,ch);rect(d.x+dx+1,d.y-1,3,3,'#44305e')});rect(d.x+12,d.y-3,3,3,ch);rect(d.x+13,d.y,1,5,ch);rect(d.x-13,d.y-4,2,2,ch);rect(d.x-8,d.y-4,2,2,ch);
    SPOTS.forEach((s,i)=>{const q=g.kids.find(q=>q.k===i);if(q&&!q.ok)spr('kid',s.x,s.y+6,{swap:KID[q.i]});prop(s);if(q&&q.ok)spr('kid',s.x,s.y+4-Math.abs(Math.sin(q.t*5))*4,{swap:KID[q.i]})});
    /* escuro com o facho redondo */
    const r=this.R,D='rgba(5,2,12,.93)',H='rgba(5,2,12,.5)';
    for(let y=0;y<PH;y++){const dy=y-g.ly,o=r+5;if(Math.abs(dy)>=o){rect(0,y,PW,1,D);continue}
      const a=Math.floor(Math.sqrt(o*o-dy*dy)),c=Math.abs(dy)<r?Math.floor(Math.sqrt(r*r-dy*dy)):0,X=Math.round(g.lx);
      if(X-a>0)rect(0,y,X-a,1,D);if(X+a<PW)rect(X+a,y,PW-X-a,1,D);rect(X-a,y,a-c,1,H);rect(X+c,y,a-c,1,H)}
    for(const q of g.kids)if(q.ok){const s=SPOTS[q.k];spr('kid',s.x,s.y+4-Math.abs(Math.sin(q.t*5))*4,{swap:KID[q.i]})}
    spr('spider',146,22);rect(146,0,1,13,PAL.l);const lk=clamp((g.lx-146)/60,-1,1)|0;rect(142+lk,16,1,1,PAL.r);rect(149+lk,16,1,1,PAL.r);
    txt('ACHADAS '+g.found+'/5',4,4,PAL.w,{al:'l'});txt(Math.max(0,Math.ceil(g.left))+' S',4,12,g.left<12?PAL.r:PAL.y,{al:'l'});
  }};

/* =================== 3. A PORTA (1993) =================== */
const GY=100,DIST=1150;
const PORTA={title:'A Porta',date:'1993',
  intro:'Seis anos depois, a cozinha pega fogo. Atrás da porta dos fundos, alguém bate. O Jorjão corre.',
  goal:'Toque para pular (de novo no ar). Na porta, toque rápido para segurar.',
  hint:'Uma chave brilha lá no alto.',
  story:'O Jorjão segurou a porta para o fogo não passar. Esperou alguém mandar abrir. Ninguém mandou.',
  secret:'A chave tem uma etiqueta: VIGIA 6. A porta nunca esteve trancada por dentro.',
  px:34,keyAt:640,
  init(){return{t:0,d:0,y:0,vy:0,j:0,obs:[],next:120,lives:3,inv:0,hold:false,force:.6,hk:0,key:false,shake:0}},
  jump(g){if(g.j<2){g.vy=g.j?118:142;g.j++;blip(300+g.j*140,.07)}},
  down(g){if(g.hold){g.force=Math.min(1,g.force+.09);g.shake=1;blip(180,.04)}else this.jump(g)},
  key(g,k){if(k==='Space'||k==='ArrowUp'||k==='KeyW')this.down(g)},
  update(g,dt){
    g.t+=dt;g.inv=Math.max(0,g.inv-dt);g.shake=Math.max(0,g.shake-dt*6);
    g.vy-=340*dt;g.y+=g.vy*dt;if(g.y<=0){g.y=0;g.vy=0;g.j=0}
    if(g.hold){g.hk+=dt;g.force-=dt*(.3+(Math.sin(g.hk*5)>.6?.32:0));if(g.force<=0){g.force=0;lose()}else if(g.hk>=6)win();return}
    const sp=56+g.t*.8;g.d+=sp*dt;
    if(g.d>g.next&&g.d<DIST-190){const k=R()*3|0;g.obs.push({k,at:g.d+150,w:[8,11,12][k],h:[12,11,8][k]});
      g.next=g.d+66+R()*36;const dd=g.d+150-this.px-this.keyAt;if(dd>-100&&dd<44){g.obs.pop();g.next=g.d+40}}
    for(const o of g.obs){const x=o.at-g.d;if(!g.inv&&Math.abs(x-this.px)<o.w/2+3&&g.y<o.h-3)hurt(g,this.px,GY-g.y-10)}
    g.obs=g.obs.filter(o=>o.at-g.d>-20);
    if(!M.got&&Math.abs(this.keyAt-g.d)<7&&g.y>34){g.key=true;found(this.px,GY-g.y-16)}
    if(g.d>=DIST&&g.y===0){g.d=DIST;g.hold=true;g.obs=[];pop('SEGURE A PORTA!',80,40,PAL.y)}
  },
  flame(x,y,h,t){const f=Math.floor(t*10+x)%2;rect(x-4,y-h+4,9,h-4,PAL.r);rect(x-3+f*2,y-h,3,5,PAL.r);rect(x-2,y-h+5,5,h-5,PAL.o);rect(x-1+f,y-6,2,6,PAL.y)},
  draw(g){
    const sh=g.shake?((Math.random()*3|0)-1):0;
    rect(0,0,PW,PH,'#3a1c18');for(let y=14;y<GY;y+=9)for(let x=-((g.d*.4)%18)-((y/9%2)*9);x<PW;x+=18)rect(x,y,17,8,'#4a261e');
    for(let i=0;i<4;i++){const x=((i*56-g.d*.6)%224+224)%224-30;box(x,30+i%2*12,26,4,PAL.N);disc(x+6,28+i%2*12,3,PAL.L);box(x+14,24+i%2*12,6,7,PAL.L)}
    for(let x=4;x<PW;x+=14)this.flame(x+sh,14,9+Math.sin(g.t*7+x)*3|0,g.t);
    for(let i=0;i<16;i++){const x=(i*37+g.t*9)%PW,y=PH-((i*23+g.t*(14+i%5*4))%PH);rect(x,y,1,1,i%3?PAL.o:PAL.y)}
    rect(0,GY,PW,PH-GY,'#2a1a20');for(let x=-(g.d%16);x<PW;x+=16)rect(x,GY,8,20,'#3a2630');rect(0,GY,PW,2,PAL.l);
    const kx=this.keyAt-g.d+this.px;if(!g.key&&!M.got&&kx<PW+10){spr('key',kx,GY-48+Math.sin(g.t*4)*2|0);if(Math.sin(g.t*9)>.5)rect(kx+6,GY-55,1,3,PAL.w)}
    const dx=Math.round(DIST-g.d+this.px+14)+sh;if(dx<PW+20){box(dx,44,30,GY-44,PAL.n);box(dx+4,50,22,18,'#c08a50');rect(dx+4,80,3,3,PAL.y);box(dx-3,70,36,11,PAL.w);txt('NÃO ABRA',dx+15,73,PAL.R)}
    for(const o of g.obs){const x=o.at-g.d;if(o.k===0)this.flame(x,GY,o.h,g.t);else if(o.k===1){box(x-6,GY-11,11,11,PAL.n);rect(x-5,GY-7,9,1,PAL.N)}else{box(x-6,GY-8,12,8,PAL.L);rect(x-9,GY-7,3,2,PAL.L)}}
    if(!(g.inv&&Math.floor(g.t*14)%2)){const run=!g.hold&&!g.j&&Math.sin(g.t*18)>0?1:0;spr('croc',g.hold?dx-7:this.px,GY-g.y-run)}
    if(g.hold){txt('TOQUE RÁPIDO!',80,24,Math.sin(g.t*12)>0?PAL.y:PAL.w);bar(40,32,80,g.force,g.force<.3?PAL.r:PAL.g);txt(Math.max(0,Math.ceil(6-g.hk))+' S',80,108,PAL.y)}
    else{bar(48,5,64,g.d/DIST,PAL.c)}
    hearts(g.lives,129,3);
  }};

/* =================== 4. O VIGIA 7 (1993) =================== */
const MAZE=['####################','#........#.........#','#.##.###.#.###.##..#','#.#......#......#..#','#.#.####...####.#.##','#......#.#.#.......#','####.#.#.#.#.####..#','#....#.......#.....#','#.##.###.###.#.###.#','#.#......#.......#.#','#.#.####.#.####..#.#','#......#...#.......#','#.###..#.###.###.#.#','#.....##.....#...#.#','####################'];
const PAGES=[[1,1],[18,1],[9,7],[8,13],[16,7]],BADGE=[18,13];
const open_=(x,y)=>y>=0&&y<15&&x>=0&&x<20&&MAZE[y][x]==='.';
function path(sx,sy,tx,ty){
  const prev=new Array(300),q=[sx+sy*20];prev[q[0]]=-1;
  for(let h=0;h<q.length;h++){const c=q[h],x=c%20,y=c/20|0;if(x===tx&&y===ty){const out=[];for(let i=c;prev[i]>=0;i=prev[i])out.unshift([i%20,i/20|0]);return out}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=x+dx+(y+dy)*20;if(open_(x+dx,y+dy)&&prev[n]===undefined){prev[n]=c;q.push(n)}}}
  return[];
}
const ent=(x,y,sp)=>({x,y,fx:x,fy:y,p:1,sp});
const epos=e=>({x:(e.fx+(e.x-e.fx)*e.p)*8+4,y:(e.fy+(e.y-e.fy)*e.p)*8+4});
const step_=(e,n)=>{e.fx=e.x;e.fy=e.y;e.x=n[0];e.y=n[1];e.p=0};
const VIGIA={title:'O Vigia 7',date:'1993',
  intro:'Seis vigias sumiram depois do incêndio. Você é o sétimo. Junte as páginas do caderno. Os bichos ainda procuram o menino.',
  goal:'Toque para andar. Pegue as 5 páginas. Toque no vigia (ou em LUZ) para parar os bichos.',
  hint:'Sobrou um crachá num canto sem saída.',
  story:'Última página: "Nico se escondeu dentro da fantasia do Bolinhão. Ninguém foi chamá-lo."',
  secret:'No crachá, um 7 foi escrito por cima de um 6. Você não é o primeiro a ler isto.',
  init(){return{me:ent(1,13,5.2),way:[],en:[Object.assign(ent(18,3,2.4),{a:'hJ',q:.75}),Object.assign(ent(11,1,2.9),{a:'hQ',q:.55}),Object.assign(ent(14,9,2.1),{a:'hT',q:.9})],pages:PAGES.map(()=>false),n:0,lives:3,inv:1.5,stun:0,cool:0,t:0,badge:false}},
  flash(g){if(g.cool>0)return;g.stun=3;g.cool=8;sfx(1300,.2,{type:'square',v:.06,slide:.4});const p=epos(g.me);burst(p.x,p.y,PAL.y,20)},
  down(g,x,y){
    const p=epos(g.me);
    if((x>132&&y<10)||Math.hypot(x-p.x,y-p.y)<8)return this.flash(g);
    let tx=clamp(x/8|0,0,19),ty=clamp(y/8|0,0,14);
    if(!open_(tx,ty)){let best=null,bd=1e9;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(open_(tx+dx,ty+dy)){const d=Math.hypot((tx+dx)*8+4-x,(ty+dy)*8+4-y);if(d<bd){bd=d;best=[tx+dx,ty+dy]}}if(!best)return;[tx,ty]=best}
    g.way=path(g.me.x,g.me.y,tx,ty);
  },
  key(g,k){if(k==='Space')this.flash(g)},
  update(g,dt){
    g.t+=dt;g.inv=Math.max(0,g.inv-dt);g.stun=Math.max(0,g.stun-dt);g.cool=Math.max(0,g.cool-dt);
    const m=g.me;m.p=Math.min(1,m.p+dt*m.sp);
    if(m.p>=1){
      const ax=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),ay=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
      if(ax&&open_(m.x+ax,m.y)){g.way=[];step_(m,[m.x+ax,m.y])}else if(ay&&open_(m.x,m.y+ay)){g.way=[];step_(m,[m.x,m.y+ay])}
      else if(g.way.length)step_(m,g.way.shift());
    }
    const mp=epos(m);
    for(const e of g.en){
      if(g.stun>0)continue;e.p=Math.min(1,e.p+dt*e.sp);
      if(e.p>=1){
        let n=null;if(R()<e.q*.7)n=path(e.x,e.y,m.x,m.y)[0];
        if(!n){let o=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[e.x+dx,e.y+dy]).filter(([x,y])=>open_(x,y));const f=o.filter(([x,y])=>x!==e.fx||y!==e.fy);if(f.length)o=f;n=o[R()*o.length|0]}
        step_(e,n);
      }
      const p=epos(e);if(!g.inv&&Math.hypot(p.x-mp.x,p.y-mp.y)<6){hurt(g,mp.x,mp.y);g.stun=1.2;Object.assign(m,ent(1,13,m.sp));g.way=[];g.inv=2}
    }
    PAGES.forEach(([x,y],i)=>{if(!g.pages[i]&&Math.hypot(x*8+4-mp.x,y*8+4-mp.y)<5){g.pages[i]=true;g.n++;good();burst(mp.x,mp.y,PAL.w,10);pop(g.n+'/5',mp.x,mp.y-8,PAL.w);if(g.n===5)win()}});
    if(!M.got&&Math.hypot(BADGE[0]*8+4-mp.x,BADGE[1]*8+4-mp.y)<5){g.badge=true;found(mp.x,mp.y)}
  },
  draw(g){
    rect(0,0,PW,PH,'#241c38');
    MAZE.forEach((r,y)=>{for(let x=0;x<20;x++)if(r[x]==='#'){rect(x*8,y*8,8,8,'#4a3870');rect(x*8,y*8,8,2,'#6a52a0');rect(x*8+3,y*8+4,1,3,'#34265a')}else if((x+y)%2)rect(x*8,y*8,8,8,'#2a2242')});
    PAGES.forEach(([x,y],i)=>{if(!g.pages[i])spr('page',x*8+4,y*8+8-(Math.sin(g.t*4+i)>0?1:0))});
    if(!g.badge&&!M.got)spr('badge',BADGE[0]*8+4,BADGE[1]*8+8);
    const mp=epos(g.me);
    /* penumbra longe do vigia */
    for(let y=8;y<PH-8;y+=4)for(let x=8;x<PW-8;x+=4){const d=Math.hypot(x+2-mp.x,y+2-mp.y);if(d>30)rect(x,y,4,4,d>46?'rgba(6,3,14,.6)':'rgba(6,3,14,.32)')}
    if(!(g.inv&&Math.floor(g.t*12)%2))spr('hG',mp.x,mp.y+4);
    for(const e of g.en){const p=epos(e);spr(e.a,p.x,p.y+4);if(g.stun>0){if(Math.sin(g.t*14)>0)txt('?',p.x,p.y-10,PAL.y)}else{rect(p.x-2,p.y-1,1,1,PAL.r);rect(p.x+1,p.y-1,1,1,PAL.r)}}
    if(g.stun>2.6)rect(0,0,PW,PH,'rgba(255,240,180,.3)');
    txt('PÁGINAS '+g.n+'/5',3,2,PAL.w,{al:'l'});hearts(g.lives,92,1);box(134,0,26,9,g.cool>0?'#3a3050':'#c05a20');txt('LUZ',147,2,g.cool>0?PAL.l:PAL.w);if(g.cool<=0&&Math.sin(g.t*6)>0)rect(134,0,26,1,PAL.w);
  }};

/* =================== 5. O BOLO DO NICO (hoje) =================== */
const TY=104,LH=9;
const BOLO={title:'O Bolo do Nico',date:'hoje',
  intro:'O Bolinhão caiu. Dentro da fantasia havia um crachá em branco. Monte um bolo para a sexta cadeira.',
  goal:'Toque para soltar cada andar. Complete 6 andares.',
  hint:'Três andares perfeitos seguidos acendem algo.',
  story:'O Jorjão largou a porta. A Teia fechou os olhos. O Queijinho puxou a sexta cadeira.',
  secret:'A sexta vela acendeu sozinha.',
  init(){return{t:0,stack:[{x:80,w:52}],cur:null,lives:3,inv:0,streak:0,sw:0,fall:[],end:0}},
  swing(g){return 80+Math.sin(g.sw)*52},
  down(g){if(g.cur||g.stack.length>=6)return;const top=g.stack[g.stack.length-1];g.cur={x:this.swing(g),w:top.w,y:30};blip(420,.06)},
  key(g,k){if(k==='Space'||k==='Enter'||k==='ArrowDown')this.down(g)},
  update(g,dt){
    g.t+=dt;g.sw+=dt*(1.9+g.stack.length*.22);g.inv=Math.max(0,g.inv-dt);
    for(const f of g.fall){f.y+=f.vy*dt;f.vy+=300*dt}g.fall=g.fall.filter(f=>f.y<PH+20);
    if(g.stack.length>=6){g.end+=dt;if(g.end>1.2)win();return}
    const c=g.cur;if(!c)return;c.y+=150*dt;const gy=TY-g.stack.length*LH;
    if(c.y<gy)return;g.cur=null;
    const top=g.stack[g.stack.length-1],dx=c.x-top.x,w=Math.round(top.w-Math.abs(dx));
    if(Math.abs(dx)<=3){g.stack.push({x:top.x,w:top.w});g.streak++;good();burst(top.x,gy,PAL.w,12);pop('PERFEITO',top.x,gy-10,PAL.c);if(g.streak>=3&&!M.got)found(top.x,gy-8)}
    else if(w>=8){g.streak=0;g.stack.push({x:top.x+dx/2,w});g.fall.push({x:dx>0?top.x+top.w/2:top.x-top.w/2-Math.abs(dx),y:gy,w:Math.abs(dx),vy:0});blip(260,.08)}
    else{g.streak=0;g.fall.push({x:c.x-c.w/2,y:gy,w:c.w,vy:0});hurt(g,c.x,gy)}
  },
  layer(x,y,w,i){const l=Math.round(x-w/2),W=Math.round(w);box(l,y,W,LH+1,i%2?PAL.p:PAL.n);rect(l+1,y+1,W-2,2,PAL.w);for(let k=l+3;k<l+W-3;k+=6)rect(k,y+3,2,2,PAL.w)},
  draw(g){
    rect(0,0,PW,PH,'#1a1230');for(let i=0;i<22;i++)rect((i*53)%PW,(i*29)%54+12,1,1,Math.sin(g.t*2+i)>.3?PAL.w:PAL.L);
    rect(0,TY+6,PW,PH,'#2a1a2e');
    box(122,88,16,14,'#7a4a2a');b.globalAlpha=clamp(.15+(g.stack.length-1)*.17,0,1);spr('kid',130,108,{swap:NICO});b.globalAlpha=1;
    const hop=i=>g.stack.length>=6?Math.abs(Math.sin(g.t*6+i))*4|0:0;
    spr('croc',14,112-hop(0));spr('mouse',34,112-hop(1));spr('spider',150,62+Math.sin(g.t*2)*2|0);rect(150,0,1,52,PAL.l);
    box(48,TY+LH,64,5,PAL.w);rect(52,TY+LH+5,4,8,PAL.N);rect(104,TY+LH+5,4,8,PAL.N);
    g.stack.forEach((s,i)=>this.layer(s.x,TY-i*LH,s.w,i));
    for(const f of g.fall){box(f.x,f.y,Math.max(2,Math.round(f.w)),LH,PAL.p)}
    const top=g.stack[g.stack.length-1],ty=TY-(g.stack.length-1)*LH;
    if(g.stack.length>=6){for(let i=0;i<6;i++){const x=top.x-top.w/2+2+i*(top.w-5)/5;rect(x,ty-6,1,6,i===5?PAL.y:PAL.c);if(i<5||M.got)rect(x,ty-9,1+(i===5),3,Math.sin(g.t*11+i)>0?PAL.y:PAL.o)}}
    else if(g.cur)this.layer(g.cur.x,Math.round(g.cur.y),g.cur.w,g.stack.length);
    else this.layer(this.swing(g),30,top.w,g.stack.length);
    txt('ANDARES '+g.stack.length+'/6',4,4,PAL.w,{al:'l'});hearts(g.lives,129,3);
    if(g.streak)txt('X'+g.streak,4,12,PAL.c,{al:'l'});
  }};

const GAMES=[FESTA,HIDE,PORTA,VIGIA,BOLO];

/* =================== moldura comum =================== */
function css(){
  if($('micss'))return;
  const s=document.createElement('style');s.id='micss';
  s.textContent='#ovMini{position:absolute;inset:0;z-index:30;background:#0a0714;color:#f4f0e0;touch-action:none;font-family:VT323,var(--mono);font-size:1.15rem}#ovMini[hidden]{display:none}'
  +'#ovMini canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;image-rendering:pixelated}'
  +'#ovMini .mtop{position:absolute;z-index:2;left:0;right:0;top:0;padding:max(8px,env(safe-area-inset-top,0px)) max(12px,var(--sr,0px)) 6px max(12px,var(--sl,0px));display:flex;justify-content:space-between;gap:10px;align-items:flex-start;pointer-events:none}'
  +'#ovMini .mtop b{display:block;font-size:1.4rem;font-weight:400;color:#ffd23f}#ovMini .mtop span{display:block;font-size:1.05rem;line-height:1.05;max-width:36em}#ovMini .mtop .btn{pointer-events:auto;min-height:40px;flex:none}'
  +'#ovMini.side .mtop{right:auto;flex-direction:column;justify-content:flex-start;box-sizing:border-box}#ovMini.carded .mtop>div{visibility:hidden}#ovMini .mbtn{display:flex;flex-wrap:wrap;gap:8px 12px;justify-content:center}'
  +'#ovMini.fim .mcard{background:none;place-items:end center}#ovMini.fim.side .mcard{place-items:center end}#ovMini.fim.side .mbox{width:38%}'
  +'#ovMini .btn{font-family:VT323,var(--mono);font-size:1.3rem;border-radius:0;border:3px solid #f4f0e0;box-shadow:0 4px 0 #46286e;letter-spacing:.04em}'
  +'#ovMini .mcard{position:absolute;inset:0;display:grid;place-items:center;background:rgba(5,3,12,.8);padding:12px}#ovMini .mcard[hidden]{display:none}'
  +'#ovMini .mbox{width:min(100%,30em);max-height:100%;overflow:auto;box-sizing:border-box;display:grid;gap:8px;justify-items:center;text-align:center;background:#171028;border:4px solid #f4f0e0;box-shadow:0 0 0 4px #141018,0 0 0 8px #8a58c8;padding:12px 16px}'
  +'#ovMini .mbox small{color:#5ad8d0;font-size:1rem;letter-spacing:.1em}#ovMini .mbox h2{margin:0;font-family:VT323,var(--mono);font-weight:400;font-size:2rem;line-height:1;color:#ffd23f}#ovMini .mbox p{margin:0;line-height:1.1;white-space:pre-line}'
  +'#ovMini .mbox .btn{min-width:150px;min-height:46px}#ovMini .mbox .btn[hidden]{display:none}';
  document.head.appendChild(s);
}
function build(){
  if(root)return;css();
  root=document.createElement('div');root.id='ovMini';root.hidden=true;
  root.innerHTML='<canvas></canvas><div class="mtop"><div><b id="miT"></b><span id="miG"></span></div><button type="button" class="btn alt" id="miSkip">Pular</button></div>'
  +'<div class="mcard" id="miCard" hidden><div class="mbox"><small id="miTag"></small><h2 id="miH"></h2><p id="miP"></p><div class="mbtn"><button type="button" class="btn go" id="miPlay">Jogar</button><button type="button" class="btn go" id="miOk">Continuar</button><button type="button" class="btn alt" id="miRe">Jogar de novo</button></div></div></div>';
  stage.appendChild(root);cv=root.querySelector('canvas');cx=cv.getContext('2d');
  buf=document.createElement('canvas');buf.width=PW;buf.height=PH;b=buf.getContext('2d');b.imageSmoothingEnabled=false;
  $('miSkip').addEventListener('click',()=>finish());$('miOk').addEventListener('click',()=>finish());
  $('miRe').addEventListener('click',()=>{if(M&&!M.ending){start(M.n);begin()}});$('miPlay').addEventListener('click',begin);
  const pos=e=>{const r=cv.getBoundingClientRect(),q=cv.width/Math.max(1,r.width);return[((e.clientX-r.left)*q-view.ox)/view.k,((e.clientY-r.top)*q-view.oy)/view.k]};
  let held=null;
  ['pointerdown','pointermove','pointerup','pointercancel'].forEach(t=>root.addEventListener(t,e=>e.stopPropagation()));
  cv.addEventListener('pointerdown',e=>{e.preventDefault();held=e.pointerId;try{cv.setPointerCapture(held)}catch(_){}const p=pos(e);press(p[0],p[1])});
  cv.addEventListener('pointermove',e=>{if(held===e.pointerId&&playing()&&M.G.move){const p=pos(e);M.G.move(M.g,p[0],p[1])}});
  const up=e=>{if(held===e.pointerId)held=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  window.addEventListener('keydown',e=>{if(!playing()||root.hidden)return;keys[e.code]=true;if(/^(Space|Arrow|Key[WASD])/.test(e.code))e.preventDefault();if(!e.repeat)M.G.key(M.g,e.code)});
  window.addEventListener('keyup',e=>{keys[e.code]=false});
}
const playing=()=>!!(M&&M.G&&!M.intro&&!M.result);
function press(x,y){if(playing())M.G.down(M.g,x,y)}
function size(){
  const r=cv.getBoundingClientRect(),dpr=Math.min(3,window.devicePixelRatio||1),w=Math.max(PW,Math.floor(r.width*dpr)),h=Math.max(PH,Math.floor(r.height*dpr));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const side=r.width>r.height*1.4,mt=root.querySelector('.mtop');root.classList.toggle('side',side);
  const pad=Math.round(8*dpr),top=side?pad:Math.round((mt.offsetHeight+6)*dpr),lat=side?Math.round(142*dpr):pad;
  const f=Math.max(1,Math.min((w-lat*2)/PW,(h-top-pad)/PH)),k=f-Math.floor(f)<.25?Math.floor(f):f;
  view={k,ox:Math.floor((w-PW*k)/2),oy:top+Math.max(0,Math.floor((h-top-pad-PH*k)/2))};
  if(root.classList.contains('fim')){/* nos finais o cartão fica ao lado (deitado) ou embaixo (em pé), sem cobrir a cena */
    const mb=root.querySelector('.mbox'),aw=side?w-(mb.offsetWidth+34)*dpr:w-pad*2,ah=side?h-pad*2:h-pad-(mb.offsetHeight+34)*dpr;
    const g=Math.max(1,Math.min(aw/PW,ah/PH)),kk=g-Math.floor(g)<.25?Math.floor(g):g;
    view={k:kk,ox:side?pad*2+Math.max(0,Math.floor((aw-pad*2-PW*kk)/2)):Math.floor((w-PW*kk)/2),oy:pad+Math.max(0,Math.floor((ah-PH*kk)/2))};
  }
  mt.style.width=side?Math.max(120,Math.floor(view.ox/dpr)-14)+'px':'';
}
/* copia o quadro 160x120 para a tela, com moldura e linhas de tubo */
function blit(){
  const{k,ox,oy}=view,c=cx,W=Math.round(PW*k),H=Math.round(PH*k),e=Math.max(2,Math.round(k*1.2));
  c.fillStyle='#0a0714';c.fillRect(0,0,cv.width,cv.height);
  c.fillStyle='#8a58c8';c.fillRect(ox-e*2,oy-e*2,W+e*4,H+e*4);c.fillStyle='#141018';c.fillRect(ox-e,oy-e,W+e*2,H+e*2);
  c.imageSmoothingEnabled=false;c.drawImage(buf,ox,oy,W,H);
  if(k>2){c.fillStyle='rgba(0,0,0,.14)';for(let y=0;y<PH;y++)c.fillRect(ox,oy+y*k+k-1,W,1)}
}
function draw(){
  if(!M||!M.G)return;size();
  M.G.draw(M.g);
  for(const p of M.fx)rect(p.x,p.y,p.l>.3?2:1,p.l>.3?2:1,p.col);
  for(const p of M.pops)txt(p.s,p.x,p.y-(1-p.l)*10,p.col);
  if(M.cake&&M.cake.t<1.7){const k=M.cake.t,u=clamp(k/.7,0,1),s=1+Math.round(u*3);spr('slice',lerp(M.cake.x,80,u),lerp(M.cake.y,78,u),{s})}
  blit();
}
function tick(dt){
  if(!M||!M.G)return;M.t+=dt;
  if(M.intro){draw();return}
  if(!M.result)M.G.update(M.g,dt);else M.endT+=dt;
  for(const p of M.fx){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=80*dt}M.fx=M.fx.filter(p=>p.l>0);
  for(const p of M.pops)p.l-=dt;M.pops=M.pops.filter(p=>p.l>0);
  if(M.cake)M.cake.t+=dt;
  if(M.result&&!M.cardOn&&M.endT>(M.got?1.7:.8))showCard();
  draw();
}
function win(){if(M&&!M.result){M.result='win';M.endT=0;[523,659,784,1047].forEach((f,i)=>sfx(f,.14,{type:'square',v:.07,delay:i*.11}))}}
function lose(){if(M&&!M.result){M.result='lose';M.endT=0;sfx(220,.5,{type:'square',v:.09,slide:.3})}}
function card(tag,h,p,btn){
  $('miTag').textContent=tag;$('miH').textContent=h;$('miP').textContent=p;
  $('miPlay').hidden=!btn.play;$('miOk').hidden=!btn.ok;$('miRe').hidden=!btn.re;$('miCard').hidden=false;root.classList.add('carded');
  try{(btn.play?$('miPlay'):$('miOk')).focus({preventScroll:true})}catch(e){}
}
function showCard(){
  M.cardOn=true;const G=M.G,has=!!progress.cakes[M.n],ok=M.result==='win';
  const cake=has?'BOLO DESTA NOITE GUARDADO ('+cakeCount()+'/5).'+(M.got?'\n'+G.secret:''):'Ainda há um bolo escondido aqui. Pista: '+G.hint;
  card('CAPÍTULO '+(M.n+1)+' · A SEXTA CADEIRA',ok?G.title+' — fim':'Quase!',(ok?G.story+'\n\n':'')+cake,{ok:true,re:!(has&&ok)});
}
function finish(){
  if(!root||root.hidden)return;
  root.hidden=true;root.classList.remove('carded');$('miCard').hidden=true;clearInterval(tm);tm=null;M=null;keys={};
  const f=cbEnd;cbEnd=null;if(f)f();
}
function begin(){if(M&&M.intro){M.intro=false;$('miCard').hidden=true;root.classList.remove('carded');M.last=performance.now();blip(880,.1)}}
function loop(){
  clearInterval(tm);tm=setInterval(()=>{const now=performance.now(),dt=Math.min(.05,(now-(M?M.last:now))/1000);if(M)M.last=now;if(!manual)tick(dt)},16);
}
function start(n){
  const G=GAMES[n];M={n,G,g:null,t:0,fx:[],pops:[],result:null,got:false,cardOn:false,endT:0,intro:true,last:performance.now()};
  LORE.unlock('n'+(n+1));
  $('miSkip').hidden=false;$('miT').textContent='Cap. '+(n+1)+' · '+G.title;$('miG').textContent=G.goal;
  M.g=G.init();keys={};
  card('CAPÍTULO '+(n+1)+' · '+G.date,G.title,G.intro+'\n\nComo jogar: '+G.goal,{play:true});
  loop();draw();
}
function play(n,cb){build();cbEnd=cb;root.hidden=false;start(n)}
/* fecha sem seguir o fluxo da noite (painel de ADM) */
function close(){
  if(!root||root.hidden)return;
  clearInterval(tm);tm=null;M=null;keys={};cbEnd=null;root.hidden=true;root.classList.remove('carded','fim');$('miCard').hidden=true;
}

/* ---------- finais em pixel art ---------- */
const END={
  normal:{t:'A fornalha apagou',lines:['O Bolinhão caiu e a pizzaria ficou em silêncio.','Mas a sexta cadeira continua vazia.','Ainda faltam pedaços do bolo.']},
  unlock:{t:'Cinco pedaços, uma porta',lines:['Os cinco pedaços formaram um bolo inteiro.','A porta dos fundos, trancada desde 1987, abriu.','Seu Osvaldo ainda está lá dentro, numa fantasia, esperando.','A noite 6 foi liberada.']},
  true:{t:'Amanheceu de verdade',lines:['Seu Osvaldo finalmente disse o nome: "Nico."','A fantasia caiu vazia.','Seis pratos na mesa, seis cadeiras ocupadas.','Obrigado por jogar Madrugada na Bolinha.']}
};
function endScene(kind,t,cnt){
  if(kind==='unlock'){
    rect(0,0,PW,PH,'#140e24');for(let x=0;x<PW;x+=20)rect(x,0,10,100,'#1c1432');rect(0,100,PW,20,'#2a1a2e');
    const o=Math.round(clamp((t-1)/3,0,1)*30);box(60,30,40,70,PAL.N);rect(62,32,36,68,'#000');
    if(o>8){rect(62,32,o,68,'#3a2a10');rect(62,96,o,4,PAL.y);if(o>26&&Math.sin(t*2)>-.7){rect(70,54,3,3,PAL.r);rect(84,54,3,3,PAL.r)}}
    box(62+o,32,36-o+(o>0?4:0),68,PAL.n);rect(66+o,66,3,3,PAL.y);spr('mouse',30,112);spr('croc',130,112,{flip:true});
    return;
  }
  const sun=kind==='true'?clamp(t/8,0,1):0;
  rect(0,0,PW,PH,'#171028');box(44,8,72,46,'#0c1030');
  if(kind==='true'){['#2a2a66','#6a3a7a','#d0607a','#f08a2a','#ffd23f'].forEach((c,i)=>{if(sun>i*.2)rect(45,9+(4-i)*9,70,9,c)});disc(80,54-Math.round(sun*26),9,'#fff2a0');rect(45,54,70,9,'#171028')}
  else{disc(98,22,6,PAL.l);for(let i=0;i<10;i++)rect(48+(i*23)%64,12+(i*13)%36,1,1,PAL.w)}
  rect(79,9,2,44,PAL.N);rect(45,30,70,2,PAL.N);rect(0,96,PW,24,'#2a1a2e');
  for(let i=0;i<6;i++){const x=20+i*24;box(x-7,62,14,20,'#7a4a2a')}
  if(kind==='true'){for(let i=0;i<5;i++)spr('kid',20+i*24,86-(Math.sin(t*3+i)>.6?1:0),{swap:KID[i]});spr('kid',140,86,{swap:NICO})}
  else{for(let i=0;i<5;i++)if(i<cnt)spr('slice',20+i*24,86)}
  box(4,82,152,12,PAL.p);rect(5,83,150,2,'#ffc0d0');
  for(let i=0;i<6;i++){const x=20+i*24;rect(x-6,85,12,2,PAL.w);if(kind==='true'||i<cnt)rect(x-2,82,5,3,PAL.n)}
  if(kind==='true'){spr('croc',14,118);spr('mouse',80,118);spr('spider',146,116);if(t>10)txt('FIM',138,24,PAL.y,{s:3})}
  else{rect(68,100,24,16,PAL.N);for(let i=0;i<6;i++)if(Math.sin(t*5+i*2)>.3-.8/(1+t))rect(72+i*3,110-(i%3),2,2,i%2?PAL.o:PAL.r)}
}
function ending(kind,cb){
  build();const E=END[kind]||END.normal;
  root.hidden=false;clearInterval(tm);M={ending:1};
  $('miSkip').hidden=true;$('miT').textContent=E.t;$('miG').textContent='';
  const cnt=cakeCount();let t=0,li=1;
  cbEnd=()=>{clearInterval(tm);tm=null;root.classList.remove('fim');$('miSkip').hidden=false;if(cb)cb()};
  card('FINAL · A SEXTA CADEIRA',E.t,E.lines[0],{});
  root.classList.add('fim');
  const paint=()=>{size();endScene(kind,t,cnt);blit()};
  tm=setInterval(()=>{t+=.033;paint();if(t>li*2.6&&li<E.lines.length){li++;$('miP').textContent=E.lines.slice(li>2?li-2:0,li).join('\n')}if(li>=E.lines.length&&t>li*2.6&&$('miOk').hidden){$('miOk').hidden=false}},33);
  paint();
}
Object.assign(MINI,{play,ending,close,skip(){finish()},GAMES});
if(window.__mod)Object.assign(window.__mod,{MI:{tick,press,begin,get M(){return M},setManual(v){manual=v},size:()=>({view,PW,PH}),GAMES,MAZE,PAGES,BADGE,path,epos,endScene}});
})();
