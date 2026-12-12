// 这幅画的底稿；brush.js 会用笔触把它重画一遍
const leafP=(x,y,s,r,c,v)=>at(x,y,s,()=>{g.rotate(r);g.fillStyle=c;g.beginPath();g.moveTo(-30,0);g.bezierCurveTo(-14,-22,14,-20,32,0);g.bezierCurveTo(14,20,-14,22,-30,0);g.fill();if(v)line([-42,2,26,0],v,2.6)});
const LC=['#e8892e','#ffc850','#c4502c','#d8692c','#f0a038'];
// 树皮近景
g.fillStyle=lin(0,H,[0,'#6a4034'],[1,'#4a2c2a']);g.fillRect(0,0,W,H);
for(let i=0;i<520;i++){const x=rnd()*W,y=rnd()*H-60,l=70+rnd()*170,k=Math.sin(x*.021)*.5+.5,w=8+rnd()*14;line([x,y,x+Math.sin(y*.01+x*.02)*16,y+l*.5,x+Math.sin((y+l)*.01+x*.02)*16,y+l],k>.66?['#a8693f','#b87848','#8f5638'][i%3]:k>.3?['#7a4836','#8a5640'][i%2]:['#4a2c2c','#3c2228'][i%2],w)}
{const q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,'rgba(255,196,110,.3)');q.addColorStop(.4,'rgba(255,190,110,.1)');q.addColorStop(1,'rgba(30,10,30,.5)');g.fillStyle=q;g.fillRect(0,0,W,H)}
// 信箱
g.globalAlpha=.5;g.fillStyle='#1c0e14';g.beginPath();g.roundRect(150,300,480,360,[150,150,20,20]);g.fill();g.globalAlpha=1;
rr(124,268,480,372,[160,160,14,14],'#b83c32');g.fillStyle='#d85a48';g.beginPath();g.roundRect(124,268,430,372,[150,150,14,14]);g.fill();rr(160,304,360,320,[128,128,8,8],'#f08a70');rr(170,314,340,310,[122,122,6,6],'#3a1a20');
for(const [x,y,w,h,r,c] of [[210,470,250,150,-.08,'#e8d8b4'],[236,440,240,160,.06,'#fff3d8'],[200,510,260,110,-.02,'#cfe0ea']])at(x+w/2,y+h/2,1,()=>{g.rotate(r);g.fillStyle=c;g.fillRect(-w/2,-h/2,w,h);line([-w/2,-h/2,0,8,w/2,-h/2],'#b89a78',3)});ell(340,540,15,15,'#c8443c');
quad([124,640,554,640,610,742,96,742],'#c84a3c');quad([140,648,540,648,582,728,118,728],'#e87460');quad([96,742,610,742,608,754,100,754],'#8a2a28');ell(350,710,15,7,'#ffd35a');
rr(600,330,13,130,3,'#e8b23c');rr(600,330,66,42,4,'#ffd35a');for(const [x,y] of [[200,330],[506,330]])ell(x,y-18,6,6,'#8a3030');
// 信纸
at(986,435,1,()=>{g.rotate(.021);g.globalAlpha=.5;g.fillStyle='#1c0e14';g.fillRect(-268,-350,568,740);g.globalAlpha=1;g.fillStyle='#e0cfa4';g.fillRect(-284,-364,568,734);g.fillStyle='#fbf3de';g.fillRect(-280,-365,560,730);ell(0,-352,11,11,'#c8443c');ell(-3,-355,5,4,'#ff9a88')});
for(const [x,y,s,r,c] of [[660,790,1.5,.4,'#f0a038'],[1330,120,1.3,2,'#ffc850'],[1360,700,1.6,-.6,'#d8692c'],[70,150,1.4,1,'#e8892e'],[80,790,1.3,-.3,'#ffc850'],[640,120,1,2.6,'#c4502c']])leafP(x,y,s,r,c,'#7a2f2c');
const fl=(x,y)=>1.57+Math.sin(y*.008+x*.015)*.14;
const CALM = [[712,76,1262,796]];
