const $=id=>document.getElementById(id), canvas=$('world'), screenCtx=canvas.getContext('2d'), map=document.createElement('canvas'),pi=Math.PI,tau=2*pi;
map.width=2600;map.height=2200;
let c=map.getContext('2d'),W,H,Z,mode='menu',p,units,shots,fx,time,score,keys={},stick,muted=false,flash=0,tip='',ttl=0;
function resize(){W=innerWidth;H=innerHeight;let d=Math.min(2,devicePixelRatio);canvas.width=W*d;canvas.height=H*d;screenCtx.setTransform(d,0,0,d,0,0);Z=Math.min(1.45,Math.max(.63,Math.min(W/900,H/610)))}
onresize=resize;resize()
const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
function oval(x,y,r,col,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fillStyle=col;c.fill()}
function ring(x,y,r,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()}
function poly(color,...a){c.fillStyle=color;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
function label(s,x,y,size,color='#fff',align='center'){c.fillStyle=color;c.font='900 '+size+'px Arial';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
function local(x,y,a,f){c.save();c.translate(x,y);c.rotate(a);f();c.restore()}
let seed=47;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const home={x:1250,y:1690},bases=[[1760,1330],[620,1020],[1410,520]],yellow='#ffcd38'
function palm(x,y){local(x,y,0,()=>{oval(-9,6,21,'#22392965',9);poly('#76502d',-3,0,3,0,7,-33,3,-33);c.translate(4,-32);c.rotate(rand()*6);for(let i=0;i<8;i++){c.rotate(.79);let v=18+rand()*12;poly(i%2?'#236348':'#42843d',0,0,v*.65,-6,v,3,v*.5,4);poly('#b2c842',0,0,v*.6,-6,v,3)}})}
function block(x,y,w,h,z,col){rect(x-z*.65,y+7,w+z*.65,h,'#142d3055');rect(x,y-z,w,h+z,'#41494a');rect(x,y-z,w,h,col);rect(x,y-z,w,3,'#fff7bd99');rect(x+w-4,y-z,4,h,'#222b3544');for(let i=4;i<w-3;i+=8)rect(x+i,y-z+h,3,z,'#14232944')}
function terrain(level){
c=map.getContext('2d');seed=47*level;
rect(0,0,2600,2200,['','#107b93','#0f8b8b','#245777'][level])
for(let i=0;i<7500;i++){let x=rand()*2600,y=rand()*2200;poly(i%2?'#55e4d710':'#0833670d',x,y,x+rand()*170,y-50,x+80,y+30);rect(x,y,rand()*17,1,'#aefffa55')}
for(let [x,y,r] of [[1250,1690,207],[1760,1330,334],[620,1020,345],[1410,520,380],[930,1420,97],[1040,850,132],[1900,790,146],[480,1630,80],[2040,470,97],[860,420,122],[2180,1690,125]]){
let pts=Array.from({length:44},(_,i)=>{let a=tau*i/44,v=r*(.92+rand()*.16+.08*Math.sin(5*a));return [Math.cos(a)*v,Math.sin(a)*v*.78]})
for(let [k,d,col] of [[1.28,0,'#159ea8'],[1.16,0,'#27bdb7'],[1.06,0,'#8de6da'],[1.02,0,'#e5fff2'],[1,0,'#f5d399'],[.92,-4,'#a5895e'],[.91,-17,['','#88a744','#d7ad62','#698447'][level]]])poly(col,...pts.flatMap(([u,v])=>[x+u*k,y+d+v*k]))
for(let i=0;i<125;i++){let a=rand()*tau,b=rand()*r*.8,u=x+b*Math.cos(a),v=y-12+b*.74*Math.sin(a);poly(i%2?'#c6c95168':'#50843a4f',u,v,u+44,v-20,u+27,v+22)}
if(r>200){rect(x-137,y-107,274,206,'#b1aa84');rect(x-124,y-93,248,180,'#797e71');rect(x-113,y-80,226,154,'#949887');for(let j=-110;j<110;j+=22)rect(x+j,y+55,12,3,'#f5eac5')
block(x-112,y-65,60,45,24,'#c4c5ac');rect(x-104,y-80,22,12,'#586666');block(x+62,y-61,41,26,17,'#ae6240');block(x+58,y+12,51,25,15,'#505f51');block(x-95,y+23,27,22,13,'#c48746')}
for(let i=0;i<r/4;i++){let a=rand()*tau,b=r*(r>200?.66+rand()*.22:rand()*.77),u=x+b*Math.cos(a),v=y+b*.72*Math.sin(a);if(i%3)palm(u,v);else{poly('#545a52',u-20,v,u-8,v-24,u+9,v-27,u+19,v-4,u,v+5);poly('#a3a283',u-20,v,u-8,v-24,u+9,v-27,u,v-10)}}
}
oval(home.x,home.y,53,'#344751');ring(home.x,home.y,48,yellow,4);label('H',home.x,home.y,58,yellow)
c=screenCtx}
function heli(x,y,a){local(x-16,y+43,a,()=>{oval(0,0,17,'#09233566',49);rect(-42,-6,84,12,'#09233566')})
local(x,y+3*Math.sin(time*5),a,()=>{
poly('#253038',-10,15,-4,71,4,71,10,15);rect(-3,38,6,8,yellow);rect(-19,57,38,6,'#323c40');rect(-3,59,6,16,'#111f28')
for(let i of [-1,1]){c.save();c.scale(i,1);poly('#1f2c33',9,-10,43,0,42,12,10,10);rect(21,-3,6,13,yellow);rect(31,-12,10,29,'#142733');rect(32,-10,6,22,'#69715b');rect(31,-9,10,5,yellow);rect(11,-15,11,39,'#34434a');rect(12,-13,6,29,'#838862');rect(13,17,7,10,'#17252c');c.restore()}
poly('#182c39',-15,-22,-9,-41,0,-48,10,-41,16,-22,14,24,0,37,-14,24)
poly('#7d815b',-14,-21,-8,-39,0,-45,10,-38,14,-20,11,22,0,32,-12,21)
poly('#454f42',0,-44,11,-37,14,-20,11,22,0,32)
poly('#102436',-12,-19,-7,-37,6,-37,12,-19,8,-9,-8,-9);poly('#4890ad',-10,-22,-6,-35,1,-35,-5,-22);rect(-11,-20,22,3,'#232e32');rect(-2,-36,3,21,'#222b30');rect(-7,-41,14,4,yellow)
local(0,0,time*23,()=>{ring(0,0,63,'#ffffff27');for(let i=0;i<4;i++){c.rotate(pi/2);rect(0,-3,66,5,'#0e1e28bb');rect(58,-3,7,5,'#ffca4399');poly('#dae8de24',0,0,65,2,63,15)}});oval(0,0,7,'#131f26');oval(0,-1,4,'#aaa98a')})}
function enemy(u){let {x,y,h,r}=u;if(h<=0){oval(x,y,40,'#24221ddc',25);for(let j=0;j<6;j++)oval(x-20+j*7,y+Math.sin(j*4)*10,10,'#464038');return}
if(u.kind)return drawArmor(u);if(r){block(x-36,y-14,72,48,30,'#d7cdb5');rect(x-36,y+5,72,7,'#ab3a28');rect(x-12,y+15,24,19,'#28343a');rect(x-6,y-54,12,36,'#374041');local(x,y-48,.4*Math.sin(time*2),()=>{oval(0,0,31,'#4e5962',17);oval(0,-6,32,'#f7f3dd',16);oval(0,-8,26,'#aaaeb0',11);poly('#494947',-12,-5,0,-29,12,-5,0,-23);oval(0,-28,4,'#fb4536')})}
else{oval(x,y,25,'#313b37');ring(x,y,19,'#877453',5);local(x,y,Math.atan2(p.y-y,p.x-x),()=>{for(let j of [-7,4])rect(0,j,34,4,'#253239');rect(-11,-12,25,24,'#b24a35');rect(-9,-10,19,17,'#ec8051')})}
let v=y-(r?96:37);gauge(x,v,r?78:50,h/u.max,false);if(r)label('◆',x,v-14,18,'#ff4834')}
const rotor=new Audio('rotor.wav'),sounds={boom:new Audio('boom.wav'),gun:new Audio('gun.wav')}
rotor.loop=true;rotor.volume=.19
function audio(n){if(muted)return;let a=sounds[n].cloneNode();a.volume=n==='boom'?.46:.23;a.play().catch(()=>{})}
function sync(){if(mode==='flight'&&!muted)rotor.play().catch(()=>{});else rotor.pause()
$('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9H6L12 4V20L6 15H2Z"/><path fill="none" stroke="white" stroke-width="2" d="'+(muted?'M15 8L22 16M22 8L15 16':'M15 8Q19 12 15 16M18 5Q25 12 18 19')+'"/></svg>'
for(let id of ['rocket','auto','pause'])$(id).hidden=mode!=='flight'
$('tools').className=mode==='flight'?'flight':''; $('cover').hidden=$('menu').hidden=mode!=='menu'
$('panel').hidden=mode==='menu'||mode==='flight';keys={};stick=null}
$('sound').onclick=()=>{muted=!muted;sync()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
if(!document.fullscreenEnabled)$('full').hidden=true
function dialog(m,title,msg,button,action){mode=m;sync();$('heading').textContent=title;$('details').innerHTML=msg;$('ok').textContent=button;$('ok').onclick=action;$('back').hidden=m==='help'}
function menu(){mode='menu';sync()}
$('back').onclick=menu
$('home').onclick=()=>hangar(()=>{})
const instructions='Zniszcz trzy radary i wróć na lądowisko H. Tam też naprawisz kadłub.<br><br><b>WASD / strzałki</b> lub przeciągnięcie palcem sterują lotem. Działko strzela samo. <b>Spacja</b> wystrzeliwuje rakietę.<br><br><b>Auto</b> przejmuje lot i ostrzał. Ruch przywraca ręczne sterowanie.'
$('help').onclick=()=>dialog('help','Sterowanie',instructions,'WRÓĆ',menu)
function pauseGame(){if(mode==='flight')dialog('pause','Pauza',instructions,'WZNÓW',()=>{mode='flight';sync()});else if(mode==='pause')$('ok').click()}
$('pause').onclick=pauseGame
document.onvisibilitychange=()=>{if(document.hidden&&mode==='flight')pauseGame()}
onblur=()=>{keys={};stick=null}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),regionNames=['','Delta','Atol','Bastion']
let region,auto=false
function pilot(b){if(auto!==b)ttl=0;auto=b;$('auto').classList.toggle('on',b);$('auto').setAttribute('aria-pressed',b)}
$('auto').onclick=()=>pilot(!auto)
function notify(s){tip=s;ttl=2.4}
function start(){
region=fleet.region
bases.splice(0,3,...[null,[[1760,1330],[620,1020],[1410,520]],[[680,1390],[1800,1020],[740,550]],[[1380,1100],[610,740],[1900,430]]][region])
terrain(region);let max=100+35*(fleet.armor-1)
p={...home,h:max,max,vx:0,vy:0,a:.8,fire:0,reload:0,gun:0};shots=[];fx=[];time=score=flash=0;units=[]
let spawn=(x,y,n,kind,r=false)=>{let h=n*(1+(region-1)*.52);units.push({x,y,h,max:h,r,kind,fire:1})}
bases.forEach(([x,y],i)=>{spawn(x,y,165,null,true)
for(let j=0;j<i+region-1;j++){let a=j*2+region;spawn(x+150*Math.cos(a),y+120*Math.sin(a),75)}
spawn(x+35,y+74,80,'tank')
for(let j=0;j<2+region;j++)spawn(x-110+72*j,y-100+(j%2)*155,24,'troop')})
mode='flight';pilot(false);sync();notify(matchMedia('(pointer:coarse)').matches?'Przeciągnij palcem lub włącz AUTO':'Leć klawiszami WASD lub włącz AUTO')}
$('play').onclick=start
function end(win){let bonus=win?40*region:0;if(win){earn(bonus);conquer()}
dialog('end',win?'Region zdobyty':'Utrata maszyny',regionNames[region]+' • '+Math.floor(time)+' s<br>Zebrane części: <b>+'+(score+bonus)+'</b><br>'+(win?(region===3?'Opanowano cały archipelag.':'Odblokowano region '+regionNames[fleet.region]+'.'):'Zachowujesz zdobyte części.'),'HANGAR I ULEPSZENIA',()=>hangar(()=>menu()))
$('back').hidden=false}
function burst(x,y,n){for(let i=0;i<n;i++){let a=Math.random()*tau,v=Math.random()*180;fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.18+Math.random()*.42,s:n>10?15:5})}}
function hit(u,d){if(u.h<=0)return;u.h-=d;burst(u.x,u.y,4);if(u.h<=0){let n=region*(u.r?18:u.kind==='troop'?3:8);earn(n);score+=n;burst(u.x,u.y,30);audio('boom');fx.push({x:u.x,y:u.y-40,vx:0,vy:-36,t:1.4,msg:'+'+n});if(u.r)notify(units.some(v=>v.r&&v.h>0)?'Radar zniszczony':'Wróć na lądowisko H')}}
const nearest=list=>list.sort((a,b)=>dist(p,a)-dist(p,b))[0]
function launch(){if(p.reload>0)return;let u=nearest(units.filter(u=>u.h>0&&dist(p,u)<410));if(!u){notify('Brak celu w zasięgu');return}p.reload=3;shots.push({x:p.x,y:p.y,u,t:2})}
$('rocket').onpointerdown=launch
onkeydown=e=>{if(e.code==='Escape'&&!e.repeat)pauseGame();if(mode!=='flight')return
if(e.code==='Space'){e.preventDefault();launch()}keys[e.code]=1}
onkeyup=e=>delete keys[e.code]
canvas.onpointerdown=e=>{if(mode!=='flight')return;ttl=0;canvas.setPointerCapture(e.pointerId);stick={id:e.pointerId,x:e.clientX,y:e.clientY,a:0,b:0};pilot(false)}
canvas.onpointermove=e=>{if(stick?.id===e.pointerId){stick.a=e.clientX-stick.x;stick.b=e.clientY-stick.y}}
canvas.onlostpointercapture=e=>{if(stick?.id===e.pointerId)stick=null}
function update(dt){
time+=dt;ttl-=dt;flash-=dt;p.reload-=dt;p.fire-=dt;p.gun-=dt
let live=units.filter(u=>u.h>0),goal=nearest(live.filter(u=>u.r))||home,target=nearest(live),range=target?dist(p,target):Infinity
let x=(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0)+(stick?.a||0)/48,y=(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0)+(stick?.b||0)/48
if(x||y)pilot(false)
if(auto){let a=angle(p,goal);if(goal!==home&&dist(p,goal)<215)a+=dist(p,goal)<170?2:1.3;x=Math.cos(a);y=Math.sin(a);if(range<350)launch()}
let l=Math.max(1,Math.hypot(x,y)),speed=245/l
p.vx+=(x*speed-p.vx)*dt*6;p.vy+=(y*speed-p.vy)*dt*6
p.x=Math.max(150,Math.min(2450,p.x+p.vx*dt));p.y=Math.max(155,Math.min(2045,p.y+p.vy*dt))
let a=range<300?angle(p,target)+pi/2:x||y?Math.atan2(y,x)+pi/2:p.a
p.a+=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a))*dt*12
if(range<300&&p.fire<=0){p.fire=.145;p.gun=.08;p.aim=target;if(time>(p.sound||0)){audio('gun');p.sound=time+.38}hit(target,9+4*(fleet.gun-1))}
for(let u of live){if(u.h<=0||u.r)continue;if(u.kind)patrol(u,dt);u.fire-=dt
if(dist(p,u)<365&&u.fire<=0){let a=angle(u,p);u.fire=(u.kind==='troop'?2.4:1.55)/(.9+.1*region);shots.push({x:u.x,y:u.y,vx:Math.cos(a)*195,vy:Math.sin(a)*195,t:2.5,d:(u.kind==='troop'?4:9)*region})}}
for(let b of shots){b.t-=dt
if(b.u){let a=angle(b,b.u);b.x+=dt*590*Math.cos(a);b.y+=dt*590*Math.sin(a);burst(b.x,b.y,1);if(dist(b,b.u)<21){b.t=0;burst(b.x,b.y,22);audio('boom');for(let u of live)if(dist(b,u)<111)hit(u,85+45*(fleet.rocket-1))}}
else{b.x+=dt*b.vx;b.y+=dt*b.vy;if(dist(p,b)<22){b.t=0;p.h-=b.d;flash=.2;burst(p.x,p.y,8)}}}
shots=shots.filter(b=>b.t>0)
for(let f of fx){f.x+=dt*f.vx;f.y+=dt*f.vy;f.t-=dt}fx=fx.filter(f=>f.t>0)
if(p.h<=0){audio('boom');end(false);return}
if(dist(p,home)<75){p.h=Math.min(p.max,p.h+dt*35);if(goal===home)end(true)}
}
function plate(x,y,w,h,col='#061d28eb'){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,5);c.fill()}
function gauge(x,y,w,q,friendly){let h=w>=78?10:6;plate(x-w/2-4,y-3,w+8,h+6,'#2a170de6');rect(x-w/2,y,w,h,'#5a4230');rect(x-w/2,y,w*Math.max(0,q),h,friendly?(q>.6?'#75cf53':q>.3?'#e0a52e':'#d2432c'):'#ee6042');rect(x-w/2,y,w*Math.max(0,q),2,'#ffffff55')}
function draw(){
let live=units.filter(u=>u.h>0),goals=live.filter(u=>u.r),goal=nearest(goals)||home
rect(0,0,W,H,'#107b93')
c.save();c.translate(W/2,H/2);c.scale(Z,Z);c.translate(-p.x,-p.y)
c.drawImage(map,0,0)
for(let i=0;i<90;i++){let x=Math.floor(p.x/100)*100-800+(i*383)%1600,y=Math.floor(p.y/100)*100-500+i*127%1000;if(x<2400&&y<2050){let a=(Math.sin(time*2+i)+1)*.12;rect(x+Math.sin(time+i)*6,y,10,2,'rgba(255,255,255,'+a+')')}}
for(let u of units)enemy(u)
for(let b of shots){oval(b.x,b.y,10,b.u?'#ffcd4977':'#f32a0077');oval(b.x,b.y,6,b.u?yellow:'#fa4521');oval(b.x,b.y,3,'#fffada')}
if(p.gun>0)local(p.x,p.y,angle(p,p.aim),()=>{let d=dist(p,p.aim);rect(0,-3,d,6,'#ff96217a');rect(0,-1,d,2,'#fff5b0');oval(46,0,7,'#fff4ae')})
for(let f of fx){if(f.msg)label(f.msg,f.x,f.y,22,yellow);else{c.globalAlpha=Math.min(1,f.t*4);oval(f.x,f.y,f.s*Math.min(1,f.t*5),f.t>.4?'#fff690':f.t>.21?'#ff7a0a':'#414041');c.globalAlpha=1}}
heli(p.x,p.y,p.a)
gauge(p.x,p.y+83,88,p.h/p.max,true);label(Math.ceil(p.h),p.x,p.y+88,11,'#081f2f')
c.restore()
if(flash>0)rect(0,0,W,H,'#ff360029')
let a=angle(p,goal),d=Math.min(145,H*.28,W*.31)
if(dist(p,goal)*Z>d+40)local(W/2+Math.cos(a)*d,H/2+Math.sin(a)*d,a,()=>{poly('#17272a',19,0,-10,-14,-6,0,-10,14);poly(yellow,14,0,-6,-10,-2,0,-6,10)})
plate(12,12,Math.min(W-115,238),62);rect(12,19,4,48,yellow)
label(regionNames[region].toUpperCase()+'   /   '+fleet.parts+' CZ.',26,30,13,yellow,'left')
label(goals.length?'Zniszcz radary   '+(3-goals.length)+'/3':'Wróć na lądowisko H',26,55,16,'white','left')
let R=W<600?44:62
local(W-R-15,68+R,0,()=>{oval(0,0,R+4,'#102632');ring(0,0,R+2,yellow);c.save();c.beginPath();c.arc(0,0,R,0,tau);c.clip();c.drawImage(map,230,110,2100,1900,-R,-R,2*R,2*R);let xx=x=>(x-1280)*R/1050,yy=y=>(y-1060)*R/950
for(let u of live)oval(xx(u.x),yy(u.y),u.r?4:1.9,u.r?'#ff3a15':'#841e1d')
label('H',xx(home.x),yy(home.y),12,yellow);c.restore()
let m= Math.max(1,Math.hypot(xx(p.x),yy(p.y))/(R-5));local(xx(p.x)/m,yy(p.y)/m,p.a,()=>{poly('#fff',0,-8,-6,6,0,4,6,6)})})
if(stick||matchMedia('(pointer:coarse)').matches){let {x,y,a,b}=stick||{x:W*.24,y:H-110,a:0,b:0},l=Math.max(1,Math.hypot(a,b)/48);oval(x,y,54,'#ffffff30');ring(x,y,54,'#ffffff99');oval(x+a/l,y+b/l,23,'#ffffffaa')}
if(ttl<=0){
let y=H-35
plate(W/2-103,y-17,206,34)
label('DZIAŁKO  '+fleet.gun+'    /    RAKIETY  '+fleet.rocket,W/2,y,13,yellow)
}
if(ttl>0){let w=Math.min(W-20,330);plate((W-w)/2,H-51,w,36);label(tip,W/2,H-32,W<360?12:14,yellow)}
$('ammo').textContent=p.reload>0?p.reload.toFixed(1)+' s':'RAKIETA'
}
let last=performance.now()
function frame(now){let dt=Math.min(.04,(now-last)/1000);last=now;if(mode==='flight'){update(dt);draw()}requestAnimationFrame(frame)}
sync();requestAnimationFrame(frame)
