// 这幅画的底稿；brush.js 会用笔触把它重画一遍
const leafP=(x,y,s,r,c,v)=>at(x,y,s,()=>{g.rotate(r);g.fillStyle=c;g.beginPath();g.moveTo(-30,0);g.bezierCurveTo(-14,-22,14,-20,32,0);g.bezierCurveTo(14,20,-14,22,-30,0);g.fill();if(v)line([-42,2,26,0],v,2.6)});
const LC=['#e8892e','#ffc850','#c4502c','#d8692c','#f0a038'];
g.fillStyle='#0a0c1e';g.fillRect(0,0,W,H);glow(720,430,760,'rgba(60,60,130,.5)');
const X=720,Y=430,R=372;ell(X,Y,R+34,R+34,'#4a2c20');ell(X-4,Y-5,R+28,R+28,'#b87a3c');ell(X+3,Y+4,R+20,R+20,'#7a4a28');ell(X,Y,R+8,R+8,'#1a1018');
g.strokeStyle='#ffd890';g.lineWidth=5;g.beginPath();g.arc(X,Y,R+27,3.5,4.9);g.stroke();
g.save();g.beginPath();g.arc(X,Y,R,0,7);g.clip();g.fillStyle=lin(Y-R,Y+R,[0,'#10184c'],[.5,'#2b2f78'],[1,'#50407e']);g.fillRect(X-R,Y-R,R*2,R*2);
for(let i=0;i<2600;i++){const t=rnd(),w=rnd()+rnd()+rnd()+rnd()-2;g.globalAlpha=.07;ell(X-R+t*R*2+w*50,Y+R-t*R*2+w*150,16+rnd()*30,8+rnd()*12,['#6f7fd8','#b090dc','#e0a8c8','#4a68c8'][i%4],-.6)}g.globalAlpha=1;
for(let i=0;i<190;i++){const r=1.2+rnd()*rnd()*2.6;ell(X+(rnd()-.5)*R*2,Y+(rnd()-.5)*R*2,r,r,['#fffbe8','#ffe7b0','#cfe0ff'][i%3])}
const orb=(a,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(X,Y,a,a*.62,-.35,0,7);g.stroke()};orb(212,'rgba(200,205,255,.55)',2.6);orb(306,'rgba(200,205,255,.45)',2.6);
glow(X,Y,230,'rgba(120,170,255,.45)');
// 行星和光环
const ring=(s,e)=>{for(const [a,c,w] of [[158,'#e8c890',13],[140,'#b88a68',9],[174,'#fff0c8',5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(X,Y,a,a*.28,-.35,s,e);g.stroke()}};ring(Math.PI,Math.PI*2);
g.save();g.beginPath();g.arc(X,Y,100,0,7);g.clip();g.translate(X,Y);g.rotate(-.35);['#8fc0f0','#5f94dc','#a8d4f4','#3f70c4','#78acе8'.replace('е','e'),'#3560b0','#2a4a94'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(-120,-104+i*30,240,32)});ell(-34,18,22,9,'#f4d8b0');g.restore();
g.save();g.beginPath();g.arc(X,Y,100,0,7);g.clip();const q=g.createRadialGradient(X-40,Y-44,20,X-20,Y-20,135);q.addColorStop(0,'rgba(255,250,220,.4)');q.addColorStop(.45,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(10,10,60,.75)');g.fillStyle=q;g.fillRect(X-110,Y-110,220,220);g.restore();ring(0,Math.PI);
for(const [x,y,r,a,b] of [[498,418,24,'#f0a04c','#a8502c'],[874,172,28,'#8fe0b8','#2f7f76'],[932,494,24,'#f49a94','#a83c48'],[600,612,27,'#ffe08a','#c08a34']]){glow(x,y,r*2.6,'rgba(255,230,190,.3)');ell(x,y,r,r,b);ell(x-r*.16,y-r*.18,r*.8,r*.78,a);ell(x-r*.34,y-r*.36,r*.3,r*.26,'#fff8e0')}
const v=g.createRadialGradient(X,Y,R*.72,X,Y,R);v.addColorStop(0,'rgba(4,4,20,0)');v.addColorStop(1,'rgba(4,4,20,.75)');g.fillStyle=v;g.fillRect(X-R,Y-R,R*2,R*2);g.restore();
const fl=(x,y)=>{const a=Math.atan2(y-Y,x-X);return Math.hypot(x-X,y-Y)>R-10?a+Math.PI/2:-.6+Math.sin(x*.008)*.3};
const CALM = [];
