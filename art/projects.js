// 这幅画的底稿；brush.js 会用笔触把它重画一遍
const leafP=(x,y,s,r,c,v)=>at(x,y,s,()=>{g.rotate(r);g.fillStyle=c;g.beginPath();g.moveTo(-30,0);g.bezierCurveTo(-14,-22,14,-20,32,0);g.bezierCurveTo(14,20,-14,22,-30,0);g.fill();if(v)line([-42,2,26,0],v,2.6)});
const LC=['#e8892e','#ffc850','#c4502c','#d8692c','#f0a038'];
for(let i=0;i<19;i++){const x=i*78;g.fillStyle=['#b8783f','#a96a36','#c08348','#9f6232'][i%4];g.fillRect(x,0,78,640);g.fillStyle='#6f4022';g.fillRect(x,0,4,640);for(let k=0;k<5;k++)line([x+10+rnd()*58,rnd()*600,x+10+rnd()*58,rnd()*600+40],'#8f5a2e',2)}
for(const y of [60,590]){g.fillStyle='#7a4826';g.fillRect(0,y,W,24);g.fillStyle='#d49a5c';g.fillRect(0,y,W,5)}
// 窗外是树叶和远山
rr(96,136,420,348,6,'#6a3c20');g.save();g.beginPath();g.rect(114,154,384,312);g.clip();g.fillStyle=lin(154,466,[0,'#6fb4c0'],[.6,'#dfe6c4'],[1,'#ffdfa4']);g.fillRect(114,154,384,312);g.translate(0,0);
for(const [y,c,p] of [[400,'#9fc0b4',1],[424,'#7fa98f',3],[444,'#5f9a5a',.4]]){g.fillStyle=c;g.beginPath();g.moveTo(114,470);for(let x=114;x<=500;x+=6)g.lineTo(x,y-12*Math.sin(x*.014+p));g.lineTo(500,470);g.fill()}
for(let i=0;i<420;i++){const t=rnd(),x=114+t*384,y=150+rnd()*rnd()*(150-90*Math.sin(t*3.1));leafP(x,y,.3+rnd()*.3,rnd()*6,['#c4502c','#e8892e','#f0a038','#ffc850','#ffd978'][(i/84)|0])}g.restore();
g.fillStyle='#7a4826';g.fillRect(300,154,12,312);g.fillRect(114,304,384,11);rr(82,480,448,20,4,'#d49a5c');
at(160,480,1,()=>{quad([-26,-40,26,-40,20,0,-20,0],'#c8604a');for(let i=0;i<7;i++){const a=-2.8+i*.42;line([0,-40,Math.cos(a)*42,-40+Math.sin(a)*52],i%2?'#4f9a5c':'#2f7a4c',9)}});
g.globalCompositeOperation='lighter';quad([114,154,498,154,1000,860,300,860],'rgba(255,200,110,.13)');g.globalCompositeOperation='source-over';
// 桌子
quad([0,640,W,640,W,H,0,H],lin(640,H,[0,'#c98a4e'],[1,'#7a4626']));g.fillStyle='#e8b070';g.fillRect(0,640,W,7);for(let i=0;i<40;i++){const y=660+rnd()*190;line([rnd()*W,y,rnd()*W,y+2],'#a0683a',2)}
// 电脑
g.globalAlpha=.4;ell(930,716,390,22,'#3a1c10');g.globalAlpha=1;rr(608,104,644,486,18,'#39404e');rr(608,104,644,6,4,'#8a94a8');rr(626,122,608,450,6,'#fbf3e2');quad([596,592,1264,592,1324,700,536,700],'#9aa4b4');quad([536,700,1324,700,1318,714,542,714],'#5f6878');quad([650,606,1210,606,1240,656,620,656],'#3f4656');for(let r=0;r<4;r++)for(let c=0;c<15;c++){g.fillStyle='#69738a';g.fillRect(636-r*4+c*(39+r*.6),609+r*11.5,31,8)}quad([850,664,1010,664,1018,694,842,694],'#b8c0cc');
// 桌上的工具
at(330,800,1.5,()=>{books(0,0,1)});at(150,770,1,()=>{rr(-34,-76,68,76,[4,4,14,14],'#3f7f9a');ell(0,-76,34,9,'#5a3020');g.strokeStyle='#3f7f9a';g.lineWidth=10;g.beginPath();g.arc(40,-40,18,-1.4,1.4);g.stroke()});
line([1180,790,1330,752],'#e0a93a',13);line([1330,752,1346,748],'#3a2a24',8);line([480,760,548,812],'#8a94a8',9);line([470,752,496,772],'#c8443c',17);
for(const [x,y,r] of [[1290,800,.4],[620,790,2],[420,700,1]])leafP(x,y,.8,r,LC[(x/10|0)%5],'#8f3d2a');
for(const [x,y,c,r] of [[1330,180,'#ffe08a',.05],[1350,300,'#f4a890',-.06]]){at(x,y,1,()=>{g.rotate(r);g.fillStyle=c;g.fillRect(-42,-42,84,84);line([-26,-14,24,-14],'#8a6040',3);line([-26,4,14,4],'#8a6040',3);ell(0,-38,5,5,'#c8443c')})}
const fl=(x,y)=>y>640?Math.sin(x*.01)*.08:1.57+Math.sin(y*.01)*.05;
const CALM = [[630,126,1230,568]];
