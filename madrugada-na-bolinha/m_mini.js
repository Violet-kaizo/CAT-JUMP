/* ===== Minigames de fim de noite (vista de cima), falha escondida, bolos e finais =====
   MINI.play(n,cb): n=0..4. MINI.ending(kind,cb): 'normal' | 'unlock' | 'true'. Substitui o stub de part6d. */
(function(){
const COLS=20,ROWS=12;
const LV=[
 {who:'Jorjão',type:'croc',col:'#4da55a',mode:'fetch',what:'pizza',need:3,title:'Jorjão leva a festa',
  goal:'Leve 3 pizzas da cozinha até a mesa da festa.',floor:['#3a2b25','#34261f'],wall:'#6a4a3a',
  walls:[[7,0,1,4],[7,7,1,5],[11,2,2,1],[11,9,2,1]],items:[[2,2],[3,9],[5,5]],dest:[15,5,2,2,'mesa'],start:[9,6],hz:[],glitch:[18,10]},
 {who:'Teia',type:'spider',col:'#8a5ad8',mode:'order',what:'placa',need:4,title:'Teia tece a rede',
  goal:'Pise nas placas 1, 2, 3 e 4, nessa ordem. Desvie das bolas.',floor:['#241f33','#1f1a2d'],wall:'#4f4577',
  walls:[[5,4,1,4],[14,4,1,4]],items:[[3,2],[16,2],[16,9],[3,9]],start:[9,6],hz:[{k:'ball',x0:2,y0:6,x1:17,y1:6,sp:.5},{k:'ball',x0:9,y0:1,x1:9,y1:10,sp:.45}],glitch:[18,6]},
 {who:'Elástico',type:'rabbit',col:'#f0dc6a',mode:'collect',what:'bateria',need:4,title:'Elástico pula pelo corredor',dash:true,
  goal:'Pegue 4 baterias e vá à porta. Espaço dá um pulo rápido.',floor:['#2b2a22','#26251d'],wall:'#6d6a4e',
  walls:[[4,3,3,1],[13,8,3,1]],items:[[3,2],[17,3],[4,9],[16,9]],dest:[9,0,2,1,'saída'],start:[9,10],hz:[{k:'ball',x0:1,y0:5,x1:18,y1:5,sp:.6},{k:'ball',x0:10,y0:2,x1:10,y1:10,sp:.5}],glitch:[18,1]},
 {who:'Breu',type:'shadow',col:'#15151a',mode:'collect',what:'chave',need:3,title:'Breu no escuro',dark:true,
  goal:'No escuro, pegue 3 chaves e vá à porta. Fuja dos olhos.',floor:['#17181c','#141518'],wall:'#33363f',
  walls:[[6,2,1,5],[12,5,1,6]],items:[[3,3],[16,2],[10,9]],dest:[18,9,1,2,'porta'],start:[2,10],hz:[{k:'eyes',c:'#ff2a1a',x0:2,y0:6,x1:17,y1:6,sp:.55},{k:'eyes',c:'#f2f6ff',x0:14,y0:1,x1:14,y1:10,sp:.5}],glitch:[1,1]},
 {who:'Bolinhão',type:'bear',col:'#c07a38',mode:'fetch',what:'balde',need:3,title:'Bolinhão apaga a fornalha',
  goal:'Leve 3 baldes de água até a fornalha. Desvie das chamas.',floor:['#3a2418','#33200f'],wall:'#7a3a20',
  walls:[[8,3,1,2],[8,8,1,2]],items:[[2,2],[2,6],[2,10]],dest:[16,5,2,2,'fornalha'],start:[5,6],hz:[{k:'fire',x0:4,y0:1,x1:15,y1:10,sp:.7},{k:'fire',x0:15,y0:1,x1:4,y1:10,sp:.65},{k:'fire',x0:10,y0:0,x1:10,y1:11,sp:.4}],glitch:[18,1]}
];
let root=null,cv=null,cx=null,tm=null,M=null,keys={},joy={x:0,y:0},cbEnd=null,btns=null,manual=false;
function css(){
  if($('micss'))return;
  const s=document.createElement('style');s.id='micss';
  s.textContent='#ovMini{position:absolute;inset:0;z-index:30;background:#05060a;color:#f3ead6;display:flex;flex-direction:column;touch-action:none}#ovMini[hidden]{display:none}'
  +'#ovMini canvas{flex:1;width:100%;min-height:0;display:block}'
  +'#ovMini .mtop{position:absolute;left:0;right:0;top:0;padding:max(10px,env(safe-area-inset-top,0px)) max(14px,var(--sr,0px)) 8px max(14px,var(--sl,0px));display:flex;justify-content:space-between;gap:10px;align-items:flex-start;pointer-events:none;background:linear-gradient(rgba(0,0,0,.7),transparent)}'
  +'#ovMini .mtop b{display:block;font-size:1rem}#ovMini .mtop span{font-size:.82rem;opacity:.85}#ovMini .mtop .btn{pointer-events:auto;min-height:40px}'
  +'#ovMini .mmsg{position:absolute;left:0;right:0;top:calc(max(10px,env(safe-area-inset-top,0px)) + 74px);text-align:center;font-size:.98rem;text-shadow:0 2px 8px #000;pointer-events:none;padding:0 20px}'
  +'#ovMini .mjoy{position:absolute;left:max(18px,var(--sl,0px));bottom:max(18px,env(safe-area-inset-bottom,0px));width:128px;height:128px;border-radius:50%;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.25);touch-action:none;display:none}'
  +'#ovMini .mjoy i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;background:rgba(255,255,255,.3)}'
  +'#ovMini .mact{position:absolute;right:max(18px,var(--sr,0px));bottom:max(18px,env(safe-area-inset-bottom,0px));display:none;min-width:104px;min-height:60px}'
  +'.stage.touch #ovMini .mjoy{display:block}.stage.touch #ovMini .mact.on{display:block}'
  +'#ovMini .mcard{position:absolute;inset:0;display:grid;place-content:center;gap:14px;text-align:center;background:rgba(3,4,8,.82);padding:20px}#ovMini .mcard[hidden]{display:none}#ovMini .mcard h2{margin:0;font-size:1.5rem}#ovMini .mcard p{margin:0;max-width:30em}'
  +'#ovMini .mcard .btn{justify-self:center;min-width:160px;min-height:50px}';
  document.head.appendChild(s);
}
function build(){
  if(root)return;css();
  root=document.createElement('div');root.id='ovMini';root.hidden=true;
  root.innerHTML='<canvas></canvas><div class="mtop"><div><b id="miT"></b><span id="miG"></span></div><button type="button" class="btn alt" id="miSkip">Pular</button></div><div class="mmsg" id="miMsg"></div>'
  +'<div class="mjoy" id="miJoy"><i></i></div><button type="button" class="btn mact" id="miAct">Pular (Espaço)</button>'
  +'<div class="mcard" id="miCard" hidden><h2 id="miH"></h2><p id="miP"></p><button type="button" class="btn go" id="miOk">Continuar</button></div>';
  stage.appendChild(root);cv=root.querySelector('canvas');cx=cv.getContext('2d');
  $('miSkip').addEventListener('click',()=>finish(false));$('miOk').addEventListener('click',()=>finish(true));
  const act=$('miAct');act.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dash()});
  const jy=$('miJoy'),jm=e=>{const r=jy.getBoundingClientRect(),cx_=r.left+r.width/2,cy_=r.top+r.height/2;let dx=(e.clientX-cx_)/(r.width/2),dy=(e.clientY-cy_)/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=Math.abs(dx)<.15?0:dx;joy.y=Math.abs(dy)<.15?0:dy;jy.firstChild.style.transform='translate('+dx*38+'px,'+dy*38+'px)'};
  jy.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{jy.setPointerCapture(e.pointerId)}catch(_){}jy._p=e.pointerId;jm(e)});
  jy.addEventListener('pointermove',e=>{if(jy._p===e.pointerId)jm(e)});
  const ju=e=>{if(jy._p===e.pointerId){jy._p=null;joy.x=joy.y=0;jy.firstChild.style.transform=''}};jy.addEventListener('pointerup',ju);jy.addEventListener('pointercancel',ju);
  window.addEventListener('keydown',e=>{if(!M||root.hidden)return;keys[e.code]=true;if(e.code==='Space'){e.preventDefault();dash()}if(/^(Arrow|Key[WASD])/.test(e.code))e.preventDefault()});
  window.addEventListener('keyup',e=>{keys[e.code]=false});
}
const say=(m,ms)=>{if(!M)return;$('miMsg').textContent=m;M.msgT=(ms||2200)/1000};

