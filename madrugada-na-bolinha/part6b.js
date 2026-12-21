/* ---------- cutscenes do clarão: câmera lenta, faixas, faíscas, brilho e texto ---------- */
const CINE={k:1,slow:1,slowT:0,slowD:1,zoom:0,zoomT:0,zoomD:1,bars:$('cineBars'),burst:$('burst'),glare:$('glare'),text:$('cineText')};
function pulseEl(el,cls,ms){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove(cls),ms)}
function cineBars(on,ms){
  CINE.bars.classList.toggle('on',on);clearTimeout(CINE.bt);
  if(on&&ms)CINE.bt=setTimeout(()=>CINE.bars.classList.remove('on'),ms);
}
function cineText(txt,color,ms){CINE.text.textContent=txt;CINE.text.style.setProperty('--tc',color||'#9fe8ff');pulseEl(CINE.text,'go',ms||900)}
function cineAt(el,sx,sy){el.style.setProperty('--px',sx.toFixed(1)+'%');el.style.setProperty('--py',sy.toFixed(1)+'%')}
function cineBurst(sx,sy){cineAt(CINE.burst,sx,sy);pulseEl(CINE.burst,'go',620)}
function cineGlare(sx,sy){cineAt(CINE.glare,sx,sy);pulseEl(CINE.glare,'go',760)}
function slowmo(scale,secs){CINE.slow=scale;CINE.slowT=CINE.slowD=secs}
function zoomPunch(deg,secs){CINE.zoom=deg;CINE.zoomT=CINE.zoomD=secs}
/* ponto do mundo -> posição na tela (%), usando a mesma matemática de rayDir ao contrário */
function worldToScreen(x,y,z){
  const p=camPos();let wx=x-p[0],wy=y-p[1],wz=z-p[2];
  const cf=Math.cos(-S.yaw),sf=Math.sin(-S.yaw),cp=Math.cos(S.pitch),sp=Math.sin(S.pitch);
  const cx=wx*cf-wz*sf,z1=wx*sf+wz*cf;
  const cy=wy*cp+z1*sp,cz=-wy*sp+z1*cp;
  if(cz>=-.05)return[50,50];
  const nx=cx/(-cz)/(FOV_TAN*(W/H)),ny=-(cy/(-cz))/FOV_TAN;
  return[clamp((nx*.5+.5)*100,6,94),clamp((ny*.5+.5)*100,8,92)];
}
function lw(g,lx,ly,lz){const r=g.rotation.y,c=Math.cos(r),s=Math.sin(r);return[g.position.x+lx*c+lz*s,g.position.y+ly,g.position.z-lx*s+lz*c]}

/* faíscas: 28 sprites aditivos reaproveitados */
const SPK=[];
for(let i=0;i<28;i++){const s=glowSprite(0xaee8ff,.12,1);s.visible=false;scene.add(s);SPK.push({s,vx:0,vy:0,vz:0,life:9,max:1})}
function sparks(x,y,z,n,color,spd){
  let c=0;
  for(const k of SPK){
    if(c>=n)break;if(k.life<k.max)continue;
    const a=Math.random()*TAU,u=Math.random()*2-1,r=Math.sqrt(1-u*u),v=spd*(.4+Math.random()*.9);
    k.vx=Math.cos(a)*r*v;k.vy=u*v+spd*.3;k.vz=Math.sin(a)*r*v;k.life=0;k.max=.3+Math.random()*.45;
    k.s.position.set(x,y,z);const col=k.s.material.color;if(col&&col.setHex)col.setHex(Math.random()<.3?0xffffff:color);
    k.s.visible=true;c++;
  }
}
function updateSparks(dt){
  for(const k of SPK){
    if(k.life>=k.max){if(k.s.visible)k.s.visible=false;continue}
    k.life+=dt;k.vy-=5*dt;
    k.s.position.x+=k.vx*dt;k.s.position.y+=k.vy*dt;k.s.position.z+=k.vz*dt;
    const f=1-k.life/k.max;k.s.scale.set(.03+.14*f,.03+.14*f,1);k.s.material.opacity=f;
  }
}
function updateCine(dt){
  if(CINE.slowT>0){CINE.slowT-=dt;const u=clamp(1-CINE.slowT/CINE.slowD,0,1);CINE.k=lerp(CINE.slow,1,u*u)}else CINE.k=1;
  let z=0;
  if(CINE.zoomT>0){CINE.zoomT-=dt;z=CINE.zoom*Math.sin(Math.PI*clamp(1-CINE.zoomT/CINE.zoomD,0,1))}
  const f=FOV_VF-z;
  if(Math.abs(camera.fov-f)>.02){camera.fov=f;camera.updateProjectionMatrix()}
  S.glareK=Math.max(0,(S.glareK||0)-dt*3.2);
  updateSparks(dt);
}
function cineReset(){
  CINE.k=1;CINE.slowT=0;CINE.zoomT=0;S.glareK=0;
  CINE.bars.classList.remove('on');for(const k of SPK){k.life=9;k.s.visible=false}
  camera.fov=FOV_VF;camera.updateProjectionMatrix();
}

/* --- cada encontro tem a sua cena --- */
function cineQueijo(use){
  const q=lw(QUEIJO.group,0,.72,.45),[sx,sy]=worldToScreen(q[0],q[1],q[2]);
  S.glareK=1;cineGlare(sx,sy);cineBurst(sx,sy);
  if(use===1){
    cineText('SKREEE!','#ffe27a',850);slowmo(.3,.6);zoomPunch(5,.55);S.shake=Math.max(S.shake,.5);
    sparks(q[0],q[1],q[2],8,0xffe9a0,1.5);
  }else{
    cineBars(true,1100);cineText('BZZZT!','#8fe8ff',950);slowmo(.22,.75);zoomPunch(8,.65);S.shake=.9;
    sparks(q[0],q[1],q[2],20,0x9fe8ff,2.6);
  }
}
function cineLunge(){
  cineBars(true,1500);cineText('GRRAAA!','#ff6a5a',750);slowmo(.4,.55);zoomPunch(-7,.5);S.shake=.7;
  const q=lw(QUEIJO.group,0,.7,.4);sparks(q[0],q[1],q[2],6,0xff8a70,1.6);
}
function cineBreak(){
  const p=camPos(),d=rayDir(0,0),x=p[0]+d[0]*.6+.14,y=p[1]+d[1]*.6-.12,z=p[2]+d[2]*.6;
  cineBars(true,1500);cineText('CRACK!','#ffffff',950);slowmo(.2,.7);zoomPunch(9,.6);S.glareK=1;
  cineBurst(58,62);sparks(x,y,z,26,0x9fe8ff,3);
}
function cineJorjao(){
  const g=JORJAO.group,h=lw(g,.2,2.3,.35),[sx,sy]=worldToScreen(h[0],h[1],h[2]);
  S.glareK=1;cineGlare(sx,sy);cineBurst(sx,sy);cineText('RRRAGH!','#ffb347',850);
  slowmo(.35,.55);zoomPunch(4,.5);S.shake=Math.max(S.shake,.6);
  sparks(h[0],h[1],h[2],10,0xffd28a,1.8);
}
function cineTeia(){
  const g=TEIA.group.position;
  pulseEl(glCanvas,'zapfx',760);cineText('BZZZT!','#8fe8ff',950);cineBurst(50,48);slowmo(.45,.45);S.shake=.5;
  sparks(g.x,g.y+.05,g.z+.1,22,0x9fe8ff,2.4);
}
