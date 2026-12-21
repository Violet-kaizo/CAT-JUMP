/* ---------- sons característicos de cada criatura, ruídos mecânicos e tensão ---------- */
Object.assign(SFX,{
  /* sustos únicos */
  scareJ(){
    noise(1.2,{v:.7,hp:80,lp:2500,slide:.3});tone(110,1.1,{type:'sawtooth',v:.5,slide:.4});tone(62,1.2,{type:'square',v:.35,slide:.7});
    for(let i=0;i<6;i++){noise(.07,{v:.5,hp:900,lp:5000,delay:.15+i*.13});tone(260,.06,{type:'square',v:.12,delay:.15+i*.13,slide:.5})}
  },
  scareQ(){
    tone(1500,.9,{type:'sawtooth',v:.35,slide:2.4});tone(2300,.7,{type:'square',v:.15,slide:1.6,delay:.05});
    noise(1,{v:.5,hp:2800,lp:9500});
    for(let i=0;i<5;i++)tone(2800+i*150,.05,{type:'square',v:.12,delay:.1+i*.1,slide:.6});
  },
  scareT(){
    for(let i=0;i<14;i++)noise(.04,{v:.4,hp:2500,lp:9000,delay:i*.045,pan:(i%2?-.5:.5)});
    tone(2200,.9,{type:'sawtooth',v:.25,slide:.15});tone(90,1,{type:'square',v:.35,slide:.5});noise(.8,{v:.5,hp:200,lp:3000,delay:.3});
  },
  scareE(){
    tone(380,.9,{type:'triangle',v:.4,slide:3.2});tone(760,.9,{type:'sawtooth',v:.2,slide:2.6});
    for(let i=0;i<8;i++)tone(900+i*140,.05,{type:'square',v:.1,delay:i*.07,slide:.7});
    noise(.2,{v:.7,hp:1500,lp:8000,delay:.55});tone(70,.5,{v:.7,slide:.4,delay:.55});
  },
  scareR(){
    for(let i=0;i<10;i++){noise(.06+Math.random()*.08,{v:.5,hp:400+Math.random()*2000,lp:9000,delay:i*.09});tone(200+Math.random()*1400,.07,{type:'square',v:.12,delay:i*.09})}
    tone(140,1,{type:'sawtooth',v:.4,slide:.4});noise(.3,{v:.7,hp:2500,lp:9000,delay:.8});
  },
  scareL(){
    tone(1250,1,{type:'sawtooth',v:.4,slide:2.3});tone(1900,.9,{type:'square',v:.15,slide:1.7,delay:.04});
    noise(1,{v:.55,hp:1800,lp:9000});for(let i=0;i<5;i++)noise(.18,{v:.4,hp:200,lp:1400,delay:.1+i*.16,pan:(i%2?.6:-.6)});
  },
  scareB(){
    noise(1.6,{v:.85,hp:40,lp:3000,slide:.25});tone(70,1.6,{type:'sawtooth',v:.65,slide:.45});tone(38,1.7,{type:'square',v:.5,slide:.7});
    tone(620,1.3,{type:'sawtooth',v:.2,slide:.3,delay:.1});tone(940,1.1,{type:'square',v:.1,slide:.25,delay:.1});
    tone(55,.9,{v:.95,slide:.4,delay:.5});noise(.9,{v:.6,hp:50,lp:1200,slide:.3,delay:.5});
  },
  /* eventos */
  servo(k){tone(170+k*520,.38,{type:'sawtooth',v:.04+k*.07,slide:1.15,pan:-.5});if(k>.5)noise(.12,{v:.06+k*.08,hp:2500,lp:8000,pan:-.5})},
  stretch(){for(let i=0;i<5;i++){tone(700+i*160,.05,{type:'square',v:.07,delay:i*.04,slide:.7,pan:-.5});noise(.04,{v:.12,hp:3000,lp:9000,delay:i*.04,pan:-.5})}},
  retract(){tone(1100,.25,{type:'square',v:.1,slide:.25,pan:-.5});noise(.2,{v:.3,hp:1500,lp:7000,pan:-.5})},
  faceSnap(){noise(.12,{v:.55,hp:2200,lp:9000});tone(1300,.07,{type:'square',v:.15,slide:.4});tone(180,.15,{type:'triangle',v:.4,slide:.5,delay:.06})},
  faceOff(){noise(.5,{v:.35,hp:700,lp:5000,slide:.3});tone(420,.5,{type:'sawtooth',v:.1,slide:.3});tone(60,.4,{v:.3,slide:.6})},
  hoot(pan){tone(330,.5,{type:'sine',v:.18,slide:.82,pan:pan||.6});tone(290,.6,{type:'sine',v:.16,slide:.8,delay:.55,pan:pan||.6})},
  owlScreech(){tone(1300,.5,{type:'sawtooth',v:.3,slide:2});noise(.4,{v:.4,hp:1800,lp:9000});for(let i=0;i<3;i++)noise(.15,{v:.3,hp:200,lp:1200,delay:.15+i*.14})},
  blackout(){tone(140,.7,{type:'sawtooth',v:.35,slide:.12});noise(.5,{v:.3,hp:60,lp:900,slide:.3});tone(60,.9,{v:.5,slide:.5,delay:.1})},
  power(){tone(160,.5,{type:'sawtooth',v:.2,slide:6});noise(.25,{v:.35,hp:900,lp:6000,delay:.35});tone(1200,.06,{type:'square',v:.1,delay:.4})},
  breaker(){noise(.08,{v:.6,hp:300,lp:2500});tone(95,.12,{type:'square',v:.35,slide:.5});tone(1900,.04,{type:'square',v:.08,delay:.03})},
  bearStep(pan){tone(42,.45,{v:1,slide:.5,pan});noise(.3,{v:.35,hp:40,lp:420,pan});tone(2200,.03,{type:'square',v:.04,delay:.05,pan})},
  roar(){noise(1.5,{v:.8,hp:60,lp:2600,slide:.3});tone(75,1.5,{type:'sawtooth',v:.55,slide:.5});tone(150,1.4,{type:'sawtooth',v:.3,slide:.45});tone(520,1,{type:'sawtooth',v:.12,slide:.4,delay:.1})},
  hurt(){noise(.7,{v:.6,hp:100,lp:3000,slide:.3});tone(300,.8,{type:'sawtooth',v:.4,slide:.25});tone(90,.9,{type:'square',v:.35,slide:.4})},
  collapse(){for(let i=0;i<7;i++){noise(.3,{v:.5,hp:60,lp:900,delay:i*.22});tone(70-i*5,.4,{v:.6,slide:.5,delay:i*.22})}tone(400,2,{type:'sawtooth',v:.2,slide:.05,delay:.4})},
  thud(pan){tone(60,.35,{v:.8,slide:.4,pan});noise(.15,{v:.3,hp:60,lp:600,pan})},
  /* ruídos de ambiente */
  creak(pan){tone(220+Math.random()*90,.9,{type:'sawtooth',v:.05,slide:.6+Math.random()*.4,pan});noise(.6,{v:.05,hp:600,lp:2000,pan})},
  pipe(pan){tone(88,.5,{type:'triangle',v:.25,slide:.8,pan});noise(.3,{v:.12,hp:100,lp:700,pan});tone(176,.4,{type:'sine',v:.08,delay:.05,pan})},
  distant(pan){tone(55,.3,{v:.4,slide:.6,pan});noise(.2,{v:.1,hp:60,lp:350,pan});tone(52,.3,{v:.35,slide:.6,delay:.5,pan});noise(.2,{v:.1,hp:60,lp:350,delay:.5,pan})},
  radio(pan){noise(.9,{v:.05,hp:700,lp:3200,pan});tone(500+Math.random()*400,.6,{type:'sine',v:.02,slide:.7,delay:.1,pan})},
  glitch(){for(let i=0;i<5;i++){noise(.05,{v:.3,hp:300+Math.random()*2500,lp:9000,delay:i*.05});tone(120+Math.random()*900,.05,{type:'square',v:.07,delay:i*.05})}},
  whoosh(pan){noise(.35,{v:.25,hp:300,lp:3000,slide:.3,pan})}
});
/* o zumbido de fundo cresce e desafina com a tensão (0 a 1) */
function ambientTension(k){
  if(!AC||!amb)return;
  amb.g.gain.value=.05+.07*k;amb.a.frequency.value=55-k*9;amb.b.frequency.value=82.5+k*5.5;
}
