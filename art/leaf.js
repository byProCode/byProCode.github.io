// 一片亮叶子（透明底），首页和树冠里按提交记录摆放
const leafP=(x,y,s,r,c,v)=>at(x,y,s,()=>{g.rotate(r);g.fillStyle=c;g.beginPath();g.moveTo(-30,0);g.bezierCurveTo(-14,-22,14,-20,32,0);g.bezierCurveTo(14,20,-14,22,-30,0);g.fill();if(v)line([-42,2,26,0],v,2.6)});
const LC=['#e8892e','#ffc850','#c4502c','#d8692c','#f0a038'];

g.fillStyle='#e8a040';g.fillRect(0,0,W,H);const LS=15,LX=720,LY=430;leafP(LX,LY,LS*1.2,0,'#ffd04c');
at(LX,LY,LS,()=>{g.fillStyle='#ffd04c';g.fillRect(-60,-40,120,80);g.fillStyle='#fff0a4';g.fillRect(-60,-40,120,40);line([-44,2,27,0],'#b8642c',2.2);for(let i=-1;i<3;i++){line([i*10-6,0,i*10+4,-9+Math.abs(i)*1.2],'#e09a3c',1.2);line([i*10-6,1,i*10+4,9-Math.abs(i)*1.2],'#d88a34',1.2)}});
const fl=()=>.1;const CALM=[];
const DONE=o=>{const c=o.getContext('2d');c.globalCompositeOperation='destination-in';const m=document.createElement('canvas');m.width=o.width;m.height=o.height;const q=m.getContext('2d');q.scale(K,K);q.translate(LX,LY);q.scale(LS,LS);q.fillStyle='#000';q.beginPath();q.moveTo(-30,0);q.bezierCurveTo(-14,-22,14,-20,32,0);q.bezierCurveTo(14,20,-14,22,-30,0);q.fill();q.lineWidth=2.4;q.lineCap='round';q.beginPath();q.moveTo(-42,2);q.lineTo(-28,1);q.stroke();c.setTransform(1,0,0,1,0,0);c.drawImage(m,0,0)};
