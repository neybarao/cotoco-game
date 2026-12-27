// Cotoco em vetor: corpo tracado dos sprites aprovados, bracos e pernas de borracha desenhados
// por curva. A pose e calculada a cada quadro, entao todo movimento tem intermediarios.
// Unidades: as mesmas dos sprites (255 de altura); (0,0) = chao entre os pes, y para baixo.
const Rig=(()=>{
const INK='#161514',PAP='#fcf5ea',WOODC='#f8dcc4',RED='#e0352b',TAU=Math.PI*2;
const HIP=76,ANKLE=30;          // altura do quadril e do tornozelo
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.max(a,Math.min(b,v));

// ---------- pecas ----------
// Mangueira de borracha: de A a B com comprimento L; o que sobra vira curva para o lado s
function hose(c,ax,ay,bx,by,L,s,w=11){
  const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1,h=Math.sqrt(Math.max(0,L*L-d*d))*0.75*s;
  c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo((ax+bx)/2-dy/d*h,(ay+by)/2+dx/d*h,bx,by);
  c.lineWidth=w;c.lineCap='round';c.strokeStyle=INK;c.stroke();
}
// Luva: uniao de capsulas, primeiro em preto mais grosso e depois em branco
const HANDS={
  fist:[[13,0,14,0,22],[21,-7,22,-7,11],[23,0,25,0,11],[21,7,22,7,11],[10,-10,16,-11,9]],
  open:[[14,0,17,0,21],[16,-5,14,-22,8.5],[22,-5,36,-13,8.5],[23,1,41,1,8.5],[21,7,34,15,8.5]],
};
function glove(c,x,y,rot,kind,flip=1){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(1,flip);c.lineCap='round';
  const caps=HANDS[kind==='open'?'open':'fist'];
  for(const pass of [0,1]){
    c.strokeStyle=pass?PAP:INK;
    c.lineWidth=(pass?0:9)+7;c.beginPath();c.moveTo(3,-6);c.lineTo(3,6);c.stroke();
    for(const [a,b,d,e,w] of caps){c.lineWidth=w+(pass?0:9);c.beginPath();c.moveTo(a,b);c.lineTo(d+0.01,e);c.stroke()}
    if(!pass)continue;
    c.strokeStyle=INK;c.lineWidth=2.6;c.beginPath();c.moveTo(7.5,-9);c.quadraticCurveTo(10,0,7.5,9);
    if(kind!=='open'){c.moveTo(19,-3.5);c.lineTo(27,-3.5);c.moveTo(19,3.5);c.lineTo(28,3.5)}
    c.stroke();
  }
  c.restore();
}
function shoe(c,x,y,rot,flip){
  c.save();c.translate(x,y);c.scale(flip,1);c.rotate(rot);c.lineJoin='round';c.lineCap='round';c.strokeStyle=INK;c.lineWidth=5;c.fillStyle=PAP;
  c.beginPath();c.moveTo(-10,6);c.bezierCurveTo(-13,14,-12,20,-11,24);c.lineTo(50,24);c.bezierCurveTo(56,8,45,-6,30,-5);c.bezierCurveTo(20,-4,16,2,12,6);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(-12,21);c.lineTo(52,21);c.quadraticCurveTo(58,30,49,31);c.lineTo(-8,31);c.quadraticCurveTo(-17,30,-12,21);c.closePath();c.fill();c.stroke();
  c.beginPath();c.ellipse(0,4,11,6,0,0,TAU);c.fill();c.stroke();
  c.lineWidth=7;c.strokeStyle=INK;const bow=()=>{c.beginPath();c.ellipse(13,-3,5,3.4,-0.7,0,TAU);c.moveTo(27,-6);c.ellipse(22,-6,5,3.4,0.5,0,TAU);c.moveTo(17,0);c.lineTo(15,10);c.moveTo(18,0);c.lineTo(24,8);c.stroke()};
  bow();c.lineWidth=3;c.strokeStyle=RED;bow();
  c.restore();
}
function blob(c,x,y,r){
  c.fillStyle=INK;c.beginPath();c.ellipse(x,y,r,r*0.86,-0.4,0,TAU);c.fill();
  c.strokeStyle='#fff';c.lineWidth=r*0.22;c.lineCap='round';c.beginPath();c.arc(x,y,r*0.6,3.5,4.6);c.stroke();
}
// Corpo: pontos em coordenadas do sprite original, passados por uma funcao que entorta o lapis
function body(c,p){
  const B=p.bend;
  const X=(x,y)=>{const t=cl((226-y)/176,0,1.1);return x-161+B*62*t*t},Y=(x,y)=>y-226+Math.abs(B)*8*cl((226-y)/176,0,1)+B*(x-161)*0.35*cl((226-y)/176,0,1);
  const path=(cmds)=>{c.beginPath();for(const k of cmds){const [o,...a]=k,q=[];for(let i=0;i<a.length;i+=2)q.push(X(a[i],a[i+1]),Y(a[i],a[i+1]));
    if(o==='M')c.moveTo(...q);else if(o==='L')c.lineTo(...q);else if(o==='Q')c.quadraticCurveTo(...q);else if(o==='C')c.bezierCurveTo(...q);else c.closePath()}};
  c.lineJoin='round';c.lineCap='round';c.strokeStyle=INK;
  const OUT=[['M',141,199],['C',142,170,137,145,127,119],['L',144,60],['Q',148,49,155,54],['L',199,102],['C',205,118,207,140,203,158],['C',200,172,195,185,190,201],['Q',165,208,141,199],['Z']];
  path(OUT);c.fillStyle=PAP;c.fill();
  // veios da madeira
  c.lineWidth=1.8;path([['M',137,122],['Q',142,134,145,150],['M',145,125],['C',153,146,157,176,154,200]]);c.stroke();
  // ponta apontada e grafite
  path([['M',127,119],['L',144,60],['Q',148,49,155,54],['L',199,102],['Q',190,105,182,100],['Q',179,110,170,110],['Q',163,110,160,105],['Q',155,117,147,117],['Q',142,116,140,112],['Q',135,121,127,119],['Z']]);
  c.fillStyle=WOODC;c.fill();c.lineWidth=4;c.stroke();
  c.lineWidth=1.8;path([['M',149,86],['L',146,99]]);c.stroke();
  path([['M',138,83],['L',144,60],['Q',148,49,155,54],['L',177,78],['Q',173,82,170,79],['Q',166,74,163,76],['Q',160,84,156,82],['Q',153,79,151,80],['Q',148,87,144,85],['Z']]);c.fillStyle=INK;c.fill();
  path([['M',153,55],['L',162,72],['Q',166,69,171,71],['Z']]);c.fillStyle=PAP;c.fill();
  c.lineWidth=5.5;path(OUT);c.stroke();
  face(c,p,X,Y,path);
  // cinta vermelha
  path([['M',138,194],['Q',163,207,191,201],['L',185,224],['Q',160,235,133,218],['Z']]);c.fillStyle=RED;c.fill();c.lineWidth=5.5;c.stroke();
  c.lineWidth=1.8;path([['M',140,200],['Q',162,211,187,206],['M',138,215],['Q',160,227,183,220]]);c.stroke();
  for(const [x,y,rx,ry] of [[148,212,4.6,5],[180,215,3.4,4.8]]){c.beginPath();c.ellipse(X(x,y),Y(x,y),rx,ry,0.1,0,TAU);c.fillStyle=PAP;c.fill();c.lineWidth=2.6;c.stroke()}
}
function face(c,p,X,Y,path){
  const lx=p.lx*3,ly=p.ly*3,eye=p.eyes;
  // olhos
  for(const [x,y,rx,ry] of [[174,140,7.4,13.6],[195,136,5.9,11.8]]){
    const cx=X(x,y)+lx*0.6,cy=Y(x,y)+ly*0.6;
    if(eye==='x'){c.lineWidth=4.5;c.beginPath();c.moveTo(cx-6,cy-7);c.lineTo(cx+6,cy+7);c.moveTo(cx+6,cy-7);c.lineTo(cx-6,cy+7);c.stroke();continue}
    if(eye==='shut'||p.blink>0.6){c.lineWidth=3.6;c.beginPath();c.arc(cx,cy+5,rx+1,Math.PI*1.12,Math.PI*1.88);c.stroke();continue}
    const k=(eye==='wide'?1.22:1)*(1-p.blink*0.8);
    // corte de pizza virado contra o olhar
    const a=Math.PI+Math.atan2(p.ly,Math.max(0.35,1+p.lx))*0.8,g=0.42;
    c.save();c.translate(cx,cy);c.scale(rx/10,ry/10*k);c.beginPath();c.moveTo(1,0);c.arc(0,0,10,a+g,a-g+TAU);c.closePath();c.fillStyle=INK;c.fill();c.restore();
  }
  // sobrancelhas
  const by=eye==='wide'?-6:0,br=eye==='angry'?1:0;c.lineWidth=3.6;
  path(br?[['M',160,115],['L',178,123],['M',189,121],['L',201,113]]:[['M',161,124+by],['Q',165,112+by,175,118+by],['M',187,116+by],['Q',193,108+by,199,117+by]]);c.stroke();
  // boca
  const m=p.mouth;
  if(m==='o'){c.beginPath();c.ellipse(X(182,177),Y(182,177),7,9.5,0.1,0,TAU);c.fillStyle=INK;c.fill()}
  else if(m==='grit'){path([['M',169,163],['Q',182,170,197,167],['L',194,181],['Q',181,185,171,177],['Z']]);c.fillStyle=PAP;c.fill();c.lineWidth=3.4;c.stroke();c.lineWidth=2;path([['M',170,170],['Q',182,177,196,174],['M',178,167],['L',178,181],['M',187,168],['L',186,182]]);c.stroke()}
  else if(m==='frown'){c.lineWidth=4;path([['M',170,182],['Q',182,167,194,181]]);c.stroke()}
  else{
    const g=p.grin;path([['M',168,157],['Q',182,168,199,164],['C',198,164+15*g,192,164+26*g,180,164+26*g],['C',171,164+25*g,168,164+10*g,168,157],['Z']]);c.fillStyle=INK;c.fill();
    c.save();c.clip();c.beginPath();c.ellipse(X(179,162+24*g),Y(179,162+24*g),10,9*g,0,0,TAU);c.fillStyle='#f3b9a2';c.fill();c.restore();c.lineWidth=3;c.stroke();
    c.lineWidth=3;path([['M',163,161],['Q',165,155,171,157]]);c.stroke();
  }
  // nariz
  c.beginPath();c.ellipse(X(200,152)+lx*0.5,Y(200,152)+ly*0.5,10.5,7.4,-0.12,0,TAU);c.fillStyle=PAP;c.fill();c.lineWidth=4.2;c.stroke();
}

// ---------- animador ----------
// Campos continuos da pose: quadril, corpo, pes (x, altura do chao, giro) e maos (relativas ao quadril)
const NUM=['hx','hy','rot','ax','ay','ar','bx','by','br','lx','ly','grin','px','py','pr','qx','qy','qr'];
// a* = pe de tras (perto), b* = pe da frente (longe), p* = mao de perto, q* = mao de longe
function idle(t,wait){
  const w=t*TAU*1.05,b=Math.sin(w),s=Math.sin(w/2),r={hx:5*s,hy:5+4*b,rot:0.045*s,ax:-15,ay:0,ar:0,bx:17,by:0,br:0,lx:0,ly:0,grin:0.95,
    px:-50-3*b,py:-24+5*b,pr:1.75+0.12*s,qx:52+3*b,qy:-24+5*b,qr:1.35+0.12*s};
  if(wait>3){                       // esperando: bate o pe, olha para voce e depois assobia para os lados
    const k=(wait-3)%7;
    if(k<3.5){r.br=-0.32*Math.max(0,Math.sin(t*TAU*2.4));r.px=-33;r.py=-16;r.pr=0.15;r.qx=43;r.qy=-16;r.qr=Math.PI-0.15;r.lx=-0.6;r.ly=0.2;r.grin=0.5}
    else{r.lx=Math.sin(k*2.2);r.ly=-0.5;r.rot+=0.06*Math.sin(k*2.2);r.mouth='o'}
  }
  return r;
}
function run(f,v){                  // f = fase do passo, v = 0..1
  const leg=o=>{const q=((f/TAU+o)%1+1)%1,R=lerp(28,60,v);
    if(q<0.5){const k=q*2;return [lerp(R,-R,k),0,lerp(-0.3,0.35,k*k)*v]}
    const k=(q-0.5)*2,e=k*k*(3-2*k);return [lerp(-R,R,e),Math.sin(k*Math.PI)*lerp(16,40,v),lerp(1.15,-0.45,e)*v]};
  const [ax,ay,ar]=leg(0),[bx,by,br]=leg(0.5),s=Math.cos(f),bob=Math.cos(2*f+0.9);
  return {hx:4*v,hy:6-7*bob*v,rot:0.17*v+0.03*s,ax:ax-4,ay,ar,bx:bx+4,by,br,lx:0.2,ly:0,grin:1.05,
    px:-20-46*s,py:-14-20*Math.abs(s)-4*s,pr:lerp(1.9,-0.5,(1-s)/2),qx:28+44*s,qy:-14-22*Math.abs(s)+4*s,qr:lerp(1.7,-0.5,(1+s)/2)};
}
function create(){
  const a={t:0,phase:0,wait:0,bend:0,bv:0,sq:1,sv:0,flip:0,cur:null,blinkT:2,vx:0,eyes:'open',mouth:'smile',hands:['fist','fist'],shoeL:-1,shoe:-1,fx:0,mode:'',mix:1};
  // s: {vx (unidades de mundo/s), vy, floor, dir, max, throwT(0..1 ou -1), hurt, dizzy, pogo, win, scared}
  a.update=(dt,s)=>{
    a.t+=dt;const v=Math.abs(s.vx)/s.max,t=a.t;let p,k=20,eyes='open',mouth='smile',hands=['fist','fist'],shoeL=1;
    const skid=s.floor&&s.dir&&s.vx*s.dir<-60;
    a.wait=s.floor&&v<0.05&&!s.win&&!s.hurt&&s.throwT<0?a.wait+dt:0;
    if(s.hurt){p={hx:-8,hy:0,rot:-0.5,ax:2,ay:20,ar:-0.6+0.3*Math.sin(t*30),bx:52,by:58,br:-1.1,lx:0,ly:0,grin:1,px:-62,py:-70+8*Math.sin(t*34),pr:-2.4,qx:66,qy:-76-8*Math.sin(t*34),qr:-0.8};eyes='x';mouth='o';hands=['open','open'];k=30}
    else if(s.dizzy){const w=t*7;p={hx:9*Math.sin(w),hy:12,rot:0.16*Math.sin(w),ax:-22,ay:0,ar:0,bx:22,by:0,br:0,lx:Math.cos(w),ly:Math.sin(w),grin:0.4,px:-58,py:-40+10*Math.sin(w),pr:2.6,qx:62,qy:-40-10*Math.sin(w),qr:0.5};mouth='frown';hands=['open','open'];shoeL=-1}
    else if(s.win&&s.floor){        // charleston: joelhos alternados, maos para o alto
      const w=t*TAU*1.6,u=Math.sin(w),A=Math.max(0,u),B=Math.max(0,-u);
      p={hx:12*u,hy:4+9*Math.abs(Math.cos(w)),rot:0.12*u,ax:-20-26*A,ay:42*A,ar:-0.5*A,bx:20+26*B,by:42*B,br:-0.5*B,lx:u*0.5,ly:0,grin:1.2,px:-54,py:-96-24*u,pr:-2-0.4*u,qx:60,qy:-96+24*u,qr:-1.1-0.4*u};hands=['open','open'];shoeL=-1;k=26}
    else if(s.pogo){const w=Math.sin(t*22);p={hx:0,hy:0,rot:0,ax:-20,ay:10+12*w,ar:0.5,bx:20,by:10-12*w,br:0.5,lx:0,ly:-1,grin:1.1,px:-56,py:-52+4*w,pr:2.9,qx:62,qy:-52-4*w,qr:0.25};eyes='angry';mouth='grit';shoeL=-1;k=30}
    else if(!s.floor){
      const u=cl((s.vy+500)/1100,0,1),w=Math.sin(t*26)*u;   // u: 0 subindo, 1 caindo
      p={hx:0,hy:0,rot:lerp(0.12,-0.05,u)*cl(v*1.4,0.2,1),ax:lerp(-26,-34,u),ay:lerp(-6,26,u),ar:lerp(0.9,-0.15,u),bx:lerp(20,38,u),by:lerp(30,18,u),br:lerp(0.35,-0.45,u),lx:0.1,ly:lerp(-0.9,0.9,u),grin:lerp(1.1,0.9,u),
        px:lerp(-34,-62,u),py:lerp(-104,-88,u)+w*16,pr:lerp(-1.9,-2.7,u)+w*0.3,qx:lerp(44,70,u),qy:lerp(-112,-88,u)-w*16,qr:lerp(-1.3,-0.4,u)-w*0.3};
      if(u>0.5)hands=['open','open'];if(s.vy>1000){eyes='wide';mouth='o'}k=18}
    else if(skid){p={hx:-14,hy:14,rot:-0.3,ax:-12,ay:0,ar:0,bx:46,by:4,br:-0.4,lx:0.4,ly:0.3,grin:1,px:-50,py:-86,pr:-2.5,qx:60,qy:-78,qr:-0.6};hands=['open','open'];mouth='grit';eyes='wide';k=26}
    else if(v>=0.05){
      const prev=a.phase;a.phase+=dt*lerp(8.5,19.5,cl(v,0,1));p=run(a.phase,cl(v*1.15,0,1));k=v>0.5?55:30;
      a.step=Math.floor(prev/Math.PI)!==Math.floor(a.phase/Math.PI);
      if(s.scared){eyes='wide';mouth='grit'}
    }else{p=idle(t,a.wait);shoeL=-1;if(p.mouth)mouth=p.mouth;k=14}
    if(s.throwT>=0&&!s.hurt&&!s.pogo){                // o arremesso so usa o braco: da para correr atirando
      const q=s.throwT;
      if(q<0.33){p.px=-44;p.py=-112;p.pr=-1.9;p.rot-=0.16;hands[0]='ink'}
      else{const e=cl((q-0.33)/0.2,0,1);p.px=lerp(-10,74,e);p.py=lerp(-120,-52,e)+cl((q-0.6)*60,0,40);p.pr=lerp(-1.2,0.25,e);p.rot+=0.17;hands[0]='open'}
      eyes='angry';k=Math.max(k,46);
    }
    // troca de estado: a pose nova entra aos poucos em vez de saltar
    const mode=[!!s.hurt,!!s.dizzy,!!s.win,!!s.pogo,!!s.floor,v>=0.05,!!skid].join();if(mode!==a.mode){a.mode=mode;a.mix=0}
    a.mix=Math.min(1,a.mix+dt/0.16);if(!s.hurt)k=lerp(Math.min(k,17),k,a.mix*a.mix);
    if(!a.cur){a.cur={};for(const n of NUM)a.cur[n]=p[n]}
    const f=1-Math.exp(-k*dt);for(const n of NUM)a.cur[n]+=(p[n]-a.cur[n])*f;
    Object.assign(a,{eyes,mouth,hands,shoeL});
    a.shoe+=(shoeL-a.shoe)*(1-Math.exp(-20*dt));if(!a.fx)a.fx=s.face;a.fx+=(s.face-a.fx)*(1-Math.exp(-23*dt));
    // ponta do lapis com inercia (mola) e corpo que achata e estica (mola)
    const acc=(s.vx-a.vx)/Math.max(dt,1e-3);a.vx=s.vx;
    const target=cl(-acc*s.face*0.00011,-0.3,0.3)+(a.wait>0?0.05*Math.sin(t*TAU*0.525-0.6):0)+(s.win?0.16*Math.sin(t*TAU*1.6-0.7):0);
    a.bv+=((target-a.bend)*190-a.bv*11)*dt;a.bend+=a.bv*dt;
    a.sv+=((1-a.sq)*340-a.sv*17)*dt;a.sq=cl(a.sq+a.sv*dt,0.6,1.4);
    a.flip+=((s.pogo?1:0)-a.flip)*(1-Math.exp(-22*dt));
    a.blinkT-=dt;if(a.blinkT<-0.16)a.blinkT=1.6+Math.random()*2.6;
  };
  a.kick=v=>{a.sv+=v};               // positivo estica, negativo achata
  a.draw=(c,x,y,scale)=>{
    const face=Math.abs(a.fx)<0.12?(a.fx<0?-0.12:0.12):a.fx;
    const p=Object.assign({},a.cur,{bend:a.bend,eyes:a.eyes,mouth:a.mouth,blink:a.blinkT<0?1-Math.abs(a.blinkT+0.08)/0.08:0});
    c.save();c.translate(x,y);c.scale(scale*face,scale);
    if(a.flip>0.01){c.translate(0,-125);c.rotate(Math.PI*a.flip);c.translate(0,125)}
    const sy=a.sq,sx=1/Math.sqrt(sy);c.scale(sx,sy);
    const hx=p.hx,hy=-HIP+p.hy,co=Math.cos(p.rot),si=Math.sin(p.rot);
    const B=(u,v)=>[hx+u*co-v*si,hy+u*si+v*co];             // corpo -> tela
    const [sax,say]=B(-17,-40),[sbx,sby]=B(27,-38),[lax,lay]=B(-11,-2),[lbx,lby]=B(12,-2);
    const [pwx,pwy]=B(p.px,p.py),[qwx,qwy]=B(p.qx,p.qy);
    const arm=(ax,ay,bx,by,r,kind,s,L)=>{hose(c,ax,ay,bx,by,L,s);if(kind==='ink')blob(c,bx+Math.cos(r)*30,by+Math.sin(r)*30,17);glove(c,bx,by,r,kind,s>0?1:-1)};
    arm(sbx,sby,qwx,qwy,p.qr+p.rot,a.hands[1],-1,52);
    const foot=(jx,jy,fx,fy,r,flip,s)=>{const X=fx,Y=-ANKLE-fy;hose(c,jx,jy,X,Y+2,58,s,12);shoe(c,X,Y,r,flip)};
    foot(lbx,lby,p.bx,p.by,p.br,1,-1);foot(lax,lay,p.ax,p.ay,p.ar,a.shoe,-a.shoe);
    c.save();c.translate(hx,hy);c.rotate(p.rot);body(c,p);c.restore();
    arm(sax,say,pwx,pwy,p.pr+p.rot,a.hands[0],1,56);
    c.restore();
  };
  return a;
}
return {create,hose,glove,shoe,blob,INK,PAP,RED};
})();
