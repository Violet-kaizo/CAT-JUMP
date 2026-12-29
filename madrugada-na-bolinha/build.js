// node build.js [test] [--mods=a1,b2|all|none] [--out=arquivo.html]
//  -> escreve madrugada-na-bolinha.html (ou test.html com ganchos de teste) + combined.js (para node --check)
// Módulos novos da v7: arquivos m_<id>.js ou m_<id>_*.js (ordem alfabética), carregados depois do part8.js e antes do part7.js.
const fs=require('fs'),path=require('path');
const d=__dirname,rd=f=>fs.readFileSync(path.join(d,f),'utf8');
const args=process.argv.slice(2);
const test=args.includes('test');
const opt=k=>{const a=args.find(x=>x.startsWith('--'+k+'='));return a?a.slice(k.length+3):null};
const ORDER=['a1','a2','b2','b1','c','d1','d2','e'];
const mm=opt('mods');
const ids=mm==null||mm==='all'?ORDER:(mm==='none'?[]:mm.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean));
const ordered=ORDER.filter(x=>ids.includes(x)).concat(ids.filter(x=>!ORDER.includes(x)));
const files=fs.readdirSync(d);
const modFiles=[];
if(mm==null||mm==='all')files.filter(f=>/^m_.*\.js$/.test(f)).sort().forEach(f=>modFiles.push(f));
else for(const id of ordered)files.filter(f=>f===`m_${id}.js`||f.startsWith(`m_${id}_`)&&f.endsWith('.js')).sort().forEach(f=>modFiles.push(f));
const head=['part2.js','part2b.js','part3a.js','part3b.js','part4.js','part4b.js','part4c.js','part4d.js','part4e.js','part4f.js','part3c.js','part3d.js','part5.js','part6.js','part6d.js','part6j.js','part6q.js','part6b.js','part6c.js','part8.js'];
const tail=['part7.js','part9.js'];
const parts=[...head,...modFiles,...tail].map(rd).join('\n');
const hook=test?`\nwindow.__g={BOLINHAO,ADM,ADMUI,admCfg,admEnable,admSummon,admStart,admJump,admEndPreview,admResetEnemy,admBoss,admTime,admStatus,admLore,admLoreGame,SFX,breakerTap,bossStart,bossDamage,bossRoar,bossCharge,bossDark,bossGrab,startLume,beamOnPoint,eObserved,ePos,eHead,rHead,rPlace,updateAtmos,JUMP_DEF,L_EYE,B_DARK,DEATH_TXT,bossMouth,bossHead,S,NIGHTS,startNight,showTitle,toggleLight,toggleHide,openCam,closeCam,selectCam,doShock,startReboot,openLock,lockHit,flashUse,jumpscare,ptr,CAMS,VENT_POINT,camPos,rayDir,beamOnVent,progress,THREE_:window.THREE,setTouch,aimXY,keepAwake,LORE,getTime:()=>time,renderer,scene,camera,monCam,JORJAO,QUEIJO,TEIA,ELASTICO,RETALHO,LUME,BOLINHAO,doorPivot,ventGrate,setPaused,CINE,dazzleJ,beamOnJ,cineQueijo,cineBreak,cineTeia,worldToScreen,SPK,FX,SETS,ATK,MINI,ALL_MODELS,enterSet,leaveSet,cakeCount,giveCake,canPlayNight,reclaimAll,adopt,renderScene,regSet,curSet,NIGHT_BOSS,NIGHT_FINAL,endGame,win,resetWorld,updateGame,updatePlay,refreshNights,ramp,toast,mod:window.__mod};\n`:'';
const pre=test?'window.__mod=window.__mod||{};\n':'';
const lib=test?'':'<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n';
const vp=test?'<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n':'';
const out=vp+rd('part1.html')+'\n'+lib+'<script>\n(()=>{\n'+pre+parts+hook+'\n})();\n</script>\n';
const name=opt('out')||(test?'test.html':'madrugada-na-bolinha.html');
fs.writeFileSync(path.join(d,name),out);
fs.writeFileSync(path.join(d,'combined.js'),pre+parts+hook);
console.log(name,out.length,'bytes; mods:',ordered.join(',')||'(nenhum)','; arquivos:',modFiles.join(',')||'-');
