// Som todo sintetizado na hora (Web Audio), sem arquivos: efeitos de desenho animado e um ragtime em laco.
const Snd=(()=>{
let ac=null,master,sfx,mus,noiseBuf,timer=null,next=0,pos=0,song='main',muted=false;
try{muted=localStorage.getItem('cotoco-mudo')==='1'}catch(e){}
function unlock(){       // precisa nascer dentro de um toque
  if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ac=new AC();
  master=ac.createGain();master.gain.value=muted?0:0.9;const lim=ac.createDynamicsCompressor();master.connect(lim);lim.connect(ac.destination);
  sfx=ac.createGain();sfx.gain.value=0.55;sfx.connect(master);
  // a musica passa por um filtro de radio antigo
  mus=ac.createGain();mus.gain.value=0.2;const hp=ac.createBiquadFilter(),lp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=170;lp.type='lowpass';lp.frequency.value=3100;mus.connect(hp);hp.connect(lp);lp.connect(master);
  noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
}
function tone(f0,f1,dur,{type='triangle',vol=0.4,at=0,out=null,curve=1}={}){
  if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur*curve);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.006);g.gain.exponentialRampToValueAtTime(0.0008,t+dur);o.connect(g);g.connect(out||sfx);o.start(t);o.stop(t+dur+0.02);
}
function noise(dur,f0,f1,{vol=0.4,q=1,at=0,type='bandpass',out=null}={}){
  if(!ac)return;const t=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0008,t+dur);s.connect(f);f.connect(g);g.connect(out||sfx);s.start(t,Math.random()*0.5);s.stop(t+dur+0.02);
}
const FX={
  jump:()=>tone(260,680,0.17,{type:'square',vol:0.13}),
  land:()=>noise(0.09,420,140,{vol:0.32}),
  step:()=>noise(0.035,900,500,{vol:0.1,q:2}),
  skid:()=>noise(0.2,2400,900,{vol:0.13,q:3}),
  throw:()=>{noise(0.13,700,2600,{vol:0.22,q:1.5});tone(420,190,0.1,{vol:0.16})},
  splat:()=>{noise(0.17,1700,240,{vol:0.6,q:0.8});tone(230,70,0.15,{vol:0.4});tone(620,280,0.07,{vol:0.15,at:0.05})},
  kill:()=>{tone(720,110,0.26,{type:'square',vol:0.15});noise(0.13,900,220,{vol:0.4,at:0.02})},
  pogo:()=>tone(300,980,0.13,{type:'triangle',vol:0.4}),
  flip:()=>noise(0.16,500,1900,{vol:0.18,q:2}),
  spring:()=>{for(let i=0;i<6;i++)tone(240+i*70,420+i*110,0.09,{type:'triangle',vol:0.34-i*0.045,at:i*0.045})},
  crate:()=>{noise(0.18,600,150,{vol:0.65});tone(140,60,0.14,{vol:0.4})},
  drop:n=>{const s=[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,n||0)],f=659*Math.pow(2,s/12);tone(f,f,0.12,{vol:0.27});tone(f*2,f*2,0.16,{vol:0.12,at:0.03})},
  tube:()=>[0,4,7,12,16].forEach((s,i)=>tone(523*Math.pow(2,s/12),523*Math.pow(2,s/12),0.24,{type:'square',vol:0.12,at:i*0.07})),
  lamp:()=>{noise(0.03,3000,2400,{vol:0.4});[0,7,12].forEach((s,i)=>tone(440*Math.pow(2,s/12),440*Math.pow(2,s/12),0.3,{vol:0.2,at:0.06+i*0.08}))},
  hurt:()=>{tone(520,130,0.34,{type:'sawtooth',vol:0.17});tone(95,60,0.2,{vol:0.5})},
  alert:()=>{tone(880,1320,0.08,{type:'square',vol:0.09});tone(1320,1320,0.1,{type:'square',vol:0.09,at:0.09})},
  sink:()=>{tone(300,50,0.5,{vol:0.4});noise(0.5,800,150,{vol:0.45})},
  stomp:()=>{tone(80,38,0.24,{type:'sine',vol:0.75});noise(0.1,220,90,{vol:0.4})},
  roar:()=>{tone(150,60,0.8,{type:'sawtooth',vol:0.24});tone(158,64,0.8,{type:'square',vol:0.12})},
  pop:()=>tone(330,860,0.09,{vol:0.36}),
  click:()=>tone(520,780,0.07,{type:'square',vol:0.1}),
  over:()=>[0,-1,-2,-3].forEach((s,i)=>tone(330*Math.pow(2,s/12),(i===3?250:326)*Math.pow(2,s/12),i===3?0.9:0.3,{type:'sawtooth',vol:0.14,at:i*0.32})),
  win:()=>[[0,0],[0,0.12],[0,0.24],[4,0.36],[7,0.54],[4,0.72],[7,0.84],[12,0.98]].forEach(([s,t])=>{const f=523*Math.pow(2,s/12);tone(f,f,t>0.9?0.8:0.16,{type:'square',vol:0.13,at:t});tone(f/2,f/2,t>0.9?0.8:0.16,{vol:0.22,at:t})}),
};
// Ragtime original de 16 compassos: baixo saltado + melodia sincopada. Notas em semitons a partir do do central; '.' = pausa
const CH={C:[-12,[4,7,12]],G:[-17,[-1,5,7]],F:[-19,[0,5,9]],A:[-15,[1,4,7]],D:[-10,[0,2,6]],E:[-20,[2,4,8]],a:[-15,[0,4,9]],d:[-10,[2,5,9]]};
const SONGS={
  main:{bpm:104,ch:'C C G G G G C C C C F F C A D C'.split(' '),mel:`
    16 . 12 16 . 12 7 .|16 . 12 16 . 19 . .|17 . 14 17 . 14 11 .|17 14 17 19 . 14 . .|14 . 11 14 . 11 7 .|14 . 17 19 . 23 . .|24 . 19 16 . 19 12 .|16 15 16 12 . . . .|
    16 . 12 16 . 12 7 .|16 . 19 22 . 19 16 .|21 . 17 21 . 17 12 .|21 20 21 24 . 21 . .|19 . 16 19 . 24 . 23|22 . 19 16 . 13 . .|14 . 18 21 . 19 17 14|12 . 7 11 12 . . .`},
  chase:{bpm:146,ch:'a a E E a a E a d d a a E E a E'.split(' '),mel:`
    9 . 12 16 . 12 9 .|9 8 9 12 . 16 . .|8 . 11 16 . 11 8 .|14 13 14 16 . 8 . .|9 . 12 16 . 21 . .|21 20 21 16 . 12 . .|14 . 11 8 . 11 14 .|12 . 9 . 9 . . .|
    17 . 14 17 . 21 . .|17 16 17 14 . 9 . .|16 . 12 16 . 21 . .|16 15 16 12 . 9 . .|20 . 16 20 . 23 . .|20 19 20 16 . 14 . .|12 . 9 12 . 16 . 21|20 . 16 . 14 . 11 .`},
};
for(const k in SONGS)SONGS[k].notes=SONGS[k].mel.trim().split('|').map(b=>b.trim().split(/\s+/).map(n=>n==='.'?null:+n));
const hz=s=>261.63*Math.pow(2,s/12);
function sched(){
  if(!ac||ac.state!=='running')return;const S=SONGS[song],e=60/S.bpm/2;if(next<ac.currentTime)next=ac.currentTime+0.05;
  while(next<ac.currentTime+0.35){
    const at=next-ac.currentTime,bar=Math.floor(pos/8)%16,i=pos%8,[root,tri]=CH[S.ch[bar]],sw=i%2?e*0.14:0;
    if(i%4===0){const r=hz(root+(i===4?-5:0));tone(r,r,e*1.5,{vol:0.75,at,out:mus})}
    if(i%4===2){for(const n of tri)tone(hz(n),hz(n),e*0.7,{type:'square',vol:0.09,at,out:mus});noise(0.04,5000,3500,{vol:0.13,at,out:mus})}
    const m=S.notes[bar][i];if(m!=null){tone(hz(m),hz(m),e*1.35,{type:'square',vol:0.21,at:at+sw,out:mus});tone(hz(m+12),hz(m+12),e*0.8,{vol:0.13,at:at+sw,out:mus})}
    next+=e;pos=(pos+1)%128;
  }
}
return {
  unlock,play:(n,v)=>{if(ac&&!muted)FX[n]&&FX[n](v)},
  music:n=>{if(n&&n!==song){song=n;pos=0}if(n&&!timer)timer=setInterval(sched,90);if(!n&&timer){clearInterval(timer);timer=null;pos=0}},
  suspend:()=>ac&&ac.suspend().catch(()=>{}),resume:()=>ac&&ac.resume().catch(()=>{}),
  toggle:()=>{muted=!muted;if(ac)master.gain.value=muted?0:0.9;try{localStorage.setItem('cotoco-mudo',muted?'1':'0')}catch(e){}},
  get muted(){return muted},
};
})();
