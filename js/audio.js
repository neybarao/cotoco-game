// Som todo sintetizado (Web Audio), sem arquivos: efeitos de desenho animado e a trilha.
const Snd=(()=>{
let ac=null,master,sfx,mus,noiseBuf,timer=null,next=0,pos=0,song='main',muted=false;
try{muted=localStorage.getItem('cotoco-mudo')==='1'}catch(e){}
function unlock(){       // precisa nascer dentro de um toque
  if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;build(new AC());
}
function build(c){
  ac=c;  master=ac.createGain();master.gain.value=muted?0:0.9;const lim=ac.createDynamicsCompressor();master.connect(lim);lim.connect(ac.destination);
  sfx=ac.createGain();sfx.gain.value=0.55;sfx.connect(master);
  // a musica passa por um filtro de radio antigo
  mus=ac.createGain();mus.gain.value=0.42;const hp=ac.createBiquadFilter(),lp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=95;lp.type='lowpass';lp.frequency.value=3800;mus.connect(hp);hp.connect(lp);lp.connect(master);
  noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
}
function tone(f0,f1,dur,{type='triangle',vol=0.4,at=0,when=null,out=null,curve=1}={}){
  if(!ac)return;const t=(when??ac.currentTime)+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur*curve);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.006);g.gain.exponentialRampToValueAtTime(0.0008,t+dur);o.connect(g);g.connect(out||sfx);o.start(t);o.stop(t+dur+0.02);
}
function noise(dur,f0,f1,{vol=0.4,q=1,at=0,when=null,type='bandpass',out=null}={}){
  if(!ac)return;const t=(when??ac.currentTime)+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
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
// ================= Trilha: ragtime original, tocado por uma bandinha sintetizada =================
// Cada compasso tem 8 semicolcheias. Notas em semitons a partir do do central; '.' = pausa.
// Acorde: [baixo, quinta do baixo, notas da mao esquerda]. 'G/S' troca de acorde no meio do compasso.
const CH={C:[-12,-17,[4,7,12]],S:[-12,-17,[4,7,10]],G:[-17,-10,[-1,5,7]],F:[-19,-12,[0,5,9]],f:[-19,-12,[0,3,9]],B:[-14,-19,[2,5,10]],X:[-13,-19,[2,5,8]],
  A:[-15,-20,[1,4,7]],D:[-10,-15,[0,2,6]],E:[-20,-13,[2,4,8]],a:[-15,-20,[0,4,9]],d:[-10,-15,[2,5,9]]};
const part=(ch,mel)=>({ch:ch.split(' '),mel:mel.trim().split('|').map(b=>b.trim().split(/\s+/).map(n=>n==='.'?null:+n))});
const PARTS={
  A:part('C C G G G G C C C C F F C A D/G C',`
    16 . 12 16 . 12 7 .|16 . 12 16 . 19 . .|17 . 14 17 . 14 11 .|17 14 17 19 . 14 . .|14 . 11 14 . 11 7 .|14 . 17 19 . 23 . .|24 . 19 16 . 19 12 .|16 15 16 12 . . . .|
    16 . 12 16 . 12 7 .|16 . 19 22 . 19 16 .|21 . 17 21 . 17 12 .|21 20 21 24 . 21 . .|19 . 16 19 . 24 . .|25 . 22 19 . 16 13 .|14 . 18 21 . 19 17 14|12 . 7 11 12 . . .`),
  B:part('F F S S S S F F F f B X F D G/S F',`
    . 21 . 24 21 . 17 .|. 21 . 24 21 . 17 .|. 22 . 24 22 . 19 .|. 22 . 24 22 . 16 .|19 18 19 22 . 19 16 .|19 18 19 24 . 22 . .|21 20 21 24 . 21 17 .|21 . 17 . 12 . . .|
    . 21 . 24 21 . 17 .|. 21 . 27 24 . 21 .|22 . 26 29 . 26 22 .|23 . 26 29 . 26 23 .|24 . 21 17 . 21 24 .|26 . 24 21 . 18 . .|19 . 23 26 . 22 19 16|17 . 12 . 17 . . .`),
  P:part('a a E E a a E a d d a a E E a/E a',`
    9 . 12 16 . 12 9 .|9 8 9 12 . 16 . .|8 . 11 16 . 11 8 .|14 13 14 16 . 8 . .|9 . 12 16 . 21 . .|21 20 21 16 . 12 . .|14 . 11 8 . 11 14 .|12 . 9 . 9 . . .|
    17 . 14 17 . 21 . .|17 16 17 14 . 9 . .|16 . 12 16 . 21 . .|16 15 16 12 . 9 . .|20 . 16 20 . 23 . .|20 19 20 16 . 14 . .|12 . 9 12 . 16 . 20|21 . 16 . 9 . . .`),
};
// Forma de cada tema: [parte, instrumento que dobra a melodia]
const SONGS={
  main:{bpm:104,form:[['A',null],['A','cla'],['B','tpt'],['A','cla']]},
  chase:{bpm:138,form:[['P','tpt'],['P','cla']]},
};
const hz=s=>261.63*Math.pow(2,s/12),SR=22050,bank={};
// Instrumentos calculados uma vez por nota e guardados: tocar depois custa quase nada
const VOICE={
  piano:[1.3,(f,o)=>{const A=[1,.6,.36,.24,.15,.1,.06,.04];for(let h=1;h<=8;h++){if(f*h>SR*.45)break;const w=6.28318*f*h*Math.sqrt(1+4e-4*h*h)/SR,d=(2+h*1.2)*Math.pow(f/260,.45)/SR;for(const [m,g] of [[1.0021,.3],[.9979,.24]]){const r=Math.exp(-d),c=2*r*Math.cos(w*m),q=r*r;let y1=0,y2=-Math.sin(w*m)/r*A[h-1]*g;for(let i=0;i<o.length;i++){o[i]+=y1;const y=c*y1-q*y2;y2=y1;y1=y}}}for(let i=0;i<200;i++)o[i]+=(Math.random()*2-1)*.16*(1-i/200)}],
  tuba:[.42,(f,o)=>{let p=0;for(let i=0;i<o.length;i++){const t=i/SR;p+=6.28318*f*(1-.05*Math.exp(-t*45))/SR;const e=Math.min(1,t/.022)*Math.exp(-t*4.2);let v=0;for(let h=1;h<=6;h++)v+=Math.sin(p*h)*Math.pow(h,-1.05)*(h>2?Math.exp(-t*7):1);o[i]=v*e*.55}}],
  cla:[.75,(f,o)=>{let p=0;for(let i=0;i<o.length;i++){const t=i/SR;p+=6.28318*f*(1+.006*Math.sin(t*34)*Math.min(1,t*5))/SR;const e=Math.min(1,t/.02)*Math.exp(-t*1.4);o[i]=e*.42*(Math.sin(p)+.42*Math.sin(p*3)+.2*Math.sin(p*5)+.07*Math.sin(p*2)+(f*7<SR*.45?.08*Math.sin(p*7):0))}}],
  tpt:[.75,(f,o)=>{let p=0;for(let i=0;i<o.length;i++){const t=i/SR;p+=6.28318*f*(1+.007*Math.sin(t*36)*Math.min(1,t*4)-.03*Math.exp(-t*70))/SR;const e=Math.min(1,t/.014)*Math.exp(-t*1.8),c=700+1500*(1-Math.exp(-t*16));let v=0;for(let h=1;h<=9&&f*h<SR*.45;h++){const q=(f*h-c)/900;v+=Math.sin(p*h)*(.12+Math.exp(-q*q))/Math.sqrt(h)}o[i]=v*e*.36}}],
};
function sample(v,n){const k=v+n;if(!bank[k]){const [d,fn]=VOICE[v],o=new Float32Array(Math.floor(d*SR));fn(hz(n),o);const r=600;for(let i=0;i<r;i++)o[o.length-1-i]*=i/r;bank[k]={o}}return bank[k]}
function voice(v,n,t,vol,dur){
  t=Math.max(0,t);
  const b=sample(v,n);if(!b.buf){b.buf=ac.createBuffer(1,b.o.length,SR);b.buf.copyToChannel(b.o,0)}
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b.buf;g.gain.setValueAtTime(vol,t);if(dur){g.gain.setValueAtTime(vol,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+.06)}
  s.connect(g);g.connect(mus);s.start(t);if(dur)s.stop(t+dur+.08);
}
// Prepara as notas aos poucos enquanto a tela de titulo esta aberta, para nao pesar no meio da fase
(function warm(){const L=[];for(const S of Object.values(SONGS))for(const [p,lead] of S.form){const P=PARTS[p];P.mel.flat().forEach(n=>{if(n!=null){L.push(['piano',n]);if(lead)L.push([lead,lead==='cla'?n-3:n]);if(lead==='cla')L.push([lead,n-4])}});
  P.ch.join('/').split('/').forEach(c=>{const [r,q,t]=CH[c];L.push(['tuba',r],['tuba',q]);t.forEach(n=>L.push(['piano',n]))})}
  const go=()=>{let e=L.pop();while(e&&bank[e[0]+e[1]])e=L.pop();if(e){sample(...e);setTimeout(go,24)}};setTimeout(go,500)})();
// Chiado e estalos de disco, em laco
let hiss=null;
function crackle(on){
  if(!on){if(hiss){hiss.stop();hiss=null}return}if(hiss||!ac)return;
  const b=ac.createBuffer(1,SR*5,SR),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.012;
  for(let k=0;k<46;k++){const p=Math.floor(Math.random()*(d.length-60)),v=.08+Math.random()*.3;for(let i=0;i<40;i++)d[p+i]+=(Math.random()*2-1)*v*Math.exp(-i/7)}
  hiss=ac.createBufferSource();hiss.buffer=b;hiss.loop=true;const g=ac.createGain();g.gain.value=.5;hiss.connect(g);g.connect(mus);hiss.start();
}
let heat=0;   // 0 = calmo, 1 = a Borracha esta em cima: a banda acelera e sobe um tom
function beatAt(t,S,e){
  const bars=16*S.form.length,bar=Math.floor(pos/8)%bars,i=pos%8,[pn,lead]=S.form[Math.floor(bar/16)],P=PARTS[pn],k=bar%16,cs=P.ch[k].split('/'),[root,fifth,tri]=CH[cs[i>=4&&cs[1]?1:0]];
  const hum=()=>(Math.random()-.5)*.008,sw=i%2?e*.12:0,m=P.mel[k][i];
  if(i%4===0){const alt=i===4&&!cs[1];voice('tuba',alt?fifth:root,t+hum()*.5,.62)}
  if(i%4===2){for(const n of tri)voice('piano',n,t+hum(),.2,e*1.1);noise(.045,5200,3600,{vol:.1,when:t,out:mus})}
  if(m!=null){let len=1;while(i+len<8&&P.mel[k][i+len]==null)len++;
    const v=.4+(i===0?.07:0)+(i===3?.04:0);voice('piano',m,t+sw+hum(),v,e*len*.96);if(i%4===0||len>1)voice('piano',m-12,t+sw+hum(),v*.42,e*len*.8);
    if(lead)voice(lead,lead==='cla'?m-3-(tri.some(n=>((n-(m-3))%12+12)%12===0)?0:1):m,t+sw+.01,.15,e*len*.9)}
  // virada no fim de cada parte
  if(k===15&&i>4)noise(.06,900+i*150,500,{vol:.22,when:t,out:mus});
  if(bar%4===3&&i===7)tone(1250,1100,.05,{type:'sine',vol:.16,when:t,out:mus});
}
function sched(until){
  if(!ac||(until===undefined&&ac.state!=='running'))return;const lim=until??ac.currentTime+.35,S=SONGS[song];if(next<ac.currentTime)next=ac.currentTime+.05;
  while(next<lim){const e=60/(S.bpm*(1+.24*heat))/4;beatAt(next,S,e);next+=e;pos=(pos+1)%(128*S.form.length)}
}
return {
  unlock,play:(n,v)=>{if(ac&&!muted)FX[n]&&FX[n](v)},
  music:(n,restart)=>{heat=0;if(n&&(n!==song||restart)){song=n;pos=0;next=0}if(n&&!timer)timer=setInterval(()=>{sched();if(ac&&ac.state==='running')crackle(true)},90);if(!n&&timer){clearInterval(timer);timer=null;crackle(false)}},
  heat:v=>{heat+=(v-heat)*0.03},
  suspend:()=>ac&&ac.suspend().catch(()=>{}),resume:()=>ac&&ac.resume().catch(()=>{}),
  toggle:()=>{muted=!muted;if(ac)master.gain.value=muted?0:0.9;try{localStorage.setItem('cotoco-mudo',muted?'1':'0')}catch(e){}},
  get muted(){return muted},
};
})();
