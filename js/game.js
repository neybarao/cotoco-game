{
const {INK,PAP,YEL,FONT,TAU,cl,lerp,easeOut,elastic,rnd,line,ell,text}=Art;
const PAPER='#f2ede0',FLOOR=600,DEATH=800,LIVES=3,CS=124/255;
const P={SPEED:420,ACCEL:3000,FRICTION:3400,AIR:0.75,G:2400,JUMP:-980,CUT:0.45,MAXFALL:1400,COYOTE:0.1,BUFFER:0.12,THROW_CD:0.26,INV:1.4,SPRING:-1480,POGO:-900};

// ================= Imagens que continuam em bitmap =================
const FILES={buttons:'buttons.png',hud:'hud.png',jar:'jar.png',bg:'bg_world1.jpg',logo:'logo.png'};
const IMG={};let state='loading',toLoad=Object.keys(FILES).length+1,loaded=0;   // loading | title | play | paused | won | over
const ready=()=>{if(++loaded===toLoad)state='title'};
for(const k in FILES){const im=new Image();im.onload=im.onerror=ready;im.src='sprites/'+FILES[k];IMG[k]=im}
(document.fonts&&document.fonts.load?document.fonts.load("20px 'Titan One'"):Promise.resolve()).then(ready,ready);
const cv=document.getElementById('c'),ctx=cv.getContext('2d');

// ================= Tela, areas seguras e layout =================
let W=1280,VH=720,scale=1,dpr=1,portrait=false,gameH=0,panelH=0,cssW=0,cssH=0;
const SA={t:0,r:0,b:0,l:0};
function readSafeArea(){try{const s=getComputedStyle(document.getElementById('sa'));SA.t=parseFloat(s.paddingTop)||0;SA.r=parseFloat(s.paddingRight)||0;SA.b=parseFloat(s.paddingBottom)||0;SA.l=parseFloat(s.paddingLeft)||0}catch(e){}}
function resize(){
  readSafeArea();
  dpr=Math.min(window.devicePixelRatio||1,2);cssW=innerWidth;cssH=innerHeight;cv.width=Math.round(cssW*dpr);cv.height=Math.round(cssH*dpr);
  portrait=cssH>cssW*1.1;
  if(portrait){panelH=Math.round(Math.min(Math.max(cssH*0.27,180),270))+SA.b;gameH=cssH-panelH;W=520;scale=cssW/W;VH=gameH/scale}
  else{panelH=0;gameH=cssH;scale=cssH/680;VH=680;W=cssW/scale}
  layout();makeFilm();
}
const buttons=[{a:'left',f:0,k:0},{a:'right',f:1,k:0},{a:'jump',f:2,k:0},{a:'throw',f:3,k:0}];
const pauseBtn={x:0,y:0,r:22};
function layout(){
  const [L,R,J,T]=buttons;
  if(portrait){
    const ph=panelH-SA.b,u=Math.min(cssW/390,ph/240,1.4),r=44*u,rj=54*u,rt=46*u,y=gameH+ph*0.6;
    L.r=r;R.r=r;J.r=rj;T.r=rt;
    L.x=18*u+r;L.y=y;R.x=L.x+2*r+12*u;R.y=y;J.x=cssW-18*u-rj;J.y=y;T.x=J.x-82*u;T.y=y-74*u;
  }else{
    const s=Math.max(cssH/720,0.6),bl=SA.l,br=SA.r,bb=SA.b;L.r=R.r=T.r=58*s;J.r=68*s;
    L.x=bl+90*s;L.y=cssH-bb-90*s;R.x=bl+230*s;R.y=cssH-bb-90*s;J.x=cssW-br-100*s;J.y=cssH-bb-110*s;T.x=cssW-br-250*s;T.y=cssH-bb-80*s;
  }
  pauseBtn.x=cssW-SA.r-16-pauseBtn.r;pauseBtn.y=SA.t+14+pauseBtn.r;
}
// Acabamento de filme antigo: vinheta e grao prontos em bitmap
let vign=null,grain=[];
function makeFilm(){
  vign=document.createElement('canvas');vign.width=96;vign.height=128;let c=vign.getContext('2d');
  c.scale(1,128/96);const g=c.createRadialGradient(48,46,30,48,48,70);g.addColorStop(0,'rgba(40,28,10,0)');g.addColorStop(1,'rgba(60,40,10,.2)');c.fillStyle=g;c.fillRect(0,0,96,96);
  if(!grain.length)for(let i=0;i<3;i++){const n=document.createElement('canvas');n.width=n.height=128;c=n.getContext('2d');const d=c.createImageData(128,128);for(let j=0;j<d.data.length;j+=4){const v=Math.random()<0.5?0:255;d.data[j]=d.data[j+1]=d.data[j+2]=v;d.data[j+3]=Math.random()*13}c.putImageData(d,0,0);grain.push(c.createPattern(n,'repeat'))}
}

// ================= Progresso salvo =================
const save=Object.assign({open:1,best:{}},(()=>{try{return JSON.parse(localStorage.getItem('cotoco-save'))||{}}catch(e){return {}}})());
const store=()=>{try{localStorage.setItem('cotoco-save',JSON.stringify(save))}catch(e){}};
let sel=Math.min(save.open,LEVELS.length)-1;

// ================= Entrada =================
const keys={},q={jump:false,jumpUp:false,throw:false};
const KEYMAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyJ:'throw',KeyX:'throw',Enter:'throw'};
const pointers=new Map();let usedTouch=false,ui=[];
function held(a){if(keys[a])return true;for(const v of pointers.values())if(v===a)return true;return false}
function btnAt(x,y){let best=null,bd=1e9;for(const b of buttons){const d=Math.hypot(x-b.x,y-b.y);if(d<b.r*1.2&&d<bd){bd=d;best=b.a}}return best}
function press(a){if(a==='jump')q.jump=true;if(a==='throw')q.throw=true}
function release(a){if(a==='jump')q.jumpUp=true}
function mainAction(){
  if(trans)return;
  if(state==='title')go(()=>startLevel(sel),true);
  else if(state==='won'&&screenT>1.6){if(level+1<LEVELS.length){sel=level+1;go(()=>startLevel(sel),true)}else go(toTitle)}
  else if(state==='over'&&screenT>0.6)go(()=>startLevel(level),true);
}
function toTitle(){state='title';screenT=0;Snd.music('main')}
addEventListener('keydown',e=>{
  Snd.unlock();
  if(state==='title'||state==='won'||state==='over'){if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)mainAction()}
    if(state==='title'&&!trans){if(e.code==='ArrowRight'&&sel+1<save.open&&sel+1<LEVELS.length)sel++;if(e.code==='ArrowLeft'&&sel>0)sel--}return}
  if(e.code==='Escape'||e.code==='KeyP'){togglePause();return}
  if(e.code==='KeyM'){Snd.toggle();return}
  if(state==='paused'){togglePause();return}
  const a=KEYMAP[e.code];if(!a)return;e.preventDefault();if(!keys[a])press(a);keys[a]=true});
addEventListener('keyup',e=>{const a=KEYMAP[e.code];if(!a)return;keys[a]=false;if(a==='jump')release(a)});
cv.addEventListener('pointerdown',e=>{
  e.preventDefault();Snd.unlock();usedTouch=usedTouch||e.pointerType!=='mouse';
  if(trans||state==='loading')return;
  if(state!=='play'){
    for(const u of ui)if(Math.abs(e.clientX-u.x)<u.w/2+6&&Math.abs(e.clientY-u.y)<u.h/2+6){Snd.play('click');u.fn();return}
    if(state==='paused')togglePause();else mainAction();return}
  if(Math.hypot(e.clientX-pauseBtn.x,e.clientY-pauseBtn.y)<pauseBtn.r*1.6){togglePause();return}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const a=btnAt(e.clientX,e.clientY);if(a&&!held(a))press(a);pointers.set(e.pointerId,a)});
cv.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId),a=btnAt(e.clientX,e.clientY);
  if(old===a||old==='jump'||old==='throw')return;pointers.set(e.pointerId,(a==='left'||a==='right')?a:null)});
function up(e){const a=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(a&&!held(a))release(a)}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
// o iOS so libera audio em alguns tipos de toque; tenta de novo ao soltar
addEventListener('touchend',()=>Snd.unlock(),{passive:true});
cv.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){if(state==='play')togglePause();Snd.suspend()}else Snd.resume()});