/* ---------- jogo ---------- */
function setup(n){
  const L=LV[n];
  M={n,L,t:0,msgT:0,px:L.start[0]+.5,py:L.start[1]+.5,dir:0,got:0,carry:false,items:L.items.map(p=>({x:p[0]+.5,y:p[1]+.5,on:true})),done:false,hit:0,dashT:0,dashCd:0,
     gT:0,glitch:0,room:false,cake:false,hz:L.hz.map((h,i)=>({h,ph:i*.37})),walls:L.walls.slice(),cols:COLS,rows:ROWS,vx:0,vy:0,fl:0,seen:false};
}
function solid(x,y){
  if(M.room)return roomSolid(x,y);
  if(x<1||y<1||x>=COLS-1||y>=ROWS-1)return true;
  for(const w of M.walls)if(x>=w[0]&&x<w[0]+w[2]&&y>=w[1]&&y<w[1]+w[3])return true;
  return false;
}
function roomSolid(x,y){
  if(x<1||y<1||x>=M.cols-1||y>=M.rows-1)return true;
  const ix=Math.floor(x),iy=Math.floor(y);
  if((ix===8||ix===16)&&iy!==3)return true;
  return false;
}
function blockedAt(x,y,r){return solid(Math.floor(x-r),Math.floor(y-r))||solid(Math.floor(x+r),Math.floor(y-r))||solid(Math.floor(x-r),Math.floor(y+r))||solid(Math.floor(x+r),Math.floor(y+r))}
function dash(){
  if(!M||M.done||!M.L.dash||M.dashCd>0)return;
  M.dashT=.2;M.dashCd=1.1;SFX.whoosh&&SFX.whoosh(0);
}
function hzPos(o){const u=(M.t*o.h.sp*.5+o.ph)%2,k=u<1?u:2-u;return[lerp(o.h.x0,o.h.x1,k)+.5,lerp(o.h.y0,o.h.y1,k)+.5]}
function tick(dt){
  if(!M||root.hidden)return;
  dt=Math.min(dt,.05);M.t+=dt;M.msgT=Math.max(0,M.msgT-dt);if(M.msgT<=0&&M.msgT>-1)$('miMsg').textContent='';
  M.hit=Math.max(0,M.hit-dt);M.dashCd=Math.max(0,M.dashCd-dt);M.fl=Math.max(0,M.fl-dt);
  if(M.glitch>0){M.glitch-=dt;if(M.glitch<=0&&M.pending){const f=M.pending;M.pending=null;f()}draw();return}
  if(M.cardOn){draw();return}
  let ax=joy.x,ay=joy.y;
  if(keys.KeyD||keys.ArrowRight)ax+=1;if(keys.KeyA||keys.ArrowLeft)ax-=1;if(keys.KeyS||keys.ArrowDown)ay+=1;if(keys.KeyW||keys.ArrowUp)ay-=1;
  const l=Math.hypot(ax,ay);if(l>1){ax/=l;ay/=l}
  let sp=(M.carry?2.7:3.5)*(M.dashT>0?3.2:1);
  if(M.dashT>0)M.dashT-=dt;
  if(l>.1)M.dir=Math.atan2(ay,ax);
  const r=.3,mx=ax*sp*dt,my=ay*sp*dt;
  if(!blockedAt(M.px+mx,M.py,r))M.px+=mx;if(!blockedAt(M.px,M.py+my,r))M.py+=my;
  M.moving=l>.1;
  if(M.moving&&Math.floor(M.t*4)!==M.stp){M.stp=Math.floor(M.t*4);SFX.step&&SFX.step(0)}
  if(M.room)return roomTick(dt);
  const L=M.L;
  /* itens */
  if(L.mode==='fetch'){
    if(!M.carry)for(const it of M.items)if(it.on&&Math.hypot(it.x-M.px,it.y-M.py)<.6){it.on=false;M.carry=true;SFX.box&&SFX.box(1,0);say('Leve até '+L.dest[4]+'.',1500);break}
    const d=L.dest;if(M.carry&&M.px>d[0]-.4&&M.px<d[0]+d[2]+.4&&M.py>d[1]-.4&&M.py<d[1]+d[3]+.4){M.carry=false;M.got++;SFX.bell&&SFX.bell();say(M.got+'/'+L.need,1000)}
  }else if(L.mode==='collect'){
    for(const it of M.items)if(it.on&&Math.hypot(it.x-M.px,it.y-M.py)<.6){it.on=false;M.got++;SFX.click&&SFX.click();say(M.got+'/'+L.need,1000)}
    if(M.got>=L.need){const d=L.dest;if(M.px>d[0]-.4&&M.px<d[0]+d[2]+.4&&M.py>d[1]-.4&&M.py<d[1]+d[3]+.4)M.got=L.need+1}
  }else if(L.mode==='order'){
    const it=M.items[M.got];if(it&&Math.hypot(it.x-M.px,it.y-M.py)<.6){it.on=false;M.got++;SFX.hit&&SFX.hit();say('Placa '+M.got+'/'+L.need,900)}
    else for(let i=M.got+1;i<M.items.length;i++)if(Math.hypot(M.items[i].x-M.px,M.items[i].y-M.py)<.5&&!M.bad){M.bad=1;M.fl=.4;say('Ordem errada. Comece pela placa '+(M.got+1)+'.',1600);SFX.miss&&SFX.miss()}
    if(M.bad&&!M.items.some((it2,i)=>i>M.got&&Math.hypot(it2.x-M.px,it2.y-M.py)<.5))M.bad=0;
  }
  /* perigos */
  if(M.hit<=0)for(const o of M.hz){const p=hzPos(o);if(Math.hypot(p[0]-M.px,p[1]-M.py)<(o.h.k==='fire'?.55:.6)){M.hit=1.3;M.fl=.3;M.px=L.start[0]+.5;M.py=L.start[1]+.5;if(M.carry&&L.mode==='fetch'){M.carry=false;const it=M.items.find(i=>!i.on);if(it)it.on=true}SFX.hurt&&SFX.hurt(0);say('Pego! Volte ao início.',1300);break}}
  /* falha escondida */
  const g=L.glitch,gd=Math.hypot(g[0]+.5-M.px,g[1]+.5-M.py);
  if(gd<.55){M.gT+=dt;if(M.gT>1.1&&!M.cake)enterRoom()}else M.gT=Math.max(0,M.gT-dt*2);
  /* fim */
  const fin=L.mode==='collect'?M.got>L.need:M.got>=L.need;
  if(fin&&!M.done){M.done=true;SFX.bell&&SFX.bell();showCard(true)}
  draw();
}
/* ---------- salas vazias e bolo ---------- */
function enterRoom(){
  M.glitch=.9;SFX.glitch&&SFX.glitch();SFX.distant&&SFX.distant(0);
  M.pending=()=>{
    M.save={px:M.px,py:M.py,gT:0};M.room=true;M.cols=25;M.rows=7;M.px=2.5;M.py=3.5;M.cake=false;M.gT=0;M.rt=0;
    say('Salas vazias. Nada deveria existir aqui…',3200);
  };
}
function roomTick(dt){
  M.rt+=dt;if(Math.floor(M.rt/5)!==M.rs){M.rs=Math.floor(M.rt/5);(M.rs%2?SFX.creak:SFX.distant)&&(M.rs%2?SFX.creak(0):SFX.distant(0))}
  if(!M.cakeGot&&Math.hypot(22.5-M.px,3.5-M.py)<.7){
    M.cakeGot=true;M.cake=true;const first=giveCake(M.n);SFX.bell&&SFX.bell();M.fl=.5;
    say((first?'Bolo encontrado! ':'Você já tinha este bolo. ')+cakeCount()+'/5',3000);
    M.glitch=1.1;M.pending=()=>{M.room=false;M.cols=COLS;M.rows=ROWS;M.px=M.save.px;M.py=M.save.py+(M.save.py>6?-1.2:1.2);M.gT=0;M.cakeGot=false;M.cake=true;SFX.glitch&&SFX.glitch()};
  }
  draw();
}

