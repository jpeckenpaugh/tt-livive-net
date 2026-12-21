// Kart coordinates are relative to the rear axle. Project the chassis and
// wheels separately so the far end swings into view as the driver turns.
function kart(c,x,y,s,i,r,yaw=.32,lift=0,thrust=false){
 c.save()
 c.translate(x,y)
 c.scale(s,s)
 function ellipse(x,y,w,h,color){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 function poly(points,color){
  c.beginPath()
  for(const pt of points)c.lineTo(...pt)
  c.closePath();c.fillStyle=color;c.fill()
 }
 function finish(top,bottom,...tones){
  const g=c.createLinearGradient(0,top,0,bottom)
  tones.forEach((v,j)=>g.addColorStop(j/(tones.length-1),v))
  return g
 }
 ellipse(0,-13,64,19,'#09163866')
 c.translate(0,-lift)
 c.rotate(.09*yaw)
 const paint=colors[i],dark='#111933',metal=finish(-25,-4,'#ffffff','#62778c','#182840','#8aa3bb')
 function wheel(a,b,w,h){
  ellipse(a,b,w+1,h+1,dark)
  c.beginPath();c.roundRect(a-w,b-h,w*2,2*h,w*.58)
  c.fillStyle=finish(b-h,b+h,'#202537','#596077','#242638','#090d19');c.fill()
  for(let j=-1;j<=1;j++)ellipse(a+j*w*.45,b,w*.055,h*.94,'#0e1426aa')
  const side=Math.sign(a)
  ellipse(a+side*w*.72,b+1,w*.42,h*.89,'#111323')
  ellipse(a+side*w*.76,b+1,w*.26,h*.62,metal)
  ellipse(a+side*w*.78,b+1,w*.16,h*.44,paint)
 }
 for(const side of [-1,1])wheel(42*side+68*yaw,-51,11,15)
 poly([[-39+70*yaw,-59],[39+70*yaw,-59],[46,-23],[31,-6],[-31,-6],[-46,-23]],dark)
 poly([[-36+70*yaw,-57],[36+70*yaw,-57],[41,-22],[-41,-22]],paint)
 ellipse(38*yaw,-49,31,15,dark)
 c.textAlign='center';c.font='49px sans-serif';c.fillText(racers[r].split(' ')[0],38*yaw,-46)
 for(const side of [-1,1])wheel(45*side,-21,16,21)
 poly([[-40,-32],[-31+26*yaw,-48],[31+26*yaw,-48],[40,-32],[33,-10],[-33,-10]],finish(-48,-10,'#fff',paint,paint,'#230f32'))
 poly([[-40,-32],[40,-32],[33,-9],[-33,-9]],finish(-32,-9,paint,'#30122f','#121524'))
 poly([[-5+26*yaw,-48],[5+26*yaw,-48],[7,-33],[-7,-33]],'#fff9db')
 for(const side of [-1,1]){
  const a=side*23
  ellipse(a,-25,13,6,dark);ellipse(a,-26,10,4,'#ff233a');ellipse(a,-27,8,1.6,'#ffefb0')
  ellipse(side*16,-12,10,8,metal);ellipse(side*16,-12,7,5,'#0b1123')
  if(thrust){
   const h=15+Math.random()*12
   poly([[side*16-7,-12],[side*16+7,-12],[side*16,h]],'#39d7ff')
   ellipse(side*16,-8,5,9,'#fff')
  }
 }
 if(i%3!==0){
  const w=i%3===1?45:52
  poly([[-w,-39],[-w+6,-47],[w-6,-47],[w,-39],[w,-35],[-w,-35]],finish(-47,-35,'white',paint,dark))
 }
 c.restore()
}

const items=['Bomb','Gold cap','Shield']
function course(){
 const objects=[]
 for(let lap=0;lap<2;lap++){
  const base=lap*lapLength
  for(let sector=0;sector<4;sector++){
   const z=base+sector*400
   const x=[0,-.45,.44,0][(sector+track)%4]
   for(const lane of [-.64,0,.64])objects.push({kind:'box',x:lane,z:z+90})
   objects.push({kind:'ramp',x,z:z+182},{kind:'water',x,z:z+222})
   if(track||sector%2)objects.push({kind:'oil',x:sector%2?-.38:.36,z:z+310})
  }
 }
 return objects
}
function flash(text,freq){
 race.message=text;race.until=race.time+1.25;tone(freq,.24)
}
function burst(x,z,color){
 for(let i=0;i<20;i++)race.bits.push({x,z,color,dx:Math.random()-.5,dy:.3+Math.random(),age:0})
}
function useItem(){
 const r=race
 if(page!=='race'||paused||!r.item)return
 if(r.item==='Bomb'){
  let target=r.bots.filter(b=>b.z>=r.z&&b.z<finish).sort((a,b)=>a.z-b.z)[0]
  const backwards=!target
  if(backwards)target=r.bots.reduce((a,b)=>a.z>b.z?a:b)
  r.bombs.push({x:r.x,z:r.z,age:0,target,backwards})
  flash(backwards?'Rear bomb!':'Bomb away!',400)
 }else if(r.item==='Gold cap'){
  r.boost=Math.max(3,r.boost);r.v=Math.max(r.v,112)
  flash('Super speed!',1400)
 }else{
  r.shield=true;flash('Shield active',900)
 }
 r.item=null
}
function arcadeStep(r,dt,previous){
 r.air=Math.max(0,r.air-dt)
 r.slow=Math.max(0,r.slow-dt)
 for(const o of r.course){
  if(o.z<=previous||o.z>r.z||r.air)continue
  const dx=Math.abs(o.x-r.x)
  if(o.kind==='box'){
   if(dx>.235||r.item)continue
   r.item=items[Math.floor(Math.random()*items.length)]
   flash(r.item+' ready',1000);burst(r.x,r.z,'#ffec61')
  }else if(o.kind==='ramp'){
   if(dx>.31)continue
   r.air=1.1;r.v=Math.max(r.v,64);flash('Air time!',800)
  }else{
   if(dx>(o.kind==='water'?.47:.29))continue
   burst(r.x,r.z,o.kind==='water'?'#65edff':'#291f48')
   if(r.shield){r.shield=false;flash('Blocked!',720);continue}
   const loss=Math.min(r.cash,o.kind==='water'?2:3)
   r.cash-=loss;r.v*=.48;r.slow=.65
   flash((o.kind==='water'?'Splash!':'Oil slick!')+(loss?' −'+loss+' coins':''),125)
  }
 }
 for(const b of r.bombs){
  b.age+=dt;b.z+=dt*(b.backwards?-125:195)
  const t=b.target
  b.x+=(t.x-b.x)*Math.min(1,dt*7)
  if(b.backwards?b.z<=t.z:b.z>=t.z){
   b.hit=true;t.stun=1.65;burst(t.x,t.z,'#ff9930');flash('Direct hit!',150)
  }
 }
 r.bombs=r.bombs.filter(b=>!b.hit)
 for(const v of r.bits)v.age+=dt
 r.bits=r.bits.filter(v=>v.age<.68)
}

function drawProp(c,o,x,y,w){
 c.save();c.translate(x,y);c.scale(w/100,w/100)
 function face(color,...points){
  c.beginPath()
  for(const pt of points)c.lineTo(...pt)
  c.closePath();c.fillStyle=color;c.fill()
 }
 function oval(a,b,u,v,color){
  c.beginPath();c.ellipse(a,b,u,v,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 if(o.kind==='box'){
  oval(0,0,13,3,'#11152b66')
  c.translate(0,Math.sin(race.time*4+o.x)*2-3);c.rotate(.1)
  face('#82fbff',[-12,-21],[-5,-27],[13,-27],[8,-21])
  face('#7235df',[8,-21],[13,-27],[13,-7],[8,-1])
  const g=c.createLinearGradient(0,-21,0,0)
  g.addColorStop(0,'#15ccef');g.addColorStop(1,'#8430ef')
  c.fillStyle=g;c.fillRect(-12,-21,20,20)
  c.lineWidth=1;c.strokeStyle='white';c.strokeRect(-12,-21,20,20)
  c.font='19px Turbo';c.textAlign='center';c.fillStyle='white';c.fillText('?',-2,-4)
 }else if(o.kind==='ramp'){
  face('#81223a',[-32,1],[-24,-18],[24,-18],[32,1])
  face('#ffb715',[-32,1],[-24,-21],[24,-21],[32,1])
  face('#ff521b',[-28,1],[-21,-21],[21,-21],[28,1])
  for(const j of [-9,-1])face('#fff6b1',[-18,j],[0,j-9],[18,j],[18,j-4],[0,j-12],[-18,j-4])
 }else if(o.kind){
  const water=o.kind==='water',u=water?47:29
  oval(0,0,u,10,water?'#bafaff':'#14152d')
  oval(0,-1,u-2,8,water?'#14b9ee':'#301956')
  oval(-u*.28,-3,u*.39,1,water?'white':'#905eca')
  oval(u*.34,3,u*.25,1,water?'#a4fffc':'#36689a')
 }else{
  c.font='19px sans-serif';c.textAlign='center'
  c.fillText('💣',0,-18-20*Math.abs(Math.sin(o.age*6)))
 }
 c.restore()
}
function minimap(c,r){
 const radius=Math.min(78,W*.118,H*.114)
 c.save()
 c.translate(W-radius*1.42,65+radius*1.14)
 function point(z,lane=0){
  const a=z*2*Math.PI/lapLength
  const d=radius*(.87+.13*Math.cos(a*(3+track)))+lane*13
  return [d*Math.sin(a)*1.12,-d*Math.cos(a)*.88]
 }
 c.beginPath()
 for(let i=0;i<=160;i++)c.lineTo(...point(i*10))
 c.closePath();c.fillStyle='#10193688';c.fill()
 c.lineJoin='round';c.strokeStyle='#10213c';c.lineWidth=12;c.stroke()
 c.strokeStyle='#cfedff';c.lineWidth=6;c.stroke()
 c.fillStyle='#10213c';c.fillRect(-2,-radius*.88-5,4,10)
 for(const bomb of r.bombs){
  c.beginPath();c.arc(...point(bomb.z,bomb.x),6,0,Math.PI*2)
  c.fillStyle='#151022';c.fill();c.strokeStyle='#ff9221';c.lineWidth=2;c.stroke()
 }
 for(const b of [...r.bots,r]){
  const player=b===r
  c.beginPath();c.arc(...point(b.z,b.x),player?8:5,0,Math.PI*2)
  c.fillStyle=player?'#fff':colors[(b.i+p.car+1)%6]
  c.fill();c.strokeStyle='#091532';c.lineWidth=2;c.stroke()
  if(player){
   c.beginPath();c.arc(...point(b.z),4,0,Math.PI*2);c.fillStyle='#ffb000';c.fill()
  }
 }
 c.restore()
}
