// Desenho em vetor de inimigos, tinta, objetos e cenario. Tudo em unidades do mundo.
const Art=(()=>{
const {INK,PAP,hose,glove,shoe}=Rig,TAU=Math.PI*2,YEL='#f4c20d',GREY='#96928a',CARD='#e2d3b3',FONT="'Titan One',system-ui,sans-serif";
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const easeOut=t=>1-Math.pow(1-cl(t,0,1),3),elastic=t=>t<=0?0:t>=1?1:Math.pow(2,-10*t)*Math.sin((t*10-0.75)*TAU/3)+1;
// aleatorio fixo por semente, para o mesmo borrao ter sempre a mesma forma
const rnd=s=>{const v=Math.sin(s*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const line=(c,w,s=INK)=>{c.lineWidth=w;c.strokeStyle=s;c.lineCap='round';c.lineJoin='round'};
const ell=(c,x,y,rx,ry,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),r,0,TAU)};
function text(c,s,x,y,size,{fill=INK,stroke=PAP,w=0.24,align='center'}={}){
  c.font=`${size}px ${FONT}`;c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
  if(stroke){c.lineWidth=size*w;c.strokeStyle=stroke;c.strokeText(s,x,y)}c.fillStyle=fill;c.fillText(s,x,y);
}
// Olho de torta: branco com pupila cortada que segue o olhar (dx,dy de -1 a 1); lid = palpebra de 0 a 1
function eye(c,x,y,r,dx,dy,lid=0,ang=0){
  c.fillStyle=PAP;line(c,2.4);ell(c,x,y,r,r*1.15);c.fill();c.stroke();
  c.save();ell(c,x,y,r,r*1.15);c.clip();
  const px=x+dx*r*0.42,py=y+dy*r*0.42,a=Math.atan2(-dy,-dx);c.fillStyle=INK;c.beginPath();c.moveTo(px,py);c.arc(px,py,r*0.58,a+0.45,a-0.45+TAU);c.closePath();c.fill();
  if(lid>0){c.translate(x,y);c.rotate(ang);c.fillStyle=INK;c.fillRect(-r*2,-r*2.3,r*4,r*2.3*lid+r*0.3)}
  c.restore();
}
const xEye=(c,x,y,r,col=PAP)=>{line(c,3,col);c.beginPath();c.moveTo(x-r,y-r);c.lineTo(x+r,y+r);c.moveTo(x+r,y-r);c.lineTo(x-r,y+r);c.stroke()};

// ---------- tinta ----------
// Contorno de respingo: centro redondo com bracos de ponta arredondada (g = quanto engordar)
function splatPath(c,r,seed,flat=1,g=0){
  const n=8+Math.floor(rnd(seed)*3);c.beginPath();c.ellipse(0,0,r*0.78+g,(r*0.78+g)*flat,0,0,TAU);
  for(let i=0;i<n;i++){const a=(i+0.5*rnd(seed+i))/n*TAU,R=r*(0.95+rnd(seed+i*7)*0.75),q=r*(0.13+rnd(seed+i*3)*0.13)+g,ca=Math.cos(a),sa=Math.sin(a),w=r*0.3+g,m=q*0.62;
    c.moveTo(ca*r*0.5+sa*w,(sa*r*0.5-ca*w)*flat);c.quadraticCurveTo(ca*r*0.95+sa*m,(sa*r*0.95-ca*m)*flat,ca*R+sa*q,(sa*R-ca*q)*flat);
    c.lineTo(ca*R-sa*q,(sa*R+ca*q)*flat);c.quadraticCurveTo(ca*r*0.95-sa*m,(sa*r*0.95+ca*m)*flat,ca*r*0.5-sa*w,(sa*r*0.5+ca*w)*flat);c.closePath();
    c.moveTo(ca*R+q,sa*R*flat);c.ellipse(ca*R,sa*R*flat,q,q*Math.max(flat,0.45),0,0,TAU)}
}
function splatFill(c,r,seed,col,flat=1,o=2.6){if(col!==INK&&o){splatPath(c,r,seed,flat,o);c.fillStyle=INK;c.fill('nonzero')}splatPath(c,r,seed,flat);c.fillStyle=col;c.fill('nonzero')}
// Mancha: abre com elastico, solta respingos em volta e escorre
function splat(c,s,col=INK){
  const k=elastic(s.age/0.45),fade=cl(s.life/1.2,0,1);if(fade<=0)return;
  c.save();c.globalAlpha=fade;c.translate(s.x,s.y);c.fillStyle=col;
  const flat=s.floor?0.3:1;
  if(!s.floor){const g=easeOut(s.age/2.2);for(let i=0;i<3;i++){const x=(rnd(s.seed+i*3)-0.5)*s.r*1.5,L=s.r*(0.9+rnd(s.seed+i)*1.6)*g;line(c,s.r*(0.2+0.12*rnd(s.seed+9+i)),col);c.beginPath();c.moveTo(x,0);c.lineTo(x,L+s.r*0.3);c.stroke();ell(c,x,L+s.r*0.35,s.r*0.17,s.r*0.24);c.fill()}}
  c.scale(k,k);splatFill(c,s.r,s.seed,col,flat);c.fillStyle=col;
  for(let i=0;i<5;i++){const a=rnd(s.seed+20+i)*TAU,d=s.r*(1.9+rnd(s.seed+30+i));ell(c,Math.cos(a)*d,Math.sin(a)*d*flat,s.r*(0.1+0.14*rnd(s.seed+i)),s.r*(0.1+0.14*rnd(s.seed+i))*Math.max(flat,0.5));c.fill()}
  line(c,s.r*0.14,'rgba(255,255,255,.8)');c.beginPath();c.arc(0,0,s.r*0.42*Math.max(flat,0.5),3.6,4.7);c.stroke();
  c.restore();
}
// Borrao voando: gota que ondula, estica com a velocidade e puxa um fio de tinta
function blot(c,b){
  const tr=b.trail,n=tr.length;c.fillStyle=INK;
  if(n>1){const U=[],D=[];for(let i=0;i<n;i++){const k=i/n,w=Math.sin(b.t*38-i*0.8)*3.4*(1-k),r=1+11*k*k*(1+0.22*Math.sin(i*1.9-b.t*30));U.push([tr[i][0],tr[i][1]+w-r]);D.unshift([tr[i][0],tr[i][1]+w+r])}
    c.beginPath();[...U,[b.x,b.y-11],[b.x,b.y+11],...D].forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill()}
  const a=Math.atan2(b.vy,b.vx),st=1.18+0.14*Math.sin(b.t*40),grow=easeOut(b.t/0.08);
  c.save();c.translate(b.x,b.y);c.rotate(a);c.scale(grow,grow);c.beginPath();
  for(let i=0;i<=20;i++){const q=i/20*TAU,r=15*(1+0.09*Math.sin(q*3+b.t*34));const x=Math.cos(q)*r*st,y=Math.sin(q)*r/st;i?c.lineTo(x,y):c.moveTo(x,y)}
  c.closePath();c.fill();c.rotate(-a);line(c,3.6,'#fff');c.beginPath();c.arc(-1,-1,8.5,3.7,4.75);c.stroke();ell(c,6,-7,1.8,1.8);c.fillStyle='#fff';c.fill();c.restore();
}

// ---------- inimigos ----------
// Aproxima o valor desenhado do valor alvo, para nenhum estado trocar de um quadro para o outro
let frameDt=1/60;const ease=(o,k,v,rate)=>o[k]=o[k]===undefined?v:o[k]+(v-o[k])*(1-Math.exp(-rate*frameDt));
// Derrota comum: coberto de tinta, desaba em mola e vira poca com os olhinhos
function melted(c,e,col=INK){
  const t=e.deadT,k=t<0.12?1+t*2.2:Math.max(0.16,1.26-(t-0.12)*6),w=t<0.12?1-t*1.4:1.05+0.5*elastic((t-0.12)/0.5),f=cl((1.5-t)/0.4,0,1);
  c.save();c.globalAlpha=f;c.translate(e.x,e.y);c.scale(w,k);c.fillStyle=col;c.beginPath();c.moveTo(-34,0);c.bezierCurveTo(-30,-12,-26,-50,0,-50);c.bezierCurveTo(26,-50,30,-12,34,0);c.quadraticCurveTo(0,7,-34,0);c.fill();if(col!==INK){line(c,3);c.stroke()}
  c.restore();if(t<0.95){c.save();c.globalAlpha=f;const y=e.y-Math.max(7,26*k);xEye(c,e.x-8,y,4,col===INK?PAP:INK);xEye(c,e.x+8,y,4,col===INK?PAP:INK);c.restore()}
}
// Ctrl+Z: bola que rola quicando; st = walk | alert | dash
function ctrlz(c,e,look){
  if(e.dead)return melted(c,e);const D=ease(e,'_d',e.dir,14);
  const w=e.t*(e.st==='dash'?15:9),hop=e.st==='alert'?0:Math.abs(Math.sin(w)),land=Math.pow(1-hop,3);
  let y=-hop*(e.st==='dash'?9:13),sy=1+0.13*hop-0.13*land,lean=0.14*e.dir;
  if(e.st==='alert'){const q=e.alertT/0.42;y=-Math.sin(Math.PI*cl(q*1.6,0,1))*30;sy=1+0.28*Math.sin(q*Math.PI*1.6)*(1-q);lean=0}
  if(e.st==='dash')lean=0.34*e.dir;
  lean=ease(e,'_lean',lean,16);y=ease(e,'_y',y,60);sy=ease(e,'_sy',sy,45);
  c.save();c.translate(e.x,e.y);
  c.fillStyle='rgba(22,21,20,.16)';ell(c,0,1,24+y*0.3,4);c.fill();
  // pes pisam alternados
  c.fillStyle=INK;for(const s of [-1,1]){const k=Math.sin(w+(s>0?Math.PI/2:0));ell(c,s*11+D*k*9,-4-Math.max(0,k)*9+(e.st==='alert'?y:0),10,5.5,-0.3*D*Math.max(0,k));c.fill()}
  c.translate(0,y-4);c.rotate(lean);c.scale(1/Math.sqrt(sy),sy);
  c.fillStyle=GREY;line(c,4.2);ell(c,0,-25,25,25);c.fill();c.stroke();
  c.save();ell(c,0,-25,23,23);c.clip();c.fillStyle='rgba(22,21,20,.2)';c.beginPath();c.arc(0,-25,25,0,TAU);c.arc(-7,-32,25,0,TAU,true);c.fill();c.restore();
  // seta de desfazer: puxa para tras e volta
  c.save();c.translate(D*3,-14);c.rotate((e.st==='dash'?-e.t*14:Math.sin(e.t*4)*0.35));line(c,4.6);c.beginPath();c.arc(0,0,7.4,-2.6,1.7);c.stroke();c.fillStyle=INK;c.beginPath();c.moveTo(-13,-3);c.lineTo(-2,-9);c.lineTo(-3,2);c.closePath();c.fill();c.restore();
  const d=D*5,big=e.st==='alert'?1.3:1;eye(c,d-8,-34,7*big,look[0],look[1]);eye(c,d+8,-34,7*big,look[0],look[1]);
  const br=e.st==='alert'?-5:0;line(c,4.4);c.beginPath();c.moveTo(d-17,-46+br);c.lineTo(d-3,-39+br);c.moveTo(d+17,-46+br);c.lineTo(d+3,-39+br);c.stroke();
  c.restore();
  if(e.st==='alert')text(c,'!',e.x,e.y-96-10*Math.sin(cl(e.alertT/0.2,0,1)*Math.PI),34,{fill:'#e0352b'});
}
// Clipe: corpo de arame com pernas de mola que comprimem antes do pulo
function clip(c,e,look){
  if(e.dead)return melted(c,e);
  const D=ease(e,'_d',e.dir,14);let leg=16,st=1,rot=-0.12*e.dir;
  if(e.floor){const k=cl(1-e.hopT/0.38,0,1),l=cl(e.landT/0.3,0,1);leg=16-11*Math.sin(k*Math.PI/2)+(l<1?-9*Math.cos(l*7)*(1-l):0);st=1-0.2*k+0.02*Math.sin(e.t*7)-(l<1?0.16*Math.cos(l*7)*(1-l):0)}
  else{leg=cl(26-Math.abs(e.vy)*0.004,14,28)+(e.vy<0?6:0);st=1+cl(Math.abs(e.vy)/2600,0,0.26);rot=e.dir*cl(e.vy/2600,-0.26,0.26)}
  leg=ease(e,'_leg',leg,38);st=ease(e,'_st',st,30);rot=ease(e,'_rot',rot,13);
  c.save();c.translate(e.x,e.y);
  if(e.floor){c.fillStyle='rgba(22,21,20,.16)';ell(c,0,1,22,4);c.fill()}
  for(const s of [-9,9]){const drag=e.floor?0:-e.dir*4;line(c,3);c.beginPath();for(let i=0;i<=8;i++){const y=-4-leg*i/8,x=s+(i%2?5:-5)*(i&&i<8?1:0)+drag*(1-i/8);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.fillStyle=INK;ell(c,s+drag+e.dir*3,-4,9.5,5,e.floor?0:0.35*e.dir);c.fill()}
  c.translate(0,-leg-2);c.rotate(rot);c.scale((Math.abs(D)<0.12?0.12*(D<0?-1:1):D)/Math.sqrt(st),st);
  const wire=()=>{c.beginPath();c.moveTo(-15,-13);c.lineTo(-15,-46);c.bezierCurveTo(-15,-68,17,-68,17,-46);c.lineTo(17,-12);c.bezierCurveTo(17,3,-6,3,-6,-11);c.lineTo(-6,-41);c.bezierCurveTo(-6,-53,8,-53,8,-41);c.lineTo(8,-15);c.stroke()};
  line(c,11.5);wire();line(c,5.6,'#b9b5ab');wire();line(c,1.6,'rgba(255,255,255,.75)');wire();
  const lx=look[0]*e.dir;eye(c,2,-50,9,lx,look[1],0.16+(e.floor&&e.hopT<0.38?0.25:0),0.2);eye(c,18,-50,9,lx,look[1],0.16+(e.floor&&e.hopT<0.38?0.25:0),-0.2);
  line(c,4);c.beginPath();if(e.floor){c.moveTo(3,-29);c.quadraticCurveTo(11,-36,20,-29);c.stroke()}else{ell(c,12,-29,5,e.vy<0?3.5:7);c.fillStyle=INK;c.fill()}
  c.restore();
}
// Gota de corretivo: pendura sonolenta, acorda, estica, solta, cai e espirra
function drip(c,d,look){
  const W='#fffdf8';
  if(d.dead)return melted(c,{x:d.x,y:d.y,deadT:d.deadT},INK);
  if(d.st==='gone'){return}
  if(d.st==='splash'){const k=easeOut(d.t/0.16),f=cl((0.6-d.t)/0.3,0,1);c.save();c.globalAlpha=f;c.translate(d.x,d.y);c.fillStyle=W;line(c,3);c.beginPath();c.moveTo(-34*k,0);for(let i=0;i<=6;i++){const x=(-28+i*56/6)*k,h=(i%2?26:10)*Math.sin(cl(d.t/0.45,0,1)*Math.PI);c.quadraticCurveTo(x-4,-h,x,-h*1.05-3);c.quadraticCurveTo(x+3,-h*0.4,x+4.6*k,-5)}c.lineTo(34*k,0);c.closePath();c.fill();c.stroke();c.restore();return}
  let len,r=17,top=d.hy,lid=0.55,sc=1;
  if(d.st==='hang'){sc=easeOut((d.grow??1));len=(26+3*Math.sin(d.t*2.6))*sc;r=15*sc+1.2*Math.sin(d.t*2.6)}
  else if(d.st==='stretch'){const k=d.t/0.42;len=28+44*k*k+3*Math.sin(d.t*60)*k;lid=0;r=17-1.5*k}
  c.fillStyle=W;line(c,3.4);
  if(d.st==='fall'){const s=cl(d.vy/1200,0,0.5);c.save();c.translate(d.x,d.y-20);c.scale(1-s*0.4,1+s);c.beginPath();c.moveTo(0,-34);c.bezierCurveTo(4,-18,18,-10,18,2);c.bezierCurveTo(18,26,-18,26,-18,2);c.bezierCurveTo(-18,-10,-4,-18,0,-34);c.closePath();c.fill();c.stroke();c.restore();eye(c,d.x-6,d.y-20,5.5,0,1);eye(c,d.x+6,d.y-20,5.5,0,1);
    c.fillStyle=INK;ell(c,d.x,d.y-9,3.5,4.5);c.fill();return}
  const sw=Math.sin(d.t*1.7)*(d.st==='hang'?3:0),bx=d.x+sw,by=top+len,neck=d.st==='stretch'?lerp(7,2.5,d.t/0.42):8*sc;
  c.beginPath();c.moveTo(d.x-24*sc,top-1);c.quadraticCurveTo(d.x-neck,top+3,d.x-neck*0.8,top+len*0.45);c.quadraticCurveTo(bx-neck,by-r*0.7,bx-r,by);c.bezierCurveTo(bx-r,by+r*1.35,bx+r,by+r*1.35,bx+r,by);c.quadraticCurveTo(bx+neck,by-r*0.7,d.x+neck*0.8,top+len*0.45);c.quadraticCurveTo(d.x+neck,top+3,d.x+24*sc,top-1);c.closePath();c.fill();c.stroke();
  if(sc>0.7){eye(c,bx-6,by+1,5.6,look[0],look[1],lid);eye(c,bx+6,by+1,5.6,look[0],look[1],lid);if(d.st==='stretch'){c.fillStyle=INK;ell(c,bx,by+12,3,3.6);c.fill()}}
}
function tack(c,x,y,t,look,near){
  c.save();c.translate(x,y);const w=Math.sin(t*(near?26:3))*(near?0.05:0.03),sy=near?1+0.05*Math.sin(t*26):1;
  c.save();c.rotate(w);c.scale(1,sy);c.beginPath();c.moveTo(-6,-22);c.quadraticCurveTo(-1,-34,0,-64);c.quadraticCurveTo(1,-34,6,-22);c.closePath();c.fillStyle='#d9d5cb';c.fill();line(c,3.2);c.stroke();line(c,1.6,'#fff');c.beginPath();c.moveTo(-1.6,-28);c.lineTo(-0.4,-48);c.stroke();c.restore();
  c.fillStyle='#7f7b73';line(c,3.6);c.beginPath();c.moveTo(-30,-19);c.lineTo(-30,-3);c.quadraticCurveTo(0,7,30,-3);c.lineTo(30,-19);c.closePath();c.fill();c.stroke();
  c.fillStyle=GREY;ell(c,0,-19,30,7.5);c.fill();c.stroke();
  eye(c,-9,-7,5.2,look[0],look[1],near?0:0.35);eye(c,4,-7,5.2,look[0],look[1],near?0:0.35);line(c,2.4);c.beginPath();c.moveTo(12,-5);c.quadraticCurveTo(18,-3,22,-9);c.stroke();c.restore();
}

// ---------- a Borracha gigante (perseguicao) ----------
function eraser(c,x,y,t,fall=0){
  const w=t*7.5,u=Math.sin(w),b=Math.abs(Math.cos(w));
  c.save();c.translate(x,y);c.rotate(fall);c.scale(1.35,1.35);
  const foot=(o,s)=>{const k=Math.sin(w+o),X=s*52+k*34,Y=-Math.max(0,Math.cos(w+o))*42;hose(c,s*42,-100+b*8,X,Y-42,78,-1,19);c.save();c.translate(X,Y);c.scale(1.5,1.5);shoe(c,0,-30,-0.4*Math.max(0,Math.cos(w+o)),1);c.restore()};
  const arm=(sx,o,front)=>{const k=Math.sin(w*0.5+o),hx=sx+(front?70:-50)+30*k,hy=-190-46*Math.cos(w*0.5+o);hose(c,sx,-190,hx,hy,120,front?-1:1,17);c.save();c.translate(hx,hy);c.scale(1.9,1.9);glove(c,0,0,front?-0.4+0.4*k:-2.4,front?'open':'fist');c.restore()};
  arm(70,2,true);foot(Math.PI,1);foot(0,-1);
  c.save();c.translate(0,b*9);c.rotate(0.13+0.05*u);c.scale(1+0.03*b,1-0.03*b);
  line(c,8);c.fillStyle='#74706a';c.beginPath();c.moveTo(-92,-270);c.lineTo(-64,-296);c.lineTo(106,-282);c.lineTo(84,-256);c.closePath();c.fill();c.stroke();
  c.fillStyle='#8d8982';c.beginPath();c.moveTo(-92,-270);c.lineTo(-78,-92);c.quadraticCurveTo(-76,-74,-56,-72);c.lineTo(62,-64);c.quadraticCurveTo(80,-64,82,-84);c.lineTo(84,-256);c.closePath();c.fill();c.stroke();
  c.fillStyle='#74706a';c.beginPath();c.moveTo(84,-256);c.lineTo(106,-282);c.lineTo(100,-104);c.quadraticCurveTo(96,-84,82,-78);c.closePath();c.fill();c.stroke();
  // faixa de papel
  c.fillStyle=PAP;c.beginPath();c.moveTo(-83,-140);c.lineTo(83,-132);c.lineTo(82,-84);c.quadraticCurveTo(80,-64,62,-64);c.lineTo(-56,-72);c.quadraticCurveTo(-76,-74,-78,-92);c.closePath();c.fill();c.stroke();
  // olhos bravos e dentes
  for(const [ex,r] of [[-22,23],[36,23]]){eye(c,ex,-216,r,0.8,0.35)}
  line(c,13);c.beginPath();c.moveTo(-54,-256);c.lineTo(-4,-232);c.moveTo(70,-248);c.lineTo(18,-230);c.stroke();
  const o=12+8*b;c.fillStyle=INK;c.beginPath();c.moveTo(-46,-180);c.quadraticCurveTo(10,-160,64,-176);c.quadraticCurveTo(58,-160+o*2,8,-152+o*1.6);c.quadraticCurveTo(-40,-156+o,-46,-180);c.closePath();c.fill();line(c,5);c.stroke();
  c.save();c.clip();c.fillStyle=PAP;for(let i=0;i<7;i++){c.beginPath();c.roundRect(-46+i*16,-184,14.5,21+(i%2)*3,3);c.fill()}c.restore();
  c.restore();arm(-66,0,false);c.restore();
}

// ---------- objetos ----------
function paintDrop(c,x,y,t,s=1,col=YEL){
  const w=Math.sin(t*3.4+x*0.02);c.save();c.translate(x,y+w*4);c.rotate(w*0.12);c.scale(s*(1+0.05*Math.sin(t*6.8+x)),s*(1-0.05*Math.sin(t*6.8+x)));
  c.beginPath();c.moveTo(0,-19);c.bezierCurveTo(3,-9,12,-4,12,5);c.bezierCurveTo(12,19,-12,19,-12,5);c.bezierCurveTo(-12,-4,-3,-9,0,-19);c.closePath();c.fillStyle=col;c.fill();line(c,3.4);c.stroke();
  line(c,3,'#fff');c.beginPath();c.arc(0,4,6.6,2.4,3.6);c.stroke();c.restore();
}
function tube(c,x,y,t,s=1,on=true){
  c.save();c.translate(x,y+(on?Math.sin(t*2.6)*5:0));c.rotate(-0.35+(on?Math.sin(t*2)*0.12:0));c.scale(s,s);
  if(on){c.save();c.rotate(t*0.7);c.fillStyle='rgba(244,194,13,.35)';for(let i=0;i<8;i++){c.rotate(TAU/8);c.beginPath();c.moveTo(-3,0);c.lineTo(-9,-48);c.lineTo(9,-48);c.lineTo(3,0);c.fill()}c.restore()}
  line(c,3.6);c.fillStyle=on?'#e9e5da':'rgba(22,21,20,.12)';if(!on)c.strokeStyle='rgba(22,21,20,.45)';
  c.beginPath();c.moveTo(-16,26);c.lineTo(16,26);c.lineTo(13,-12);c.lineTo(6,-18);c.lineTo(-6,-18);c.lineTo(-13,-12);c.closePath();c.fill();c.stroke();
  if(on)c.fillStyle=YEL;c.beginPath();c.rect(-7,-30,14,12);c.fill();c.stroke();c.beginPath();c.moveTo(-14.6,14);c.lineTo(-13.6,-3);c.lineTo(13.6,-3);c.lineTo(14.6,14);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(-15,20);c.lineTo(15,20);c.stroke();c.restore();
}
function crate(c,k){
  const {x,y}=k,s=64,h=k.hitT>0?Math.sin(k.hitT*50)*3:0;c.save();c.translate(x+h,y);c.fillStyle=CARD;line(c,4.4);
  c.beginPath();c.roundRect(2,2,s-4,s-4,3);c.fill();c.stroke();c.fillStyle='rgba(22,21,20,.09)';c.fillRect(4,42,s-8,18);
  c.fillStyle='#f6efdf';c.fillRect(25,3,14,25);line(c,2);c.strokeRect(25,3,14,25);line(c,2.2);c.beginPath();c.moveTo(2,15);c.lineTo(23,15);c.moveTo(41,15);c.lineTo(62,15);c.stroke();
  c.save();c.translate(32,45);c.scale(0.62,0.62);splatFill(c,13,7,YEL);c.restore();c.restore();
}
function spring(c,s){
  const k=s.t<0.6?Math.cos(s.t*22)*Math.exp(-s.t*6):0,h=30+(s.t<0.6?k*26:0);
  c.save();c.translate(s.x,s.y);c.fillStyle=INK;c.beginPath();c.roundRect(-30,-7,60,8,3);c.fill();
  for(const [w,col] of [[7,INK],[3,'#cfcabd']]){line(c,w,col);c.beginPath();for(let i=0;i<=48;i++){const a=i/48*TAU*3.5,y=-7-h*i/48,x=Math.sin(a)*17;i?c.lineTo(x,y+Math.cos(a)*2.5):c.moveTo(x,y)}c.stroke()}
  c.translate(0,-h-7);c.fillStyle='#e0352b';line(c,4);c.beginPath();c.roundRect(-34,-11,68,13,6);c.fill();c.stroke();line(c,2.4,'rgba(255,255,255,.6)');c.beginPath();c.moveTo(-24,-7);c.lineTo(8,-7);c.stroke();c.restore();
}
function ruler(c,m){
  c.save();c.translate(m.x,m.y);c.fillStyle='#ecd9ac';line(c,4.4);c.beginPath();c.roundRect(1,0,m.w-2,24,4);c.fill();c.stroke();line(c,1.8);c.beginPath();for(let x=12,i=0;x<m.w-6;x+=9,i++){c.moveTo(x,2);c.lineTo(x,i%5?7:13)}c.stroke();
  c.fillStyle=PAP;for(const x of [10,m.w-10]){ell(c,x,17,3.4,3.4);c.fill();c.stroke()}c.restore();
}
function note(c,n,t){
  if(n.st==='gone')return;const sh=n.st==='shake'?Math.sin(t*70)*2.6:0;c.save();c.translate(n.x+n.w/2+sh,n.y);
  if(n.st==='fall'){c.globalAlpha=cl(1-n.t/0.9,0,1);c.translate(Math.sin(n.t*9)*22,0);c.rotate(Math.sin(n.t*9)*0.35)}
  const w=n.w/2;c.fillStyle='#fffaf0';line(c,3.8);c.beginPath();c.moveTo(-w,0);c.lineTo(w,0);c.lineTo(w-3,30);c.quadraticCurveTo(w-8,42,w-26,44);c.lineTo(-w+3,40);c.closePath();c.fill();c.stroke();
  c.fillStyle='#d9d1bf';c.beginPath();c.moveTo(w-3,30);c.quadraticCurveTo(w-16,30,w-26,44);c.quadraticCurveTo(w-8,42,w-3,30);c.fill();line(c,2.4);c.stroke();
  line(c,2,'rgba(22,21,20,.35)');c.beginPath();c.moveTo(-w+14,16);c.lineTo(w-22,16);c.moveTo(-w+14,26);c.lineTo(w-44,26);c.stroke();line(c,7);c.beginPath();c.moveTo(-w,1);c.lineTo(w,1);c.stroke();c.restore();
}
function lamp(c,l,t){
  const k=l.on?elastic(l.t/0.7):0;c.save();c.translate(l.x,l.y);
  if(l.on){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=0.62*cl(k,0,1);c.fillStyle=YEL;c.beginPath();c.moveTo(20,-118);c.lineTo(58,-100);c.lineTo(120,0);c.lineTo(-36,0);c.closePath();c.fill();c.restore()}
  c.rotate(l.on?Math.sin(l.t*24)*0.05*Math.exp(-l.t*4):0);
  c.fillStyle='#5d5a54';line(c,4);c.beginPath();c.ellipse(-24,0,26,11,0,Math.PI,TAU);c.closePath();c.fill();c.stroke();
  const up=l.on?-10*k:0;line(c,8);c.beginPath();c.moveTo(-24,-9);c.lineTo(-46,-68);c.lineTo(8,-128+up);c.stroke();line(c,3,'#cfcabd');c.stroke();
  c.fillStyle=INK;ell(c,-46,-68,6,6);c.fill();
  c.translate(10,-126+up);c.rotate(l.on?0.42:0.95);if(l.on){c.fillStyle='#fff4bf';line(c,3);ell(c,10,22,13,11);c.fill();c.stroke()}
  c.fillStyle=l.on?YEL:GREY;line(c,4.2);c.beginPath();c.moveTo(-6,-14);c.lineTo(14,-14);c.quadraticCurveTo(34,0,38,20);c.lineTo(-22,20);c.quadraticCurveTo(-20,-4,-6,-14);c.closePath();c.fill();c.stroke();
  c.restore();
}
function sign(c,s,t){
  const lines=s.text.split('|'),fs=21;c.save();c.translate(s.x,s.y+Math.sin(t*1.3+s.x)*2);c.rotate(-0.03+0.012*Math.sin(t*1.3+s.x));c.font=`${fs}px ${FONT}`;
  const w=Math.max(...lines.map(l=>c.measureText(l).width))+36,h=lines.length*26+26;
  c.fillStyle='rgba(22,21,20,.14)';c.fillRect(-w/2+6,-h/2+7,w,h);c.fillStyle='#fffaf0';line(c,3.4);c.beginPath();c.rect(-w/2,-h/2,w,h);c.fill();c.stroke();
  lines.forEach((l,i)=>text(c,l,0,(i-(lines.length-1)/2)*26+3,fs,{stroke:null}));
  c.fillStyle='#e0352b';line(c,3);ell(c,0,-h/2,7,7);c.fill();c.stroke();c.restore();
}

// ---------- terreno ----------
// Prancheta: aresta de nanquim, tabua com veios e nos, papelao ondulado e sombra preta embaixo
function ground(c,k,l,r){
  const [x,y,w,h]=k,a=Math.max(x,l-30),b=Math.min(x+w,r+30);if(a>=b)return;
  c.save();c.beginPath();c.roundRect(x,y,w,h+40,[16,16,0,0]);c.save();c.clip();
  c.fillStyle='#e8d6b2';c.fillRect(a,y,b-a,64);
  line(c,2,'rgba(70,52,28,.42)');c.beginPath();
  for(let i=0;i<3;i++)for(let xx=Math.floor(a/170)*170+i*57;xx<b;xx+=170){const q=rnd(xx+i),yy=y+22+i*13;c.moveTo(xx,yy);c.bezierCurveTo(xx+30,yy-5*q,xx+60+30*q,yy+5,xx+92+36*q,yy)}
  c.stroke();
  for(let xx=Math.floor(a/430)*430+140;xx<b;xx+=430){const q=rnd(xx+3);if(q>0.35){line(c,2,'rgba(70,52,28,.5)');ell(c,xx+q*120,y+36,12,5);c.stroke();ell(c,xx+q*120,y+36,5,2);c.stroke()}
    if(xx>x+40&&xx<x+w-40){line(c,3);c.beginPath();c.moveTo(xx,y);c.lineTo(xx,y+64);c.stroke();c.fillStyle=INK;for(const d of [-11,11]){ell(c,xx+d,y+22,2.6,2.6);c.fill();ell(c,xx+d,y+50,2.6,2.6);c.fill()}}}
  c.fillStyle='rgba(70,52,28,.16)';c.fillRect(a,y+7,b-a,8);
  c.fillStyle='#cbb48a';c.fillRect(a,y+64,b-a,26);line(c,3);c.beginPath();for(let xx=Math.floor(a/14)*14;xx<=b;xx+=14)c.lineTo(xx,y+(Math.round(xx/14)%2?69:85));c.stroke();line(c,4);c.beginPath();c.moveTo(a,y+64);c.lineTo(b,y+64);c.moveTo(a,y+90);c.lineTo(b,y+90);c.stroke();
  c.fillStyle='#211f1d';c.fillRect(a,y+92,b-a,h);line(c,2.4,'rgba(252,245,234,.1)');c.beginPath();for(let xx=Math.floor(a/46)*46;xx<b;xx+=46){c.moveTo(xx+30,y+100);c.lineTo(xx-20,y+h)}c.stroke();
  c.restore();line(c,5);c.beginPath();c.roundRect(x,y,w,h+40,[16,16,0,0]);c.stroke();line(c,10);c.beginPath();c.moveTo(Math.max(a,x+12),y+3);c.lineTo(Math.min(b,x+w-12),y+3);c.stroke();c.restore();
}
function platform(c,k){
  const [x,y,w]=k;c.save();c.translate(x,y);c.fillStyle='rgba(22,21,20,.12)';c.beginPath();c.roundRect(6,22,w-4,22,8);c.fill();
  c.beginPath();c.moveTo(6,0);c.lineTo(w-6,0);c.quadraticCurveTo(w+1,2,w,12);const n=Math.max(3,Math.round(w/26));for(let i=n;i>=0;i--){const xx=w*i/n,q=rnd(x+i);c.lineTo(xx,26+q*7);if(i)c.lineTo(xx-w/n*0.45,33-q*8)}c.lineTo(0,12);c.quadraticCurveTo(-1,2,6,0);c.closePath();
  c.fillStyle=CARD;c.fill();line(c,3.8);c.stroke();line(c,2.4);c.beginPath();for(let xx=8,i=0;xx<w-5;xx+=9,i++)c.lineTo(xx,i%2?12:22);c.stroke();line(c,9);c.beginPath();c.moveTo(5,3);c.lineTo(w-5,3);c.stroke();c.restore();
}
// Mar de tinta no fundo dos buracos
function inkSea(c,l,r,y,t){
  for(const [o,col,amp,sp] of [[-12,'#4a4640',7,1.1],[4,INK,9,-1.7]]){c.fillStyle=col;c.beginPath();c.moveTo(l,y+400);for(let x=l;x<=r+16;x+=16)c.lineTo(x,y+o+Math.sin(x*0.022+t*sp*2)*amp+Math.sin(x*0.051-t*sp)*4);c.lineTo(r+16,y+400);c.closePath();c.fill()}
  line(c,3,'rgba(255,255,255,.35)');for(let x=Math.floor(l/150)*150;x<r;x+=150){const p=x+30*Math.sin(t+x);c.beginPath();c.moveTo(p,y+24);c.quadraticCurveTo(p+16,y+19,p+32,y+24);c.stroke()}
}
// ---------- fundo do meio: objetos gigantes da mesa, em cinza claro ----------
const MF='#e4dccb',ML='#b9b09c',MD='#d3c9b4';
const MID=[
  (c,t)=>{ // caneca com fumaca
    line(c,9,ML);c.beginPath();c.ellipse(74,-92,40,42,0,-1.6,1.6);c.stroke();c.fillStyle=MF;line(c,6,ML);c.beginPath();c.moveTo(-84,-170);c.lineTo(-74,0);c.lineTo(64,0);c.lineTo(76,-170);c.closePath();c.fill();c.stroke();c.fillStyle=MD;ell(c,-4,-170,80,15);c.fill();c.stroke();
    c.save();c.translate(-4,-80);c.rotate(-0.2);c.fillStyle=MD;splatPath(c,24,12);c.fill();c.restore();
    line(c,6,'rgba(185,176,156,.55)');for(const i of [-30,4,36]){c.beginPath();for(let k=0;k<=14;k++){const y=-196-k*9;c.lineTo(i+Math.sin(k*0.55+t*1.5+i)*11*(k/14+0.25),y)}c.stroke()}},
  (c)=>{ // porta-lapis
    const P=[[-46,-0.16,300,0],[-14,-0.05,350,1],[22,0.07,280,2],[50,0.2,320,0]];for(const [x,a,h,k] of P){c.save();c.translate(x,-60);c.rotate(a);c.fillStyle=k===1?MD:MF;line(c,5,ML);
      if(k===2){c.beginPath();c.roundRect(-9,-h+40,18,h-40,4);c.fill();c.stroke();c.beginPath();c.moveTo(-10,-h+44);c.quadraticCurveTo(-26,-h,0,-h-34);c.quadraticCurveTo(26,-h,10,-h+44);c.closePath();c.fill();c.stroke()}
      else{c.beginPath();c.rect(-14,-h+44,28,h);c.fill();c.stroke();c.beginPath();c.moveTo(-14,-h+44);c.lineTo(0,-h);c.lineTo(14,-h+44);c.closePath();c.fill();c.stroke();c.fillStyle=ML;c.beginPath();c.moveTo(-5,-h+16);c.lineTo(0,-h);c.lineTo(5,-h+16);c.fill()}c.restore()}
    c.fillStyle=MF;line(c,6,ML);c.beginPath();c.moveTo(-78,-150);c.lineTo(-70,0);c.lineTo(70,0);c.lineTo(78,-150);c.closePath();c.fill();c.stroke();c.fillStyle=MD;c.fillRect(-72,-112,145,28)},
  (c)=>{ // livros empilhados
    let y=0;[[210,44,-6],[180,36,14],[196,52,-2],[150,30,20]].forEach(([w,h,o],i)=>{c.fillStyle=i%2?MD:MF;line(c,6,ML);c.beginPath();c.roundRect(-w/2+o,y-h,w,h,[8,2,2,8]);c.fill();c.stroke();line(c,3,ML);c.beginPath();c.moveTo(-w/2+o+22,y-h);c.lineTo(-w/2+o+22,y);c.moveTo(-w/2+o+34,y-h);c.lineTo(-w/2+o+34,y);c.stroke();y-=h})},
  (c)=>{ // esquadro
    c.fillStyle=MF;line(c,6,ML);c.beginPath();c.moveTo(-120,0);c.lineTo(120,0);c.lineTo(-120,-270);c.closePath();c.moveTo(-86,-34);c.lineTo(-86,-178);c.lineTo(42,-34);c.closePath();c.fill('evenodd');c.stroke();line(c,3,ML);c.beginPath();for(let x=-110;x<112;x+=14){c.moveTo(x,0);c.lineTo(x,-12)}c.stroke()},
  (c)=>{ // rolo de fita e papel amassado
    c.fillStyle=MF;line(c,6,ML);ell(c,-20,-82,82,82);c.fill();c.stroke();c.fillStyle=MD;ell(c,-20,-82,58,58);c.fill();c.stroke();c.fillStyle='#f2ebdc';ell(c,-20,-82,44,44);c.fill();c.stroke();
    c.fillStyle=MF;c.beginPath();[[70,0],[60,-30],[82,-62],[116,-66],[146,-42],[150,-10],[136,0]].forEach(p=>c.lineTo(...p));c.closePath();c.fill();c.stroke();line(c,3,ML);c.beginPath();c.moveTo(82,-62);c.lineTo(100,-30);c.lineTo(146,-42);c.moveTo(100,-30);c.lineTo(92,-4);c.stroke()},
];
return {set dt(v){frameDt=v},INK,PAP,YEL,GREY,FONT,TAU,cl,lerp,easeOut,elastic,rnd,line,ell,text,splatPath,splatFill,splat,blot,ctrlz,clip,drip,tack,eraser,paintDrop,tube,crate,spring,ruler,note,lamp,sign,ground,platform,inkSea,MID};
})();