// ================= Estado do jogo =================
// G guarda tudo o que a simulacao muda; fx guarda so enfeite.
let G=null,L=LEVELS[0],level=0,screenT=0,time=0,fx=null,cam={x:0,y:0,vx:0,vy:0},anim=Rig.create(),trans=null,result=null;
// Transicao de iris, como nos desenhos antigos. card = mostra o nome da fase no escuro
function go(mid,card=false){trans={t:0,mid,card,done:false,x:null}}
function startLevel(i){
  level=i;L=LEVELS[i];state='play';pointers.clear();for(const k in keys)keys[k]=false;q.jump=q.jumpUp=q.throw=false;
  const drops=[];for(const [m,x,y,n,a,b] of L.drops)for(let j=0;j<n;j++){const u=n>1?j/(n-1):0.5;
    drops.push(m==='l'?{x:x+j*a,y}:m==='v'?{x,y:y-j*a}:{x:x+(u-0.5)*a,y:y-Math.sin(u*Math.PI)*b})}
  G={p:newPlayer(120,FLOOR),spawn:{x:120,y:FLOOR},lives:LIVES,over:-1,won:false,wonT:0,t:0,kills:0,combo:0,
    solids:L.ground.map(([a,b])=>[a,FLOOR,b-a,400]),plats:L.plat.map(([x,y,w])=>[x,y,w]),
    crates:L.crates.map(([x,y])=>({x,y:y-64,hitT:0})),movers:L.movers.map(([x,y,w,dx,dy,T])=>({x,y,w,ox:x,oy:y,dx,dy,T,mx:0,my:0})),
    notes:L.notes.map(([x,y])=>({x,y,oy:y,w:110,st:'idle',t:0})),springs:L.springs.map(([x,y])=>({x,y,t:9})),lamps:L.lamps.map(([x,y])=>({x,y,on:false,t:0})),
    foes:L.foes.map(([type,x,y,a,b],i)=>({type,x,y,vx:0,vy:0,w:44,h:type==='k'?66:48,min:a,max:b,dir:-1,dead:false,deadT:0,t:i*0.7,hopT:0.6+(i%3)*0.3,landT:9,floor:false,st:'walk',alertT:0,cd:0})),
    drips:L.drips.map(([x,hy])=>({x,hy,y:hy,vy:0,st:'hang',t:x%3,grow:1,dead:false,deadT:0})),
    drops:drops.map(d=>({...d,got:false})),tubes:L.tubes.map(([x,y])=>({x,y,got:false})),blots:[],
    chase:L.chase?{on:false,x:-900,delay:0,done:false,y:FLOOR,vy:0,fall:0,stepT:0}:null};
  G.total=G.drops.length;fx={parts:[],splats:[],stains:[],pops:[],paint:[],shake:0,stop:0,flash:0,trail:0};
  cam={x:Math.max(W/2,120+60),y:camY(FLOOR),vx:0,vy:0};anim=Rig.create();Snd.music(L.music,true);
}
const newPlayer=(x,y)=>({x,y,vx:0,vy:0,w:40,h:100,facing:1,coyote:0,buf:0,cd:0,inv:0,floor:true,t:0,throwT:-1,pending:0,hurtT:0,dizzyT:0,pogo:false,ride:-1,sunk:false,skid:false,held:false,on:null});
function togglePause(){if(trans)return;if(state==='play'&&!G.won){state='paused';pointers.clear();for(const k in keys)keys[k]=false;Snd.music(null)}else if(state==='paused'){state='play';Snd.music(L.music)}}
const over=(l,t,r,b,x,y,w,h)=>r>x&&l<x+w&&b>y&&t<y+h;
const approach=(v,t,d)=>v<t?Math.min(v+d,t):Math.max(v-d,t);

// ---------- enfeites ----------
const sfx=(n,v)=>{if(fx)Snd.play(n,v)};
function burst(x,y,n,{col=INK,v=300,r=5,up=0.5,g=1500,life=0.7,spread=TAU,dir=-Math.PI/2}={}){
  for(let i=0;i<n;i++){const a=dir+(Math.random()-0.5)*spread,s=v*(0.35+Math.random()*0.8);fx.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-v*up*0.4,r:r*(0.5+Math.random()*0.8),life:life*(0.6+Math.random()*0.6),t:0,g,col})}}
function dust(x,y,n,dir=0){for(let i=0;i<n;i++){const s=dir||(i%2?1:-1);fx.parts.push({x:x+(Math.random()-0.5)*16,y:y-4,vx:s*(40+Math.random()*130),vy:-20-Math.random()*60,r:5+Math.random()*7,life:0.32+Math.random()*0.22,t:0,g:-60,puff:true})}}
function pop(x,y,s,size=30,col=PAP){fx.pops.push({x,y,s,size,col,t:0,rot:(Math.random()-0.5)*0.3})}
function splatAt(x,y,r,floor,life=9){fx.splats.push({x,y,r,seed:Math.random()*999,age:0,life,floor});if(fx.splats.length>40)fx.splats.shift()}
const shake=v=>{fx.shake=Math.max(fx.shake,v)},buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

// ---------- colisao ----------
const solidsNow=()=>{const s=G.solids.slice();for(const k of G.crates)s.push([k.x,k.y,64,64,k]);return s};
// one-way: papeloes, reguas e post-its; so seguram quem vem de cima
function tops(){const t=[];for(const k of G.plats)t.push([k[0],k[1],k[2],null]);for(const m of G.movers)t.push([m.x,m.y,m.w,m]);for(const n of G.notes)if(n.st==='idle'||n.st==='shake')t.push([n.x,n.y,n.w,n]);return t}
function move(o,dt,S,T){
  const hw=o.w/2;o.x+=o.vx*dt;o.wall=false;
  for(const k of S)if(over(o.x-hw,o.y-o.h,o.x+hw,o.y,k[0],k[1],k[2],k[3])){if(o.vx>0)o.x=k[0]-hw;else if(o.vx<0)o.x=k[0]+k[2]+hw;else o.x=o.x<k[0]+k[2]/2?k[0]-hw:k[0]+k[2]+hw;o.vx=0;o.wall=true}
  const py=o.y;o.y+=o.vy*dt;o.floor=false;o.head=null;o.on=null;
  for(const k of S)if(over(o.x-hw,o.y-o.h,o.x+hw,o.y,k[0],k[1],k[2],k[3])){if(o.vy>0){o.y=k[1];o.floor=true;o.on=k[4]||null}else if(o.vy<0){o.y=k[1]+k[3]+o.h;o.head=k[4]||true}o.vy=0}
  if(o.vy>=0)for(const k of T)if(o.x+hw>k[0]&&o.x-hw<k[0]+k[2]&&py<=k[1]+6&&o.y>=k[1]){o.y=k[1];o.vy=0;o.floor=true;o.on=k[3]}
}

// ---------- acoes ----------
function breakCrate(k){
  const i=G.crates.indexOf(k);if(i<0)return;G.crates.splice(i,1);sfx('crate');shake(0.16);const x=k.x+32,y=k.y+32;
  burst(x,y,12,{col:'#e2d3b3',v:420,r:9,life:0.8});dust(x,k.y+60,4);pop(x,k.y-10,'CRAC!',26);
  for(let j=0;j<3;j++)G.drops.push({x,y,got:false,vx:(j-1)*110,vy:-430-j%2*90,extra:true,wait:0.25,rest:k.y+44});
}
function kill(e,how){
  if(e.dead)return;e.dead=true;e.deadT=0;e.vx=0;G.kills++;G.combo++;const y=e.y-26;
  sfx('kill');sfx('splat');shake(0.14);fx.stop=0.025;buzz(18);burst(e.x,y,14,{v:430,r:6});splatAt(e.x,e.y+1,24,true,7);
  const c=G.combo;pop(e.x,y-58,c>1?`x${c}!`:['PLOFT!','SPLASH!','POF!','TCHIBUM!'][G.kills%4],c>1?34+Math.min(c,6)*4:28,c>1?YEL:PAP);
  for(let j=0;j<Math.min(c,5);j++)G.drops.push({x:e.x,y,got:false,vx:(j-(Math.min(c,5)-1)/2)*120,vy:-480,extra:true,wait:0.25,rest:e.y-22});
}
function loseLife(){G.lives--;if(G.lives<=0){G.lives=0;G.over=1.1}}
function hurt(dir=0){const p=G.p;if(p.inv>0||G.won||G.over>=0)return;p.inv=P.INV;p.hurtT=0.45;p.dizzyT=0.75;p.pogo=false;p.vx=(dir||-p.facing)*350;p.vy=-520;G.combo=0;sfx('hurt');shake(0.3);fx.stop=0.05;fx.flash=0.12;buzz(60);burst(p.x,p.y-60,8,{col:YEL,v:360,r:6});pop(p.x,p.y-130,'AI!',34,'#e0352b');loseLife()}
function respawn(){
  const p=G.p,s=G.spawn;Object.assign(p,newPlayer(s.x,s.y));p.inv=P.INV;G.combo=0;for(const n of G.notes){n.st='idle';n.y=n.oy;n.t=0}
  if(G.chase&&G.chase.on&&!G.chase.done){G.chase.x=s.x-760;G.chase.delay=1.1}
  anim=Rig.create();
}
// Arremesso com mira assistida: procura o alvo mais proximo a frente e ajusta a curva para acertar
const BLOT_SPEED=950,BLOT_G=500;
function throwBlot(p){
  const x0=p.x+p.facing*42,y0=p.y-58;let best=null,bd=1e9;
  const aim=(tx,ty)=>{const dx=(tx-x0)*p.facing;if(dx>0&&dx<560&&Math.abs(ty-y0)<220&&dx<bd){bd=dx;best=[tx,ty]}};
  for(const e of G.foes)if(!e.dead)aim(e.x,e.y-e.h/2);
  for(const d of G.drips)if(!d.dead&&(d.st==='hang'||d.st==='stretch'||d.st==='fall'))aim(d.x,d.st==='fall'?d.y-22:d.hy+28);
  let vy=-60;if(best){const t=Math.abs(best[0]-x0)/BLOT_SPEED;vy=cl(((best[1]-y0)-0.5*BLOT_G*t*t)/Math.max(t,0.02),-700,600)}
  G.blots.push({x:x0,y:y0,vx:p.facing*BLOT_SPEED,vy,life:1.1,t:0,trail:[]});sfx('throw');
  burst(x0,y0,4,{v:240,r:4,dir:p.facing>0?0:Math.PI,spread:1.4,life:0.4});p.vx-=p.facing*(p.floor?0:40);
}
function startWin(){
  G.won=true;G.wonT=0;const p=G.p;p.vy=-820;p.vx=0;p.pogo=false;p.inv=0;shake(0.5);buzz(120);Snd.music(null);sfx('win');sfx('splat');
  for(let i=0;i<60;i++){const a=-Math.PI/2+(Math.random()-0.5)*2.4,v=500+Math.random()*900;fx.paint.push({x:L.pot+(Math.random()-0.5)*20,y:FLOOR-70,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:6+Math.random()*13,rot:Math.random()*6})}
  const base=G.drops.filter(d=>!d.extra),got=base.filter(d=>d.got).length,tubes=G.tubes.filter(t=>t.got).length,pct=Math.round(got/base.length*100);
  result={pct,tubes,kills:G.kills,foes:L.foes.length+L.drips.length,time:G.t,marks:[true,pct>=80,tubes===3]};
  const n=result.marks.filter(Boolean).length;save.best[level]=Math.max(save.best[level]||0,n);save.open=Math.max(save.open,Math.min(LEVELS.length,level+2));store();
}