/* ---------- desenho ---------- */
function size(){
  const r=cv.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),w=Math.max(200,Math.floor(r.width*dpr)),h=Math.max(200,Math.floor(r.height*dpr));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
}
function drawChar(c,type,x,y,r,dir,t,col,moving){
  c.save();c.translate(x,y);c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(0,r*.7,r*.95,r*.35,0,0,6.3);c.fill();c.rotate(dir);
  const sw=moving?Math.sin(t*14):0,dark=col==='#15151a';
  if(type==='spider'){c.strokeStyle='#241a40';c.lineWidth=r*.14;for(let i=0;i<4;i++)for(const s of[-1,1]){c.beginPath();c.moveTo(0,0);c.lineTo(r*(.5+i*.2-.4),s*r*(1.1+(i%2)*.2));c.lineTo(r*(.9+i*.28-.5)+sw*r*.12*s,s*r*1.5);c.stroke()}}
  if(type==='croc'){c.fillStyle='#3a8a47';c.beginPath();c.moveTo(-r*.8,0);c.lineTo(-r*1.7,-r*.25+sw*r*.2);c.lineTo(-r*1.7,r*.25+sw*r*.2);c.fill();c.fillStyle=col;c.fillRect(r*.5,-r*.38,r*1.1,r*.76);c.fillStyle='#fff';for(let i=0;i<4;i++){c.fillRect(r*(.7+i*.22),-r*.4,r*.07,r*.1);c.fillRect(r*(.7+i*.22),r*.3,r*.07,r*.1)}}
  if(type==='rabbit'){c.fillStyle=col;for(const s of[-1,1]){c.beginPath();c.ellipse(-r*.5,s*r*.45,r*.85,r*.22,s*.3,0,6.3);c.fill()}c.fillStyle='#fff';c.beginPath();c.arc(-r*1.0,0,r*.3,0,6.3);c.fill()}
  if(type==='bear'){c.fillStyle=col;for(const s of[-1,1]){c.beginPath();c.arc(-r*.2,s*r*.85,r*.38,0,6.3);c.fill()}}
  c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,6.3);c.fill();
  if(type==='bear'){c.fillStyle='#e8c48a';c.beginPath();c.arc(r*.6,0,r*.45,0,6.3);c.fill();c.strokeStyle='#3a1d0a';c.lineWidth=r*.07;c.beginPath();c.moveTo(r*.2,0);c.lineTo(r*1.05,0);c.stroke()}
  if(type==='spider'){c.fillStyle='#5a3aa8';c.beginPath();c.arc(-r*.5,0,r*.65,0,6.3);c.fill()}
  c.fillStyle=dark?'#ff2a1a':'#fff';for(const s of[-1,1]){c.beginPath();c.arc(r*.4,s*r*.35,r*.2,0,6.3);c.fill()}
  if(!dark){c.fillStyle='#111';for(const s of[-1,1]){c.beginPath();c.arc(r*.46,s*r*.35,r*.09,0,6.3);c.fill()}}
  c.restore();
}
function draw(){
  size();const W=cv.width,H=cv.height,c=cx,top=Math.round(H*.1),bot=Math.round(H*.02);
  const cols=M.cols,rows=M.rows,ah=H-top-bot,dpr=cv.width/Math.max(1,cv.getBoundingClientRect().width);
  let ts=Math.floor(Math.min(W/cols,ah/rows)),ox,oy;const minTs=Math.round(30*dpr);
  if(ts<minTs){ts=minTs;ox=cols*ts<=W?Math.floor((W-cols*ts)/2):clamp(Math.round(W/2-M.px*ts),W-cols*ts,0);oy=rows*ts<=ah?top+Math.floor((ah-rows*ts)/2):clamp(Math.round(top+ah/2-M.py*ts),top+ah-rows*ts,top)}
  else{ox=Math.floor((W-ts*cols)/2);oy=top+Math.floor((ah-ts*rows)/2)}
  const L=M.L,room=M.room,X=x=>ox+x*ts,Y=y=>oy+y*ts;
  c.fillStyle='#04050a';c.fillRect(0,0,W,H);
  const fc=room?['#101014','#0d0d11']:L.floor;
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const w=room?roomSolid(x+.5,y+.5):solid(x+.5,y+.5);
    c.fillStyle=w?(room?'#26262e':L.wall):fc[(x+y)&1];c.fillRect(X(x),Y(y),ts+1,ts+1);
    if(w){c.fillStyle='rgba(255,255,255,.07)';c.fillRect(X(x),Y(y),ts+1,Math.max(2,ts*.12))}
  }
  if(room){
    c.fillStyle='#1a1a20';for(const p of[[4,2],[5,5],[12,2],[11,5],[19,2],[20,5]]){c.fillRect(X(p[0]),Y(p[1]),ts*.8,ts*.8)}
    c.fillStyle='#3a1a2a';for(const p of[[6,1],[13,4],[18,5],[3,5]]){c.beginPath();c.arc(X(p[0]+.5),Y(p[1]+.5),ts*.2,0,6.3);c.fill()}
    /* bolo */
    if(!M.cakeGot){const bx=X(22.5),by=Y(3.5),p=Math.sin(M.t*3)*.05;c.fillStyle='#4a3a2a';c.fillRect(bx-ts*.45,by+ts*.15,ts*.9,ts*.25);
      c.fillStyle='#f4d6e0';c.beginPath();c.moveTo(bx-ts*.4,by+ts*.15);c.lineTo(bx+ts*.4,by+ts*.15);c.lineTo(bx,by-ts*.35);c.fill();c.fillStyle='#e0455a';c.beginPath();c.arc(bx,by-ts*.35,ts*.1,0,6.3);c.fill();
      c.fillStyle='rgba(255,220,140,'+(.5+p*4)+')';c.beginPath();c.arc(bx,by,ts*.8,0,6.3);c.fill()}
  }else{
    /* destino */
    if(L.dest){const d=L.dest,act=L.mode==='collect'?M.got>=L.need:true;c.fillStyle=act?(L.type==='bear'?'#ff7a1a':L.type==='croc'?'#8a5a2a':'#7dffb0'):'rgba(255,255,255,.1)';c.globalAlpha=act?.85:.5;c.fillRect(X(d[0]),Y(d[1]),d[2]*ts,d[3]*ts);c.globalAlpha=1;c.fillStyle='#fff';c.font=Math.floor(ts*.38)+'px sans-serif';c.textAlign='center';c.fillText(d[4],X(d[0]+d[2]/2),Y(d[1]+d[3]/2)+ts*.13)}
    /* itens */
    M.items.forEach((it,i)=>{if(!it.on)return;const x=X(it.x),y=Y(it.y),b=Math.sin(M.t*4+i)*ts*.04;
      if(L.what==='placa'){c.fillStyle=i===M.got?'#7dffb0':'#59508a';c.beginPath();c.arc(x,y,ts*.4,0,6.3);c.fill();c.fillStyle='#fff';c.font='bold '+Math.floor(ts*.5)+'px sans-serif';c.textAlign='center';c.fillText(i+1,x,y+ts*.17)}
      else if(L.what==='pizza'){c.fillStyle='#e8a43a';c.beginPath();c.arc(x,y+b,ts*.35,0,6.3);c.fill();c.fillStyle='#b8321e';[[-.1,-.1],[.12,0],[-.02,.14]].forEach(p=>{c.beginPath();c.arc(x+p[0]*ts,y+b+p[1]*ts,ts*.07,0,6.3);c.fill()})}
      else if(L.what==='bateria'){c.fillStyle='#4ad66a';c.fillRect(x-ts*.18,y-ts*.3+b,ts*.36,ts*.6);c.fillStyle='#bff';c.fillRect(x-ts*.08,y-ts*.38+b,ts*.16,ts*.1)}
      else if(L.what==='chave'){c.strokeStyle='#ffd23f';c.lineWidth=ts*.08;c.beginPath();c.arc(x-ts*.1,y+b,ts*.14,0,6.3);c.moveTo(x+ts*.04,y+b);c.lineTo(x+ts*.32,y+b);c.stroke()}
      else{c.fillStyle='#4aa8ff';c.beginPath();c.moveTo(x-ts*.25,y-ts*.25+b);c.lineTo(x+ts*.25,y-ts*.25+b);c.lineTo(x+ts*.18,y+ts*.3+b);c.lineTo(x-ts*.18,y+ts*.3+b);c.fill()}
    });
    /* perigos */
    M.hz.forEach(o=>{const p=hzPos(o),x=X(p[0]),y=Y(p[1]),k=o.h.k;
      if(k==='ball'){c.fillStyle='#b05ad8';c.beginPath();c.arc(x,y,ts*.42,0,6.3);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(x-ts*.12,y-ts*.12,ts*.12,0,6.3);c.fill()}
      else if(k==='fire'){c.fillStyle='#ff7a1a';c.beginPath();c.arc(x,y,ts*.4+Math.sin(M.t*12)*ts*.04,0,6.3);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.arc(x,y+ts*.05,ts*.22,0,6.3);c.fill()}
    });
  }
  /* jogador */
  const blink=M.hit>0&&Math.floor(M.t*14)%2===0;
  if(!blink)drawChar(c,room?'shadow':L.type,X(M.px),Y(M.py),ts*.36,M.dir,M.t,room?'#d8d0b0':L.col,M.moving);
  if(!room&&M.carry){c.fillStyle=L.what==='balde'?'#4aa8ff':'#e8a43a';c.beginPath();c.arc(X(M.px),Y(M.py)-ts*.5,ts*.2,0,6.3);c.fill()}
  /* escuridão */
  if(room||L.dark){
    const rad=ts*(room?3.4:2.5)*(room?(.92+Math.random()*.08):1),g=c.createRadialGradient(X(M.px),Y(M.py),rad*.25,X(M.px),Y(M.py),rad);
    g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.97)');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(0,0,0,.94)';
    /* fora do raio: tudo escuro (o gradiente cobre até o raio; o resto preenche) */
    c.save();c.beginPath();c.rect(0,0,W,H);c.arc(X(M.px),Y(M.py),rad,0,6.3,true);c.fill('evenodd');c.restore();
    if(!room)M.hz.forEach(o=>{if(o.h.k!=='eyes')return;const p=hzPos(o),x=X(p[0]),y=Y(p[1]);c.fillStyle=o.h.c;c.shadowColor=o.h.c;c.shadowBlur=ts*.5;for(const s of[-1,1]){c.beginPath();c.arc(x+s*ts*.14,y,ts*.07,0,6.3);c.fill()}c.shadowBlur=0});
    if(room&&!M.cakeGot){/* a luz do bolo atravessa a escuridão */const bx=X(22.5),by=Y(3.5),g2=c.createRadialGradient(bx,by,0,bx,by,ts*1.2);g2.addColorStop(0,'rgba(255,214,150,.5)');g2.addColorStop(1,'rgba(255,214,150,0)');c.fillStyle=g2;c.fillRect(bx-ts*1.3,by-ts*1.3,ts*2.6,ts*2.6)}
  }
  /* pista da falha: tremor sutil na casa */
  if(!room){const g=L.glitch,d=Math.hypot(g[0]+.5-M.px,g[1]+.5-M.py),ph=(M.t*.9)%2.6;
    if(!L.dark||d<3.2){if(d<3.6||ph<.18){const k=d<3.6?(1-d/3.6):0;if(Math.random()<.25+k*.6){const ww=ts*(.3+Math.random()*.8),hh=ts*(.04+Math.random()*.1);c.globalAlpha=.55;c.fillStyle=Math.random()<.5?'#ff3a6a':'#3affea';c.fillRect(X(g[0])+(Math.random()-.2)*ts,Y(g[1])+Math.random()*ts,ww,hh);c.globalAlpha=1}}}
    if(M.gT>0){c.fillStyle='rgba(255,255,255,'+Math.min(.5,M.gT*.4)+')';c.fillRect(X(g[0]),Y(g[1]),ts,ts)}}
  /* tela de falha */
  if(M.glitch>0){const n=14;for(let i=0;i<n;i++){const y=Math.random()*H,h=H*(.01+Math.random()*.06),dx=(Math.random()-.5)*W*.2;try{c.drawImage(cv,0,y,W,h,dx,y,W,h)}catch(e){}}
    c.globalAlpha=.35;c.fillStyle=Math.random()<.5?'#ff2a5a':'#2affea';c.fillRect(0,Math.random()*H,W,H*.05);c.globalAlpha=1}
  if(M.fl>0){c.fillStyle='rgba(255,255,255,'+M.fl*.5+')';c.fillRect(0,0,W,H)}
  /* varredura */
  c.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<H;y+=4)c.fillRect(0,y,W,1);
  /* texto */
  $('miT').textContent=L.title+(room?'  ·  ???':'');$('miG').textContent=room?'Encontre o bolo.':(L.goal+'  ('+Math.min(M.got,L.need)+'/'+L.need+')');
  const ab=$('miAct');ab.classList.toggle('on',!!L.dash&&!room);
}
function showCard(done){
  M.cardOn=true;const ck=progress.cakes[M.n];
  $('miH').textContent=done?'Noite '+(M.n+1)+' concluída':'';
  $('miP').textContent=ck?'Você encontrou um bolo escondido aqui. ('+cakeCount()+'/5)':'Nenhum bolo desta vez. Nem tudo está à vista.';
  $('miCard').hidden=false;try{$('miOk').focus()}catch(e){}
}
function loop(){
  const now=performance.now();let dt=(now-(M?M.last||now:now))/1000;if(M)M.last=now;
  if(!manual)tick(dt);
}
function finish(ok_){
  if(!root||root.hidden)return;
  root.hidden=true;$('miCard').hidden=true;clearInterval(tm);tm=null;M=null;keys={};joy.x=joy.y=0;
  const f=cbEnd;cbEnd=null;if(f)f();
}
function play(n,cb){
  build();setup(n);cbEnd=cb;root.hidden=false;$('miCard').hidden=true;$('miOk').hidden=false;$('miSkip').hidden=false;$('miMsg').textContent='';
  M.last=performance.now();clearInterval(tm);tm=setInterval(loop,16);
  say(LV[n].goal,4200);draw();
}

