// 这幅画的底稿；brush.js 会用笔触把它重画一遍
const leafP=(x,y,s,r,c,v)=>at(x,y,s,()=>{g.rotate(r);g.fillStyle=c;g.beginPath();g.moveTo(-30,0);g.bezierCurveTo(-14,-22,14,-20,32,0);g.bezierCurveTo(14,20,-14,22,-30,0);g.fill();if(v)line([-42,2,26,0],v,2.6)});
const LC=['#e8892e','#ffc850','#c4502c','#d8692c','#f0a038'];
g.fillStyle=lin(0,H,[0,'#d8944c'],[.5,'#8a3c2c'],[1,'#4a2030']);g.fillRect(0,0,W,H);
for(let i=0;i<60;i++)ell(rnd()*W,rnd()*420,16+rnd()*34,12+rnd()*24,'#a8dcd8');
const br=(p,w)=>{for(const [o,c,k] of [[0,'#3a2028',1],[-w*.2,'#7a4636',.5],[-w*.32,'#d08a58',.16]]){g.strokeStyle=c;g.lineWidth=w*k;g.lineCap='round';g.beginPath();g.moveTo(p[0],p[1]+o);g.bezierCurveTo(p[2],p[3]+o,p[4],p[5]+o,p[6],p[7]+o);g.stroke()}};
const lv=(n,cs,s0,s1,f)=>{for(let i=0;i<n;i++){const x=rnd()*W,y=rnd()*H;if(f&&rnd()>f(x,y))continue;leafP(x,y,s0+rnd()*(s1-s0),rnd()*6,cs[(rnd()*cs.length)|0])}};
lv(900,['#6a2a30','#7a2f2c','#5c2438'],.9,1.6);lv(700,['#9c3f2c','#b04a2c','#8f3d2a'],.8,1.4);
br([1480,760,1100,640,700,620,330,330],46);br([900,610,900,420,820,300,760,60],26);br([1180,660,1240,480,1180,300,1260,60],26);br([560,500,470,380,380,200,300,-20],18);
const top2=(x,y)=>Math.max(0,1.05-y/760+ (x-300)/3200);
lv(900,['#c4502c','#d8692c','#b8482c'],.6,1.2,top2);lv(620,['#e8892e','#f0a038'],.5,1,(x,y)=>top2(x,y)*.8);lv(260,['#ffc850','#f7b03e'],.4,.8,(x,y)=>top2(x,y)*.6);
{const q=g.createRadialGradient(250,760,60,250,760,620);q.addColorStop(0,'rgba(40,12,30,.82)');q.addColorStop(1,'rgba(40,12,30,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}
const fl=(x,y)=>.6+Math.sin(x*.009+y*.006)*.8;
const CALM = [];