// ================= Simulacao =================
function step(dt){
  const p=G.p,active=!G.won&&G.over<0;G.t+=G.won?0:dt;
  // reguas moveis levam o Cotoco junto
  for(const m of G.movers){const u=(1-Math.cos(G.t/m.T*TAU))/2,nx=m.ox+m.dx*u,ny=m.oy+m.dy*u;m.mx=nx-m.x;m.my=ny-m.y;m.x=nx;m.y=ny}
  if(p.ride>=0&&p.floor){const m=G.movers[p.ride];if(m){p.x+=m.mx;p.y=m.y}}
  const S=solidsNow(),T=tops();
  const dir=active&&p.hurtT<=0?(held('right')?1:0)-(held('left')?1:0):0,ctrl=p.floor?1:P.AIR;
  if(dir){if(p.floor&&p.vx*dir<-200&&!p.skid){p.skid=true;sfx('skid');dust(p.x,p.y,5,-dir)}p.facing=dir;p.vx=approach(p.vx,dir*P.SPEED,P.ACCEL*ctrl*dt)}else p.vx=approach(p.vx,0,P.FRICTION*ctrl*(p.hurtT>0?0.3:1)*dt);
  if(!dir||p.vx*dir>0)p.skid=false;
  p.coyote=p.floor?P.COYOTE:p.coyote-dt;
  p.vy=Math.min(p.vy+P.G*(p.pogo&&p.vy>0?1.25:1)*dt,P.MAXFALL);
  if(q.jump){q.jump=false;p.buf=P.BUFFER;
    // no ar e longe do chao: vira de ponta-cabeca e desce de bico
    if(active&&p.coyote<=0&&!p.pogo&&p.hurtT<=0){const near=[...S,...T].some(k=>p.x+18>k[0]&&p.x-18<k[0]+k[2]&&k[1]>=p.y-2&&k[1]-p.y<(p.vy>0?85:10));if(!near){p.pogo=true;p.buf=0;p.vy=Math.min(p.vy,-220);sfx('flip')}}}
  else p.buf-=dt;
  if(active&&p.buf>0&&p.coyote>0&&p.hurtT<=0){p.vy=P.JUMP;p.buf=0;p.coyote=0;p.pogo=false;p.floor=false;anim.kick(5);sfx('jump');dust(p.x,p.y,5);p.held=true}
  if(q.jumpUp){if(p.vy<0&&p.held&&!p.pogo)p.vy*=P.CUT;p.held=false;q.jumpUp=false}
  p.cd-=dt;
  if(q.throw){q.throw=false;if(active&&p.cd<=0&&!p.pogo&&p.hurtT<=0){p.cd=P.THROW_CD;p.throwT=0;p.pending=0.09}}
  if(p.pending>0){p.pending-=dt;if(p.pending<=0)throwBlot(p)}
  if(p.throwT>=0){p.throwT+=dt/0.34;if(p.throwT>=1)p.throwT=-1}
  const wasAir=!p.floor,fallV=p.vy;move(p,dt,S,T);
  p.x=cl(p.x,20,L.w-20);
  p.ride=p.floor&&p.on?G.movers.indexOf(p.on):-1;
  if(p.head&&p.head!==true&&active)breakCrate(p.head);
  if(p.floor){
    if(p.on&&p.on.st==='idle'){p.on.st='shake';p.on.t=0}
    if(p.pogo&&active){
      if(p.on&&p.on.hitT!==undefined){breakCrate(p.on);p.vy=P.POGO;p.floor=false;anim.kick(-6);sfx('pogo')}
      else if(held('jump')){p.vy=-640;p.floor=false;anim.kick(-6);sfx('pogo');dust(p.x,p.y,4);splatAt(p.x,p.y+1,7,true,4)}
      else{p.pogo=false;anim.kick(-6);sfx('land');dust(p.x,p.y,8);shake(0.08);G.combo=0}
    }else if(wasAir){anim.kick(-cl(fallV/170,1.5,7.5));if(fallV>250){sfx('land');dust(p.x,p.y,fallV>800?8:4)}G.combo=0}
  }
  if(p.inv>0)p.inv-=dt;p.t+=dt;p.hurtT=Math.max(p.hurtT-dt,0);p.dizzyT=Math.max(p.dizzyT-dt,0);
  if(p.y>DEATH&&G.over<0&&!p.sunk){p.sunk=true;sfx('sink');burst(p.x,DEATH-60,16,{v:620,r:9,spread:1.6,life:0.9});buzz(60);loseLife();if(G.over<0)go(respawn)}
  const pl=p.x-p.w/2,pr=p.x+p.w/2,pt=p.y-p.h,pb=p.y,hit=(x,y,w,h)=>over(pl,pt,pr,pb,x,y,w,h);

  for(const n of G.notes){if(n.st==='idle')continue;n.t+=dt;if(n.st==='shake'&&n.t>0.55){n.st='fall';n.t=0}else if(n.st==='fall'){n.y+=(120+n.t*260)*dt;if(n.t>0.9){n.st='gone';n.t=0}}else if(n.st==='gone'&&n.t>1.8){n.st='idle';n.y=n.oy;n.t=0}}
  for(const s of G.springs){s.t+=dt;if(p.vy>0&&hit(s.x-32,s.y-46,64,46)&&p.y<s.y+4){p.y=s.y-46;p.vy=P.SPRING;p.held=false;p.pogo=false;p.floor=false;p.coyote=0;s.t=0;anim.kick(8);sfx('spring');dust(s.x,s.y,4);buzz(20)}}
  for(const l of G.lamps){if(l.on)l.t+=dt;else if(active&&hit(l.x-40,l.y-130,80,130)){for(const o of G.lamps)o.last=false;l.on=true;l.t=0;G.spawn={x:l.x,y:l.y};sfx('lamp');burst(l.x+30,l.y-90,10,{col:YEL,v:320,r:5});pop(l.x,l.y-170,'Salvo!',28,YEL)}}
  for(const k of G.crates)k.hitT=Math.max(0,k.hitT-dt);

  // gotas de cor e tubos: a cor roubada mancha o cenario atras
  for(const d of G.drops){
    if(d.got)continue;
    if(d.extra){d.wait-=dt;if(!d.lay){d.vy+=1500*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.vy>0&&d.y>=d.rest){d.y=d.rest;d.lay=true}}if(d.wait<=0){const dx=p.x-d.x,dy=p.y-55-d.y,m=Math.hypot(dx,dy);if(m<230){d.lay=true;d.x+=dx/m*620*dt;d.y+=dy/m*620*dt}}if(d.wait>0)continue}
    if(active&&hit(d.x-20,d.y-22,40,44)){d.got=true;fx.streak=fx.streakT>0?(fx.streak||0)+1:0;fx.streakT=0.9;sfx('drop',fx.streak);burst(d.x,d.y,5,{col:YEL,v:230,r:4,life:0.45});if(!d.extra)fx.stains.push({x:d.x,y:d.y+6,r:30+rnd(d.x)*18,seed:d.x+d.y,t:0})}}
  fx.streakT=(fx.streakT||0)-dt;
  for(const t of G.tubes)if(!t.got&&active&&hit(t.x-28,t.y-36,56,72)){t.got=true;sfx('tube');fx.stop=0.03;burst(t.x,t.y,22,{col:YEL,v:520,r:8});pop(t.x,t.y-60,'TUBO!',40,YEL);fx.stains.push({x:t.x,y:t.y,r:88,seed:t.x,t:0});buzz(40)}

  // Ctrl+Z e Clipe
  for(const e of G.foes){
    if(e.dead){e.deadT+=dt;e.vy+=P.G*dt;move(e,dt,S,T);continue}
    if(Math.abs(e.x-p.x)>1300)continue;
    e.t+=dt;e.landT+=dt;const dx=p.x-e.x;
    if(e.type==='k'){
      const air=!e.floor;if(e.floor){e.vx=0;e.hopT-=dt;if(e.hopT<=0){e.hopT=0.95;e.vy=-780;e.vx=e.dir*170;e.floor=false}}
      e.vy+=P.G*dt;move(e,dt,S,T);if(air&&e.floor){e.landT=0;if(Math.abs(dx)<400)dust(e.x,e.y,3)}
    }else{
      e.cd-=dt;const sees=active&&Math.abs(dx)<270&&Math.abs(p.y-e.y)<70&&dx*e.dir>0;
      if(e.st==='walk'&&sees&&e.cd<=0){e.st='alert';e.alertT=0;sfx('alert')}
      if(e.st==='alert'){e.vx=0;e.alertT+=dt;if(e.alertT>0.42){e.st='dash';e.dashT=1}}
      else if(e.st==='dash'){e.vx=e.dir*285;e.dashT-=dt;if(Math.floor(e.dashT*12)!==Math.floor((e.dashT+dt)*12)&&e.floor)dust(e.x-e.dir*18,e.y,1,-e.dir);if(e.dashT<=0){e.st='walk';e.cd=1.1}}
      else e.vx=e.dir*100;
      e.vy+=P.G*dt;move(e,dt,S,T);
    }
    const od=e.dir;if(e.wall)e.dir=-e.dir;if(e.x<=e.min)e.dir=1;else if(e.x>=e.max)e.dir=-1;if(e.dir!==od&&e.st==='dash'){e.st='walk';e.cd=1.1}
    if(active&&hit(e.x-24,e.y-e.h-4,48,e.h+4)){
      if(p.vy>0&&p.y<e.y-20){kill(e);p.vy=p.pogo?P.POGO:-760;p.held=false;p.floor=false;anim.kick(p.pogo?-6:6);sfx('pogo')}
      else hurt(dx>0?1:-1)}
  }
  G.foes=G.foes.filter(e=>!e.dead||e.deadT<1.5);

  // Tachinhas machucam, menos quando o Cotoco desce de bico: ponta com ponta
  for(const [x,y] of L.tacks)if(active&&(hit(x-26,y-26,52,26)||hit(x-6,y-58,12,34))){if(p.pogo&&p.vy>0){p.vy=P.POGO;p.floor=false;anim.kick(-6);sfx('pogo');pop(x,y-90,'TIM!',28);burst(x,y-60,6,{col:'#fff',v:260,r:3})}else hurt(p.x>x?1:-1)}

  // Gotas de corretivo
  for(const d of G.drips){
    if(d.dead){d.deadT+=dt;continue}
    d.t+=dt;d.grow=Math.min(1,d.grow+dt*1.4);
    if(d.st==='hang'){if(active&&d.grow>=1&&Math.abs(p.x-d.x)<100&&p.y>d.hy+40&&p.y<d.hy+420){d.st='stretch';d.t=0}}
    else if(d.st==='stretch'){if(d.t>0.42){d.st='fall';d.y=d.hy+90;d.vy=0;d.t=0;sfx('pop')}}
    else if(d.st==='fall'){d.vy+=P.G*0.8*dt;const y0=d.y;d.y+=d.vy*dt;const k=[...S,...T].find(b=>d.x>b[0]&&d.x<b[0]+b[2]&&y0<=b[1]+4&&d.y>=b[1]);
      if(k){d.y=k[1];d.st='splash';d.t=0;if(Math.abs(d.x-p.x)<500)sfx('splat')}else if(d.y>DEATH){d.st='gone';d.t=0}if(active&&hit(d.x-15,d.y-44,30,44))hurt()}
    else if(d.st==='splash'){if(d.t>0.6){d.st='gone';d.t=0}}
    else if(d.st==='gone'&&d.t>1.6){d.st='hang';d.t=0;d.y=d.hy;d.grow=0}
  }
  G.drips=G.drips.filter(d=>!d.dead||d.deadT<1.5);

  // Borroes de tinta
  for(const b of G.blots){
    b.tick=(b.tick||0)+dt;if(b.tick>0.015){b.tick=0;b.trail.push([b.x,b.y]);if(b.trail.length>10)b.trail.shift()}
    b.vy+=BLOT_G*dt;b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(Math.random()<18*dt)fx.parts.push({x:b.x,y:b.y,vx:b.vx*0.25,vy:40,r:2+Math.random()*3,life:0.5,t:0,g:1500,col:INK});
    const l=b.x-14,t=b.y-14,r=b.x+14,bt=b.y+14;let dead=false;
    for(const e of G.foes)if(!e.dead&&!dead&&over(l,t,r,bt,e.x-30,e.y-e.h-14,60,e.h+14)){kill(e);dead=true}
    for(const d of G.drips){if(d.dead||dead||d.st==='gone'||d.st==='splash')continue;const f=d.st==='fall';if(over(l,t,r,bt,d.x-24,f?d.y-54:d.hy,48,f?54:76)){d.y=f?d.y:d.hy+60;kill(d);dead=true}}
    if(!dead)for(const k of S)if(over(l,t,r,bt,k[0],k[1],k[2],k[3])){dead=true;if(k[4])breakCrate(k[4]);const top=b.y-b.vy*dt<k[1]+4;sfx('splat');splatAt(top?b.x:(b.vx>0?k[0]:k[0]+k[2]),top?k[1]+2:b.y,top?26:20,top);burst(b.x,b.y,9,{v:320,r:5,life:0.5});break}
    if(!dead&&G.chase&&G.chase.on&&!G.chase.done&&b.x<G.chase.x+110){dead=true;G.chase.delay=Math.max(G.chase.delay,0.28);sfx('splat');splatAt(b.x-20,b.y,20,false,1);pop(b.x,b.y-40,'GRR!',28)}
    if(dead)b.life=0;
  }
  G.blots=G.blots.filter(b=>b.life>0);

  stepChase(dt,active);
  if(active&&Math.abs(p.x-L.pot)<50&&p.y>FLOOR-120)startWin();
  if(G.won){G.wonT+=dt;if(G.wonT>3.1){state='won';screenT=0}}
  if(G.over>=0&&!trans){G.over-=dt;if(G.over<0)go(()=>{state='over';screenT=0;Snd.music(null);sfx('over')})}

  anim.update(dt,{vx:p.vx,vy:p.vy,floor:p.floor,dir,max:P.SPEED,face:p.facing,throwT:p.throwT,hurt:p.hurtT>0,dizzy:p.dizzyT>0&&p.floor||G.over>=0,pogo:p.pogo,win:G.won,scared:G.chase&&G.chase.on&&!G.chase.done&&p.x-G.chase.x<460});
  if(anim.step&&p.floor&&Math.abs(p.vx)>200){anim.step=false;sfx('step');if(Math.abs(p.vx)>380)dust(p.x-p.facing*14,p.y,1,-p.facing)}
  follow(dt);
}
// A Borracha persegue e apaga a fase atras dela. Tinta na cara so atrasa.
function stepChase(dt,active){
  const c=G.chase,p=G.p;if(!c||c.done&&c.y>DEATH+500)return;
  if(!c.on){if(p.x>L.chase.start){c.on=true;c.x=p.x-700;c.delay=0.5;sfx('roar');shake(0.5);pop(p.x,p.y-190,'CORRE!',44,'#e0352b')}return}
  if(c.done){c.vy+=1500*dt;c.y+=c.vy*dt;c.x+=170*dt;c.fall+=dt*0.9;if(!c.wet&&c.y>DEATH-20){c.wet=true;sfx('sink');sfx('stomp');shake(0.8);burst(c.x,DEATH-80,40,{v:900,r:13,spread:1.8,life:1.3});pop(c.x+60,FLOOR-160,'TCHIBUM!',50,YEL)}return}
  if(c.delay>0)c.delay-=dt;else if(active)c.x+=(L.chase.speed+cl((p.x-c.x-370)*0.7,0,260))*dt;
  if(active)Snd.heat(cl(1-(p.x-c.x-230)/330,0,1));
  c.t=(c.t||0)+(c.delay>0?0.25:1)*dt;c.stepT-=dt;if(c.stepT<=0&&c.delay<=0){c.stepT=0.42;const n=p.x-c.x<900;if(n){sfx('stomp');shake(0.07)}burst(c.x+90,FLOOR-10,5,{col:'#b9b5ab',v:360,r:7})}
  if(c.x>L.chase.end){c.done=true;Snd.music('main');c.vy=-300;sfx('roar')}
  if(active&&p.x<c.x+95&&!c.hit){c.hit=true;p.inv=0;hurt(1);if(G.over<0)go(()=>{respawn();c.hit=false})}
}
function stepFx(dt){
  fx.shake=Math.max(0,fx.shake-dt);fx.flash=Math.max(0,fx.flash-dt);
  for(const a of fx.parts){a.t+=dt;a.vy+=a.g*dt;if(a.puff){a.vx*=Math.exp(-5*dt);a.vy*=Math.exp(-3.7*dt)}a.x+=a.vx*dt;a.y+=a.vy*dt}fx.parts=fx.parts.filter(a=>a.t<a.life);
  for(const s of fx.splats){s.age+=dt;s.life-=dt}fx.splats=fx.splats.filter(s=>s.life>0);
  for(const s of fx.stains)s.t+=dt;for(const s of fx.pops)s.t+=dt;fx.pops=fx.pops.filter(s=>s.t<0.95);
  for(const d of fx.paint){d.vy+=1700*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.rot+=dt*8;const k=G.solids.find(b=>d.vy>0&&d.x>b[0]&&d.x<b[0]+b[2]&&d.y>b[1]);if(k){d.dead=true;fx.stains.push({x:d.x,y:k[1]+4,r:d.r*1.5,seed:d.x,t:0,top:true})}else if(d.y>DEATH)d.dead=true}
  fx.paint=fx.paint.filter(d=>!d.dead);
}
// ---------- camera ----------
const camY=y=>{const low=FLOOR+(portrait?150:120)-VH/2;return Math.min(low,Math.max((L.top??-250)+VH/2,y-(portrait?70:60)))};
function follow(dt){
  // mola criticamente amortecida: a camera acelera e freia sem tranco
  const p=G.p,tx=cl(p.x+p.facing*(portrait?46:50)+p.vx*0.2+(G.chase&&G.chase.on&&!G.chase.done?-120:0),W/2,Math.max(W/2,L.w-W/2));
  const spr=(k,v,t,w)=>{const a=(t-cam[k])*w*w-2*w*cam[v];cam[v]+=a*dt;cam[k]+=cam[v]*dt};
  spr('x','vx',tx,9);spr('y','vy',camY(p.y),p.vy>700?15:9);cam.x=cl(cam.x,W/2,Math.max(W/2,L.w-W/2));
}