/* ---------- finais ---------- */
const END={
 normal:{t:'A fornalha apagou',lines:['O Bolinhão desabou e a fornalha enfim ficou fria.','A pizzaria ficou em silêncio, mas não vazia.','Em algum lugar, bolos esperam por quem souber procurar nas falhas.'],cakes:true},
 unlock:{t:'Cinco bolos, uma porta',lines:['Os cinco bolos estavam no lugar certo.','Uma porta que nunca existiu abriu no fim do corredor.','Alguém que não saiu daquela fantasia ainda espera por você.','A noite 6 foi liberada.'],cakes:true},
 true:{t:'Amanheceu de verdade',lines:['O Dono caiu e a fantasia ficou vazia.','Os cinco bolos foram para a mesa, um por um.','Nas vitrines, as luzes finalmente se apagaram sozinhas.','Lá fora, o sol nasceu de verdade.','Obrigado por jogar Madrugada na Bolinha.'],cakes:true,sun:true}
};
function ending(kind,cb){
  build();const E=END[kind]||END.normal;
  root.hidden=false;M=null;$('miCard').hidden=true;$('miMsg').textContent='';$('miSkip').hidden=true;$('miT').textContent=E.t;$('miG').textContent='';
  const card=$('miCard'),cnt=cakeCount();let t=0,li=0;
  clearInterval(tm);
  const paint=()=>{
    size();const W=cv.width,H=cv.height,c=cx,u=Math.min(W,H)/100;
    const sun=E.sun?Math.min(1,t/12):0;
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,sun?'rgb('+Math.round(5+sun*60)+','+Math.round(6+sun*40)+','+Math.round(14+sun*70)+')':'#05060a');g.addColorStop(1,sun?'rgb('+Math.round(10+sun*200)+','+Math.round(10+sun*110)+','+Math.round(20+sun*40)+')':'#0c0a12');c.fillStyle=g;c.fillRect(0,0,W,H);
    if(sun){c.fillStyle='rgba(255,220,140,'+sun*.9+')';c.beginPath();c.arc(W/2,H*(.72-sun*.28),u*14,0,6.3);c.fill()}
    /* mesa e bolo com cinco fatias */
    const cxm=W/2,cyb=H*.74;c.fillStyle='#3a2a1e';c.fillRect(cxm-u*34,cyb+u*6,u*68,u*5);
    for(let i=0;i<5;i++){const a0=-Math.PI/2+i*(Math.PI*2/5),a1=a0+Math.PI*2/5,has=i<cnt;
      c.fillStyle=has?(i%2?'#f4d6e0':'#f9e7c4'):'rgba(255,255,255,.06)';c.beginPath();c.moveTo(cxm,cyb);c.ellipse(cxm,cyb,u*17,u*7,0,a0,a1);c.closePath();c.fill();
      if(has){const am=(a0+a1)/2,fx=cxm+Math.cos(am)*u*9,fy=cyb+Math.sin(am)*u*3.6;c.fillStyle='#fff3c8';c.fillRect(fx-u*.3,fy-u*3.2,u*.6,u*3);c.fillStyle='rgba(255,'+Math.round(170+Math.random()*60)+',60,.95)';c.beginPath();c.ellipse(fx,fy-u*3.8,u*.7,u*1.1+Math.random()*u*.3,0,0,6.3);c.fill()}}
    c.fillStyle='rgba(0,0,0,.14)';for(let y=0;y<H;y+=4)c.fillRect(0,y,W,1);
  };
  $('miOk').hidden=true;$('miH').textContent=E.t;$('miP').textContent='';card.hidden=false;card.style.background='rgba(3,4,8,.0)';card.style.alignContent='start';card.style.paddingTop='12%';
  $('miP').textContent=E.lines[0];li=1;
  tm=setInterval(()=>{t+=.016;paint();if(t>li*3.2&&li<E.lines.length){li++;$('miP').textContent=E.lines.slice(0,li).join('\n');$('miP').style.whiteSpace='pre-line'}if(li>=E.lines.length&&t>li*3.2){$('miOk').hidden=false}},16);
  cbEnd=()=>{clearInterval(tm);tm=null;card.style.background='';card.style.alignContent='';card.style.paddingTop='';$('miSkip').hidden=false;$('miP').style.whiteSpace='';root.hidden=true;card.hidden=true;if(cb)cb()};
  M={ending:1,L:{}};
}
Object.assign(MINI,{play,ending,skip(){finish(false)},LV});
if(window.__mod)Object.assign(window.__mod,{MI:{tick,get M(){return M},setManual(v){manual=v;},enterRoom,LV}});
})();
