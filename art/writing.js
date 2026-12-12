// 这幅画的底稿；brush.js 会用笔触把它重画一遍
const leafP=(x,y,s,r,c,v)=>at(x,y,s,()=>{g.rotate(r);g.fillStyle=c;g.beginPath();g.moveTo(-30,0);g.bezierCurveTo(-14,-22,14,-20,32,0);g.bezierCurveTo(14,20,-14,22,-30,0);g.fill();if(v)line([-42,2,26,0],v,2.6)});
const LC=['#e8892e','#ffc850','#c4502c','#d8692c','#f0a038'];
g.fillStyle=lin(0,H,[0,'#3f7f48'],[.5,'#2f6a44'],[1,'#1c4a3c']);g.fillRect(0,0,W,H);
for(let i=0;i<2600;i++){const x=rnd()*W,y=rnd()*H;line([x,y,x+(rnd()-.4)*16,y-14-rnd()*18],['#7cb050','#5c9a4c','#3c7a48','#a8c860','#2a5f42'][i%5],3)}
const root=(p,w)=>{for(const [o,c,k] of [[0,'#4a2e2c',1],[-.2,'#8a5640',.55],[-.3,'#c98a5c',.16]])for(let i=0;i<=70;i++){const t=i/70,u=1-t,x=u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],y=u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7],q=w*Math.pow(1-t*.94,.8);ell(x+o*q,y+o*q*.4,q*k*.5,q*k*.5,c)}};
quad([470,-10,1000,-10,940,34,730,60,540,40],'#4a2e2c');quad([470,-10,760,-10,720,40,540,30],'#8a5640');
root([520,-10,440,90,300,60,170,170],104);root([610,0,560,90,500,110,430,150],70);root([730,0,740,60,700,110,690,150],84);root([900,-10,980,80,1120,50,1290,190],108);root([820,0,860,80,940,110,1010,150],64);
for(let i=0;i<420;i++){const x=rnd()*W,y=70+rnd()*110;line([x,y,x+(rnd()-.4)*14,y-14-rnd()*16],['#7cb050','#5c9a4c','#a8c860'][i%3],3)}
for(let i=0;i<110;i++)leafP(rnd()*W,rnd()*H,.4+rnd()*.5,rnd()*6,LC[i%5],'#8f3d2a');
g.globalAlpha=.45;g.fillStyle='#0c2a26';g.beginPath();g.roundRect(268,178,950,620,20);g.fill();g.globalAlpha=1;
rr(252,158,936,616,14,'#a03c32');rr(252,158,936,10,6,'#d8685a');for(let i=4;i>0;i--){rr(276-i*3,180+i*2,444+i*3,572,6,i%2?'#d8c8a0':'#f0e4c4');rr(720,180+i*2,444+i*3,572,6,i%2?'#d8c8a0':'#f0e4c4')}
const pgf=(x0,x1,r)=>{const q=g.createLinearGradient(x0,0,x1,0);r?(q.addColorStop(0,'#c8b48c'),q.addColorStop(.12,'#f0e2c2'),q.addColorStop(.5,'#fbf3de'),q.addColorStop(1,'#f3e6c6')):(q.addColorStop(0,'#f3e6c6'),q.addColorStop(.5,'#fbf3de'),q.addColorStop(.88,'#f0e2c2'),q.addColorStop(1,'#c8b48c'));return q};
rr(276,178,444,572,6,pgf(276,720,0));rr(720,178,444,572,6,pgf(720,1164,1));line([720,180,720,750],'#8a7450',3);quad([676,170,698,170,698,320,687,304,676,320],'#3f74b8');
leafP(1130,716,1.25,.5,'#f0a038','#8f3d2a');leafP(300,706,1,2.2,'#d8692c','#7a2f2c');leafP(1186,190,1.1,-.6,'#ffc850','#a8502c');
// 树影间漏下来的光
glow(330,210,300,'rgba(255,220,130,.16)');glow(1080,640,280,'rgba(255,220,130,.12)');
const fl=(x,y)=>x>250&&x<1190&&y>160&&y<770?Math.sin(x*.01)*.06:1.3+Math.sin(x*.02+y*.01)*.4;
const CALM = [[290,192,1152,740]];