// ================= Desenho do mundo =================
function drawBackground(){
  const im=IMG.bg;if(!im.width)return;
  const dh=VH*1.12,dw=dh*im.width/im.height,shift=cam.x*0.18,oy=-(VH*0.12)*cl(0.5+(cam.y-150)/1400,0,1);let i=Math.floor(shift/dw);
  ctx.save();ctx.globalAlpha=0.7;
  for(let x=i*dw-shift;x<W;x+=dw,i++){if(((i%2)+2)%2){ctx.save();ctx.translate(x+dw,0);ctx.scale(-1,1);ctx.drawImage(im,0,oy,dw,dh);ctx.restore()}else ctx.drawImage(im,x,oy,dw,dh)}
  ctx.restore();
  // objetos gigantes da mesa, num plano intermediario
  const by=VH/2+(FLOOR+34-cam.y),sx=cam.x*0.5,gap=430;
  for(let n=Math.floor((sx-300)/gap);n*gap-sx<W+300;n++){if(n<0)continue;ctx.save();ctx.translate(n*gap+120+rnd(n+level*9)*130-sx,by);const s=1.05+rnd(n+3)*0.45;ctx.scale(s*(rnd(n+5)>0.5?1:-1),s);Art.MID[(n*2+level)%Art.MID.length](ctx,time);ctx.restore()}
}
function drawParts(front){
  for(const a of fx.parts){if(!!a.puff===front)continue;const k=1-a.t/a.life;
    if(a.puff){const r=a.r*(0.6+(1-k)*1.1);ctx.globalAlpha=Math.min(1,k*1.8);ell(ctx,a.x,a.y,r,r*0.9);ctx.fillStyle=PAP;ctx.fill();line(ctx,2);ctx.stroke();ctx.globalAlpha=1}
    else{const v=Math.hypot(a.vx,a.vy),r=a.r*Math.min(1,k*2.2);ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(a.vy,a.vx));const s=1+Math.min(0.9,v/900);ell(ctx,0,0,r*s,r/s);ctx.fillStyle=a.col;ctx.fill();if(a.col!==INK){line(ctx,2);ctx.stroke()}ctx.restore()}}
}
function drawWorld(){
  const p=G.p;ctx.save();ctx.beginPath();ctx.rect(0,0,W,VH);ctx.clip();drawBackground();
  const z=G.won?1+0.4*easeOut(G.wonT/0.9):1,sh=fx.shake>0?Math.min(0.5,fx.shake)*26:0,px=1/(scale*dpr),snap=v=>Math.round(v/px)*px;
  ctx.save();ctx.translate(W/2,VH/2);
  if(G.won){ctx.translate(0,VH*0.12*easeOut(G.wonT/0.9));ctx.scale(z,z);ctx.translate(-lerp(cam.x,p.x,easeOut(G.wonT/0.9)),-lerp(cam.y,p.y-60,easeOut(G.wonT/0.9)))}else ctx.translate(-snap(cam.x),-snap(cam.y));
  ctx.translate(Math.sin(time*71)*sh,Math.cos(time*83)*sh*0.7);
  const l=cam.x-W/2-40,r=cam.x+W/2+40,vis=(x,m=80)=>x>l-m&&x<r+m;
  // manchas da cor roubada pintando o fundo
  ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=0.72;for(const s of fx.stains)if(!s.top&&vis(s.x,120)){const k=elastic(s.t/0.6);ctx.save();ctx.translate(s.x,s.y);ctx.scale(k,k);Art.splatFill(ctx,s.r,s.seed,'#f7cf3f',1,0);ctx.restore()}ctx.restore();
  for(let i=0;i<L.ground.length-1;i++){const a=L.ground[i][1]-4,b=L.ground[i+1][0]+4;if(a<r&&b>l){const g=ctx.createLinearGradient(0,FLOOR-10,0,FLOOR+110);g.addColorStop(0,'rgba(33,31,29,0)');g.addColorStop(1,'rgba(33,31,29,.75)');ctx.fillStyle=g;ctx.fillRect(a,FLOOR-10,b-a,200)}}
  Art.inkSea(ctx,l,r,DEATH-98,time);
  for(const s of L.signs)if(vis(s[0],200))Art.sign(ctx,{x:s[0],y:s[1],text:s[2]},time);
  for(const k of G.solids)if(k[0]<r&&k[0]+k[2]>l)Art.ground(ctx,k,l,r);
  for(const k of G.plats)if(k[0]<r&&k[0]+k[2]>l)Art.platform(ctx,k);
  for(const m of G.movers)if(vis(m.x,200)){line(ctx,3,'rgba(22,21,20,.22)');ctx.setLineDash([2,12]);ctx.beginPath();ctx.moveTo(m.ox+m.w/2,m.oy+12);ctx.lineTo(m.ox+m.dx+m.w/2,m.oy+m.dy+12);ctx.stroke();ctx.setLineDash([]);Art.ruler(ctx,m)}
  for(const n of G.notes)if(vis(n.x,150))Art.note(ctx,n,time);
  for(const s of fx.stains)if(s.top)Art.splat(ctx,{x:s.x,y:s.y,r:s.r,seed:s.seed,age:s.t,life:9,floor:true},YEL);
  for(const s of fx.splats)if(vis(s.x))Art.splat(ctx,s);
  for(const k of G.crates)if(vis(k.x))Art.crate(ctx,k);
  for(const s of G.springs)if(vis(s.x))Art.spring(ctx,s);
  for(const s of G.lamps)if(vis(s.x,140))Art.lamp(ctx,s,time);
  const look=(x,y)=>{const dx=p.x-x,dy=p.y-60-y,m=Math.hypot(dx,dy)||1;return [dx/m,dy/m]};
  for(const [x,y] of L.tacks)if(vis(x))Art.tack(ctx,x,y,time+x,look(x,y),Math.abs(p.x-x)<150);
  for(const d of G.drops)if(!d.got&&vis(d.x))Art.paintDrop(ctx,d.x,d.y,time,d.extra?0.8:1);
  for(const t of G.tubes)if(!t.got&&vis(t.x))Art.tube(ctx,t.x,t.y,time+t.x);
  // pote de cor: a tampa estoura e o amarelo toma o mundo
  if(G.won){const R=Math.max(0,G.wonT-0.15)*1500;ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=Math.min(0.6,G.wonT*1.2);ctx.fillStyle=YEL;ell(ctx,L.pot,FLOOR-60,R,R);ctx.fill();ctx.restore();sunburst(ctx,p.x,p.y-60,1100,Math.min(0.55,Math.max(0,G.wonT-0.35)*1.2),YEL)}
  if(vis(L.pot,150)&&(!G.won||G.wonT<0.6)){ctx.save();if(G.won)ctx.globalAlpha=1-G.wonT/0.6;else sunburst(ctx,L.pot,FLOOR-60,130+8*Math.sin(time*3),0.3,YEL);const b=Math.sin(time*3),s=(G.won?0.5+G.wonT*0.3:0.5);ctx.translate(L.pot,FLOOR-4+b*3);ctx.rotate(0.05*Math.sin(time*2.2));ctx.scale(s*(1+0.02*b),s*(1-0.02*b));ctx.drawImage(IMG.jar,(G.won?3:0)*256,0,256,288,-128,-276,256,288);ctx.restore()}
  drawParts(true);
  for(const d of G.drips)if(vis(d.x))Art.drip(ctx,d,look(d.x,d.hy));
  for(const e of G.foes)if(vis(e.x))Art[e.type==='k'?'clip':'ctrlz'](ctx,e,look(e.x,e.y-30));
  for(const b of G.blots)Art.blot(ctx,b);
  if(G.chase&&G.chase.on)drawChase(l);
  if(!p.sunk){if(!p.floor){const g=[...G.solids,...G.plats].filter(k=>p.x>k[0]&&p.x<k[0]+k[2]&&k[1]>=p.y).reduce((m,k)=>Math.min(m,k[1]),1e9);if(g<1e9){const k=cl(1-(g-p.y)/420,0.25,1);ctx.fillStyle=`rgba(22,21,20,${0.2*k})`;ell(ctx,p.x,g+2,30*k,5*k);ctx.fill()}}
    ctx.save();if(p.inv>0&&p.hurtT<=0)ctx.globalAlpha=0.72+0.28*Math.cos(p.inv*26);anim.draw(ctx,p.x,p.y+2,CS);ctx.restore();
    if(p.dizzyT>0||G.over>=0)for(let i=0;i<3;i++){const a=time*6+i*TAU/3;star(ctx,p.x+Math.cos(a)*36,p.y-132+Math.sin(a)*9,8,Math.sin(a)>-0.2?YEL:PAP)}}
  drawParts(false);
  for(const d of fx.paint){ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.rot);Art.splatFill(ctx,d.r,d.r,YEL);ctx.restore()}
  for(const s of fx.pops){const k=elastic(s.t/0.5),o=cl((0.95-s.t)/0.2,0,1);ctx.save();ctx.globalAlpha=o;ctx.translate(s.x,s.y-30*easeOut(s.t/0.9));ctx.rotate(s.rot);ctx.scale(k,k);text(ctx,s.s,0,0,s.size,{fill:s.col,stroke:INK,w:0.3});ctx.restore()}
  ctx.restore();
  if(fx.flash>0){ctx.fillStyle=`rgba(255,250,240,${fx.flash*4})`;ctx.fillRect(0,0,W,VH)}
  film(W,VH);ctx.restore();
}
function film(w,h){
  if(vign)ctx.drawImage(vign,0,0,w,h);const n=Math.floor(time*24);ctx.save();ctx.translate(-(n*37%128),-(n*71%128));ctx.fillStyle=grain[n%3];ctx.fillRect(0,0,w+128,h+128);ctx.restore();
  if(rnd(n)>0.97){line(ctx,1.2,'rgba(255,252,240,.5)');const x=rnd(n+1)*w;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+3,h);ctx.stroke()}
}
function star(c,x,y,r,col){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*0.46:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fillStyle=col;c.fill();line(c,2.4);c.stroke()}
function sunburst(c,x,y,R,a,col,sp=0.5){c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(time*sp);c.fillStyle=col;c.beginPath();for(let i=0;i<14;i++){c.moveTo(0,0);c.arc(0,0,R,i*TAU/14,(i+0.5)*TAU/14);c.lineTo(0,0)}c.fill();c.restore()}
// A parte ja apagada vira papel em branco, com a borda rasgada e farelos
function drawChase(l){
  const c=G.chase,e=c.x-20;
  if(e>l){ctx.fillStyle='#fbf8f0';ctx.beginPath();const y0=cam.y-VH,y1=cam.y+VH;ctx.moveTo(l-60,y0);for(let y=y0,i=0;y<=y1;y+=34,i++)ctx.lineTo(e+(i%2?20:-14)*(0.6+rnd(i+Math.floor(c.x/60))),y);ctx.lineTo(l-60,y1);ctx.closePath();ctx.fill();line(ctx,3,'rgba(22,21,20,.3)');ctx.setLineDash([8,12]);ctx.stroke();ctx.setLineDash([])}
  Art.eraser(ctx,c.x,c.y+4,c.t||0,c.fall);
}

