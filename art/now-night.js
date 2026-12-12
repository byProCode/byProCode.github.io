// 这幅画的底稿；brush.js 会用笔触把它重画一遍
const leafP=(x,y,s,r,c,v)=>at(x,y,s,()=>{g.rotate(r);g.fillStyle=c;g.beginPath();g.moveTo(-30,0);g.bezierCurveTo(-14,-22,14,-20,32,0);g.bezierCurveTo(14,20,-14,22,-30,0);g.fill();if(v)line([-42,2,26,0],v,2.6)});
const LC=['#e8892e','#ffc850','#c4502c','#d8692c','#f0a038'];
g.fillStyle=lin(0,600,[0,'#0c1238'],[.5,'#262c70'],[.85,'#5c4a90'],[1,'#a8708c']);g.fillRect(0,0,W,H);
for(let i=0;i<2600;i++){const t=rnd(),w=rnd()+rnd()+rnd()+rnd()-2;g.globalAlpha=.055;ell(300+t*1100+w*60,520-t*560+w*150,18+rnd()*34,9+rnd()*13,['#6f7fd8','#b090dc','#e0a8c8'][i%3],-.5)}g.globalAlpha=1;
for(let i=0;i<220;i++){const r=1.2+rnd()*rnd()*2.6;ell(rnd()*W,rnd()*480,r,r,['#fffbe8','#ffe7b0','#cfe0ff'][i%3])}
hill(x=>540-34*Math.sin(x*.005+1),'#454a88');hill(x=>590-20*Math.sin(x*.006+3),'#28386a');
const gy=x=>668-16*Math.sin(x*.0035+.6);hill(gy,lin(640,H,[0,'#3f6a50'],[.4,'#1f4844'],[1,'#0b2230']));
// 右侧的树干，被火照亮
quad([1250,-20,1460,-20,1460,H,1150,H,1226,690,1262,560],'#2a1c30');for(let i=0;i<60;i++){const x=1262+rnd()*170,y=rnd()*700;line([x,y,x+(rnd()-.5)*14,y+50+rnd()*70],x<1310?'#c8743c':x<1360?'#6a4040':'#3a2638',7)}
for(let i=0;i<240;i++){const x=940+Math.sqrt(rnd())*510,y=rnd()*rnd()*(60+(x-940)*.42);leafP(x,y,.6+rnd()*.5,rnd()*6,y>90?['#e8892e','#f0a038','#d8692c'][i%3]:['#6a3a4c','#8a4a48','#50305c'][i%3])}
glow(1010,600,560,'rgba(255,130,50,.5)');grass(gy,900,['#5c8a64','#3f6a5c','#8a9a5c'],150,1.6);
for(let i=0;i<220;i++){const a=rnd()*6.3,r=90+rnd()*260,x=1010+Math.cos(a)*r,y=748+Math.sin(a)*r*.22;line([x,y,x+4,y-14],['#f2a04c','#d8b050','#c8743c'][i%3],3)}
// 石头圈、木柴、火
for(let i=0;i<13;i++){const a=i/13*6.283,x=1010+Math.cos(a)*150,y=756+Math.sin(a)*34;ell(x,y,30,20,'#4a3c50');ell(x+(1010-x)*.07,y-7,22,11,'#c88a68')}
for(const [a,b,c,d] of [[900,762,1090,716],[930,716,1120,762],[950,770,1070,706]]){line([a,b,c,d],'#4a2a24',24);line([a,b-6,c,d-6],'#c8743c',7)}
glow(1010,620,300,'rgba(255,150,50,1)');const fla=(x,w,h,k,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-w,746);g.bezierCurveTo(x-w*1.25,746-h*.42,x-w*.1+k,746-h*.5,x+k,746-h);g.bezierCurveTo(x+w*.35+k*.4,746-h*.6,x+w*1.3,746-h*.4,x+w,746);g.closePath();g.fill()};fla(1010,100,270,14,'#e8562a');fla(942,48,180,-16,'#e8562a');fla(1082,46,196,18,'#e8562a');fla(1008,76,216,-12,'#ff9434');fla(956,36,130,-8,'#ff9434');fla(1072,34,140,10,'#ff9434');fla(1014,52,158,8,'#ffcf56');fla(1010,28,92,-4,'#fff6c0');
for(let i=0;i<70;i++)ell(1010+(rnd()-.5)*(150+i*2),520-rnd()*440,2+rnd()*2.4,3.4,i%2?'#ffc860':'#ff8a3c');
// 支架和水壶
line([820,778,1010,330,1200,778],'#5a3a34',11);line([816,776,1006,330],'#d08a58',3);line([1010,336,1010,448],'#2a2030',4);
at(1010,520,1.5,()=>{rr(-38,-34,76,52,[10,10,24,24],'#34607c');rr(-34,-32,14,44,7,'#f0a860');ell(0,-34,30,7,'#24465c');ell(0,-42,6,5,'#e0b050');quad([34,-20,60,-34,62,-28,38,-2],'#34607c');g.strokeStyle='#2a2030';g.lineWidth=4;g.beginPath();g.arc(0,-32,32,Math.PI,0);g.stroke()});
for(let i=0;i<16;i++){g.globalAlpha=.4-i*.022;ell(1108+Math.sin(i*.8)*10+i*3,462-i*17,9+i*1.8,8+i,'#f4dcd8')}g.globalAlpha=1;
books(760,800,1.25);at(1240,800,1,()=>{rr(-26,-54,52,54,[3,3,10,10],'#d24b4b');rr(-26,-54,10,50,4,'#ff9a6c');ell(0,-54,26,7,'#4a2a24')});
{const q=g.createLinearGradient(0,0,720,0);q.addColorStop(0,'rgba(8,12,44,.62)');q.addColorStop(1,'rgba(8,12,44,0)');g.fillStyle=q;g.fillRect(0,0,720,H)}
const fl=(x,y)=>y>gy(x)?Math.sin(x*.01)*.15:x>1240?1.5:-.5+Math.sin(x*.005+y*.006)*.35;
const CALM = [];