// ================= HUD, controles e telas (pixels CSS) =================
function hudIcon(i,x,y,size){ctx.drawImage(IMG.hud,i*128,0,128,128,x,y,size,size)}
function drawHUD(){
  const s=cl(cssW/430,0.8,1.15),size=36*s,x0=SA.l+12,y0=SA.t+12;
  for(let i=0;i<LIVES;i++)hudIcon(i<G.lives?1:2,x0+i*size*0.78,y0,size);
  const got=G.drops.reduce((n,d)=>n+(d.got?1:0),0),k=fx.streakT>0.7?1+(fx.streakT-0.7)*1.2:1,ex=x0+LIVES*size*0.78+22*s;
  Art.paintDrop(ctx,ex,y0+size/2-2,0,0.85*s*k);text(ctx,String(got),ex+19*s,y0+size/2+2,22*s,{align:'left',stroke:PAPER});
  G.tubes.forEach((t,i)=>Art.tube(ctx,ex+82*s+i*25*s,y0+size/2,0,0.5*s,t.got));
  hudIcon(3,pauseBtn.x-pauseBtn.r,pauseBtn.y-pauseBtn.r,pauseBtn.r*2);
}
function drawPanel(){
  if(portrait){ctx.fillStyle='#211f1d';ctx.fillRect(0,gameH,cssW,panelH);ctx.fillStyle=INK;ctx.fillRect(0,gameH,cssW,6);ctx.fillStyle='rgba(252,245,234,.14)';ctx.fillRect(0,gameH+6,cssW,2)}
  for(const b of buttons){const on=held(b.a);b.k+=((on?1:0)-b.k)*0.4;const r=b.r*(1-0.1*b.k);ctx.save();if(!portrait)ctx.globalAlpha=on?0.95:0.72;ctx.drawImage(IMG.buttons,(b.f+(on?4:0))*256,0,256,256,b.x-r,b.y-r+b.k*3,r*2,r*2);if(on&&portrait){ell(ctx,b.x,b.y+b.k*3,r*0.94,r*0.94);line(ctx,3,PAPER);ctx.stroke()}ctx.restore()}
}
let themeColor='';
function setThemeColor(c){if(c===themeColor)return;themeColor=c;const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',c)}
// Botao no estilo do logo: contorno preto grosso e sombra dura
function cta(label,x,y,size,{fill=YEL,fn=null,pulse=true}={}){
  ctx.save();ctx.font=`${size}px ${FONT}`;const w=ctx.measureText(label).width+size*1.7,h=size*2.1,k=pulse?1+0.035*Math.sin(time*4):1;
  ctx.translate(x,y);ctx.scale(k,k);ctx.fillStyle=INK;ctx.beginPath();ctx.roundRect(-w/2,-h/2+size*0.24,w,h,h/2);ctx.fill();
  ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,h/2);ctx.fill();line(ctx,Math.max(3,size*0.16));ctx.stroke();
  text(ctx,label,0,size*0.08,size,{stroke:null});ctx.restore();if(fn)ui.push({x,y,w,h,fn});return w;
}
function soundBtn(x,y,r=20){
  ell(ctx,x,y+3,r,r);ctx.fillStyle=INK;ctx.fill();ell(ctx,x,y,r,r);ctx.fillStyle=PAP;ctx.fill();line(ctx,3);ctx.stroke();
  ctx.save();ctx.translate(x-2,y);ctx.scale(r/20,r/20);ctx.fillStyle=INK;ctx.beginPath();ctx.moveTo(-9,-4);ctx.lineTo(-4,-4);ctx.lineTo(3,-10);ctx.lineTo(3,10);ctx.lineTo(-4,4);ctx.lineTo(-9,4);ctx.closePath();ctx.fill();line(ctx,2.6);ctx.beginPath();
  if(Snd.muted){ctx.moveTo(7,-4);ctx.lineTo(14,4);ctx.moveTo(14,-4);ctx.lineTo(7,4)}else{ctx.arc(3,0,6,-0.8,0.8);ctx.moveTo(3+11*Math.cos(0.8),-11*Math.sin(0.8));ctx.arc(3,0,11,-0.8,0.8)}ctx.stroke();ctx.restore();
  ui.push({x,y,w:r*2,h:r*2,fn:()=>Snd.toggle()});
}
const demo=Rig.create();
// Titulo ao vivo: o Cotoco foge da Borracha enquanto a mesa corre atras dele
function drawTitle(dt){
  setThemeColor('#fdf7eb');ctx.fillStyle='#fdf7eb';ctx.fillRect(0,0,cssW,cssH);
  const land=!portrait,u=Math.min(cssW/390,cssH/(land?430:760)),fy=land?cssH*0.86:cssH*0.70,cx=land?cssW*0.7:cssW*0.6,ts=Math.round(cl(26*u,19,32)),v=300;
  sunburst(ctx,cx,fy-120*u,Math.max(cssW,cssH),0.13,YEL,0.12);
  ctx.save();ctx.translate(0,fy);ctx.scale(u,u);const ww=cssW/u;
  for(let i=0;i<5;i++){const g=330,x=((i*g-time*v*0.3)%(5*g)+5*g)%(5*g)-150;ctx.save();ctx.globalAlpha=0.75;ctx.translate(x,4);ctx.scale(0.72,0.72);Art.MID[i](ctx,time);ctx.restore()}
  ctx.save();ctx.translate(-(time*v)%430,0);Art.ground(ctx,[-900,0,ww+2400,900],-60,ww+520);ctx.restore();
  ctx.save();ctx.scale(0.78,0.78);Art.eraser(ctx,(cx/u-150+10*Math.sin(time*1.1))/0.78,4,time);ctx.restore();
  demo.update(dt,{vx:420,vy:0,floor:true,dir:1,max:420,face:1,throwT:-1,scared:Math.sin(time*0.8)>0.6});demo.draw(ctx,cx/u+74+16*Math.sin(time*0.9),2,0.62,1);
  for(let i=0;i<4;i++){const k=(time*3+i/4)%1;ctx.globalAlpha=1-k;ell(ctx,cx/u+52-k*80,-6-k*16,5+k*9,5+k*8);ctx.fillStyle=PAP;ctx.fill();line(ctx,2);ctx.stroke()}ctx.globalAlpha=1;
  ctx.restore();
  const lg=IMG.logo,lw=land?Math.min(cssW*0.42,cssH*0.95):Math.min(cssW*0.94,cssH*0.6),lh=lw*lg.height/lg.width,lx=land?SA.l+cssW*0.25:cssW/2,ly=land?cssH*0.34:SA.t+cssH*0.035+lh/2+26;
  ctx.save();ctx.translate(lx,ly);ctx.rotate(0.018*Math.sin(time*1.6));const b=1+0.012*Math.sin(time*3.2);ctx.scale(b,1/b);ctx.drawImage(lg,-lw/2,-lh/2,lw,lh);ctx.restore();
  // escolha de fase
  const py=land?cssH*0.66:cssH-SA.b-ts*5.6,by=land?cssH*0.84:cssH-SA.b-ts*2.3,r=ts*0.98;
  LEVELS.forEach((lv,i)=>{const x=lx+(i-1)*r*2.75,open=i<save.open;ctx.save();ctx.translate(x,py);if(i===sel){const k=1.12+0.03*Math.sin(time*5);ctx.scale(k,k)}
    ell(ctx,0,r*0.16,r,r);ctx.fillStyle=INK;ctx.fill();ell(ctx,0,0,r,r);ctx.fillStyle=i===sel?YEL:open?PAP:'#8d8982';ctx.fill();line(ctx,3.4);ctx.stroke();
    if(open)text(ctx,`1-${i+1}`,0,2,r*0.86,{stroke:null});else{ctx.fillStyle=INK;ctx.beginPath();ctx.roundRect(-r*0.36,-r*0.1,r*0.72,r*0.56,3);ctx.fill();line(ctx,r*0.15);ctx.beginPath();ctx.arc(0,-r*0.1,r*0.24,Math.PI,0);ctx.stroke()}
    for(let j=0;j<3;j++)star(ctx,(j-1)*r*0.62,r*1.05,r*0.3,j<(save.best[i]||0)?YEL:'#6d6962');ctx.restore();
    if(open)ui.push({x,y:py,w:r*2,h:r*2.2,fn:()=>{if(sel===i)mainAction();else sel=i}})});
  cta('Jogar',lx,by,ts,{fn:mainAction});soundBtn(cssW-SA.r-34,SA.t+34);
  if(!usedTouch&&land&&matchMedia('(pointer:fine)').matches)text(ctx,'setas andam · espaço pula (de novo no ar: golpe) · J tinta · P pausa · M som',cssW/2,cssH-14,13,{stroke:'#e8d6b2'});
}
// Fechamento da fase: o amarelo toma a tela, o Cotoco danca e as marcas carimbam uma a uma
function drawWon(dt){
  setThemeColor(YEL);ctx.fillStyle=YEL;ctx.fillRect(0,0,cssW,cssH);const land=!portrait,t=screenT,u=Math.min(cssW/390,cssH/(land?430:780));
  const cx=land?cssW*0.27:cssW/2,fy=land?cssH*0.86:cssH*0.545,rx=land?cssW*0.68:cssW/2;
  sunburst(ctx,cx,fy-110*u,Math.hypot(cssW,cssH),1,'#ffd84a',0.22);
  for(let i=0;i<7;i++){const s=20+rnd(i)*34,k=elastic((t-0.1-i*0.05)/0.6);ctx.save();ctx.translate(cssW*[0.06,0.95,0.1,0.92,0.03,0.97,0.5][i],cssH*[0.3,0.24,0.62,0.6,0.93,0.9,0.03][i]);ctx.scale(k*u,k*u);Art.splatPath(ctx,s,i*5+2);ctx.fillStyle='#e3ad00';ctx.fill();ctx.restore()}
  // palco redondo e danca
  ctx.save();ctx.translate(cx,fy);ctx.scale(u,u);ell(ctx,0,14,132,24);ctx.fillStyle=INK;ctx.fill();ell(ctx,0,6,132,24);ctx.fillStyle=PAP;ctx.fill();line(ctx,5);ctx.stroke();
  const k=easeOut(t/0.4),hop=t<0.55?-Math.sin(Math.min(1,t/0.55)*Math.PI)*90:0;
  demo.update(dt,{vx:0,vy:t<0.3?-500:400,floor:t>0.55,dir:0,max:420,face:1,throwT:-1,win:true});demo.draw(ctx,0,hop+8,0.92*k,1);ctx.restore();
  if(t<3)for(let i=0;i<26;i++){const q=t-0.1-rnd(i)*0.4;if(q<0)continue;const a=-Math.PI/2+(rnd(i+40)-0.5)*2.2,v=(420+rnd(i+7)*420)*u,x=cx+Math.cos(a)*v*q,y=fy-100*u+Math.sin(a)*v*q+620*u*q*q;ctx.save();ctx.translate(x,y);ctx.rotate(q*7+i);ctx.fillStyle=i%3?PAP:i%2?INK:'#e0352b';line(ctx,2);ctx.beginPath();ctx.rect(-5*u,-3*u,10*u,6*u);ctx.fill();ctx.stroke();ctx.restore()}
  const last=level===LEVELS.length-1,h1=(s,x,y,size,d,rot)=>{const e=elastic((t-d)/0.7);if(e<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(rot+0.012*Math.sin(time*3));ctx.scale(e,e);ctx.font=`${size}px ${FONT}`;const m=ctx.measureText(s).width,mw=(land?cssW*0.58:cssW*0.92);if(m>mw)size*=mw/m;text(ctx,s,size*0.05,size*0.08,size,{fill:INK,stroke:INK,w:0.26});text(ctx,s,0,0,size,{fill:PAP,stroke:INK,w:0.26});ctx.restore()};
  const top=land?SA.t+cssH*0.13:SA.t+58*u;
  h1(last?'MUNDO 1 COLORIDO!':'ROUBOU A COR!',rx,top,land?40*u:44*u,0.15,-0.03);h1(`1-${level+1} · ${L.name}`,rx,top+44*u,20*u,0.35,-0.03);
  // cartao de papel com as tres marcas
  const cw=Math.min(land?cssW*0.52:cssW*0.9,420*u),ch=(land?176:172)*u,cy=land?cssH*0.5:cssH*0.70,ce=easeOut((t-0.5)/0.4);if(ce>0){
    ctx.save();ctx.translate(rx,cy+(1-ce)*cssH*0.6);ctx.rotate(-0.012);ctx.fillStyle=INK;ctx.fillRect(-cw/2+7*u,-ch/2+8*u,cw,ch);ctx.fillStyle='#fffaf0';line(ctx,4*u);ctx.beginPath();ctx.rect(-cw/2,-ch/2,cw,ch);ctx.fill();ctx.stroke();
    const cnt=cl((t-0.9)/0.9,0,1),labels=['Fugiu!',`${Math.round(result.pct*cnt)}% das gotas`,`${Math.round(result.tubes*cnt)}/3 tubos`],need=['','meta: 80%','meta: 3'];
    result.marks.forEach((on,i)=>{const x=(i-1)*cw*0.315,e=on?elastic((t-1-i*0.35)/0.5):0;if(on&&t>1+i*0.35&&!(result.snd>i)){result.snd=i+1;sfx('splat');sfx('drop',i*3)}
      ctx.save();ctx.translate(x,-ch*0.17);ctx.setLineDash([5*u,6*u]);line(ctx,2.5*u,'rgba(22,21,20,.35)');ell(ctx,0,0,27*u,27*u);ctx.stroke();ctx.setLineDash([]);
      if(e>0){ctx.scale(e*u,e*u);Art.splatFill(ctx,27,i*7+3,YEL,1,3);line(ctx,6);ctx.beginPath();ctx.moveTo(-9,1);ctx.lineTo(-2,8);ctx.lineTo(11,-8);ctx.stroke()}ctx.restore();
      text(ctx,labels[i],x,ch*0.2,14.5*u,{stroke:null});if(!on)text(ctx,need[i],x,ch*0.32,11*u,{stroke:null,fill:'rgba(22,21,20,.55)'})});
    const m=Math.floor(result.time/60),s=String(Math.floor(result.time%60)).padStart(2,'0');text(ctx,`${result.kills} ${result.kills===1?'inimigo apagado':'inimigos apagados'} · ${m}:${s}`,0,ch*0.42,12.5*u,{stroke:null,fill:'rgba(22,21,20,.75)'});ctx.restore()}
  if(t>1.6){const ts=Math.round(cl(24*u,18,30)),y=land?cssH*0.83:cssH-SA.b-ts*4.7;cta(last?'Voltar ao início':'Próxima fase',rx,y,ts,{fill:PAP,fn:mainAction});if(!land)cta('Repetir',rx,y+ts*2.75,ts*0.7,{fill:YEL,pulse:false,fn:()=>go(()=>startLevel(level),true)})}
}
function drawOver(dt){
  setThemeColor(INK);ctx.fillStyle=INK;ctx.fillRect(0,0,cssW,cssH);const u=Math.min(cssW/390,cssH/(portrait?760:430)),cx=portrait?cssW/2:cssW*0.3,fy=portrait?cssH*0.6:cssH*0.84,ts=Math.round(cl(26*u,19,32));
  ctx.fillStyle='#3a3733';ctx.beginPath();ctx.moveTo(cx-26*u,-10);ctx.lineTo(cx+26*u,-10);ctx.lineTo(cx+150*u,fy);ctx.lineTo(cx-150*u,fy);ctx.closePath();ctx.fill();
  ell(ctx,cx,fy,150*u,30*u);ctx.fillStyle=PAPER;ctx.fill();demo.update(dt,{vx:0,vy:0,floor:true,dir:0,max:420,face:1,throwT:-1,dizzy:true});
  ctx.save();ctx.translate(cx,fy+4*u);ctx.scale(u,u);demo.draw(ctx,0,0,0.85,1);for(let i=0;i<3;i++){const a=time*5+i*TAU/3;star(ctx,Math.cos(a)*52,-228+Math.sin(a)*12,11,YEL)}ctx.restore();
  const e=elastic(screenT/0.7);ctx.save();ctx.translate(portrait?cx:cssW*0.68,portrait?SA.t+cssH*0.15:cssH*0.3);ctx.scale(e,e);ctx.rotate(-0.04);text(ctx,'Apagado!',0,0,58*u,{fill:PAP,stroke:null});ctx.restore();
  if(screenT>0.6){const y=portrait?cssH*0.75:cssH*0.6;if(portrait){cta('Tentar de novo',cx,y,ts,{fn:mainAction});cta('Início',cx,y+ts*2.9,ts*0.7,{fill:PAP,pulse:false,fn:()=>go(toTitle)})}else{cta('Tentar de novo',cssW*0.68,y,ts*0.9,{fn:mainAction});cta('Início',cssW*0.68,y+ts*2.5,ts*0.7,{fill:PAP,pulse:false,fn:()=>go(toTitle)})}}
}
function drawWinTitle(){
  const t=G.wonT-0.45;if(t<=0)return;const cx=cssW/2,cy=SA.t+gameH*0.22,fs=Math.min(76,cssW/6.4),k=elastic(t/0.8);
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-0.06+Math.sin(time*6)*0.04);ctx.scale(k,k);text(ctx,'AMARELO!',5,fs*0.1,fs,{fill:INK,stroke:INK,w:0.22});text(ctx,'AMARELO!',0,0,fs,{fill:YEL,stroke:INK,w:0.22});ctx.restore();
  // o amarelo cresce e vira o fundo da tela de fechamento
  const w=cl((G.wonT-2.45)/0.6,0,1);if(w>0){const R=w*w*Math.hypot(cssW,cssH);ctx.save();ctx.translate(cssW/2,gameH*0.6);Art.splatFill(ctx,R,4,YEL,1,8);ctx.restore()}
}
function drawTrans(){
  const c=trans,R=Math.hypot(cssW,cssH)*0.62,A=0.42,H=c.card?1.25:0.16,t=c.t;let k,x=cssW/2,y=cssH*0.45;
  if(state==='play'&&G&&!G.won){x=cl((G.p.x-cam.x+W/2)*scale,40,cssW-40);y=cl((G.p.y-50-cam.y+VH/2)*scale,40,gameH-20)}
  k=t<A?1-easeOut(t/A):t<A+H?0:Math.pow((t-A-H)/A,2);
  ctx.fillStyle=INK;ctx.beginPath();ctx.rect(0,0,cssW,cssH);ctx.arc(x,y,Math.max(0,R*k*1.6),0,TAU,true);ctx.fill();
  if(c.card&&t>A&&t<A+H){const q=t-A,e=elastic(q/0.6),u=Math.min(cssW/390,1.5);ctx.save();ctx.globalAlpha=cl((H-q)/0.15,0,1);ctx.translate(cssW/2,cssH*0.44);ctx.scale(e,e);line(ctx,3*u,PAP);ctx.strokeRect(-150*u,-78*u,300*u,156*u);line(ctx,1.5*u,PAP);ctx.strokeRect(-142*u,-70*u,284*u,140*u);
    text(ctx,`Fase 1-${sel+1}`,0,-24*u,42*u,{fill:YEL,stroke:null});text(ctx,LEVELS[sel].name,0,28*u,24*u,{fill:PAP,stroke:null});ctx.restore()}
}
function stepTrans(dt){const c=trans;c.t+=dt;if(!c.done&&c.t>=0.42){c.done=true;c.mid()}if(c.t>0.84+(c.card?1.25:0.16))trans=null}
function render(dt){
  ctx.setTransform(dpr,0,0,dpr,0,0);ui=[];Art.dt=state==='paused'?0:dt;
  if(state==='loading'){ctx.fillStyle=PAPER;ctx.fillRect(0,0,cssW,cssH);text(ctx,`Carregando… ${Math.round(loaded/toLoad*100)}%`,cssW/2,cssH/2,22,{stroke:null});return}
  if(state==='title')drawTitle(dt);else if(state==='won')drawWon(dt);else if(state==='over')drawOver(dt);
  else{setThemeColor('#f5ecdd');ctx.fillStyle=PAPER;ctx.fillRect(0,0,cssW,cssH);ctx.setTransform(dpr*scale,0,0,dpr*scale,0,0);drawWorld();ctx.setTransform(dpr,0,0,dpr,0,0);
    if(!G.won)drawHUD();drawPanel();if(G.won)drawWinTitle();
    if(state==='paused'){ctx.fillStyle='rgba(22,21,20,.72)';ctx.fillRect(0,0,cssW,cssH);const y=cssH*0.34;text(ctx,'Pausado',cssW/2,y,46,{fill:PAP,stroke:null});cta('Continuar',cssW/2,y+86,24,{fn:togglePause});cta('Recomeçar',cssW/2,y+154,17,{fill:PAP,pulse:false,fn:()=>{sel=level;go(()=>startLevel(level),true)}});cta('Início',cssW/2,y+208,17,{fill:PAP,pulse:false,fn:()=>go(toTitle)});soundBtn(cssW/2,y+268,22)}}
  if(trans)drawTrans();
}

// ================= Laco =================
// O passo da simulacao acompanha a tela: 60, 90 ou 120 Hz rodam exatamente um passo por quadro.
// Sem isso, a soma de tempos falha de vez em quando e o movimento engasga.
let DT=1/60;const beat=[];
function tuneStep(raw){
  beat.push(raw);if(beat.length<40)return;const hz=1/beat.sort((a,b)=>a-b)[20];beat.length=0;
  DT=hz>75?1/Math.min(144,Math.round(hz)):1/60;
}
let last=performance.now(),acc=0;
function tick(){
  if(trans){stepTrans(DT);if(state==='play'&&trans&&trans.done&&trans.t>0.5)follow(DT);if(state==='play'&&G){stepFx(DT)}}
  else if(state==='play'){if(fx.stop>0)fx.stop-=DT;else step(DT);if(fx)stepFx(DT)}
}
function frame(now){
  let dt=Math.min((now-last)/1000,0.1);last=now;if(dt>0.002&&dt<0.05)tuneStep(dt);if(Math.abs(dt-DT)<DT*0.3)dt=DT;
  if(state!=='paused')time+=dt;screenT+=dt;acc+=dt;let n=0;while(acc>=DT-1e-6&&n<5){tick();acc-=DT;n++}if(n===5)acc=0;
  render(dt);requestAnimationFrame(frame);
}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));
resize();requestAnimationFrame(frame);
}
