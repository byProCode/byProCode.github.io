// 共用的小物件：都以"脚下那一点"为原点
const at=(x,y,s,f)=>{g.save();g.translate(x,y);g.scale(s,s);f();g.restore()};
const rr=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const line=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const shade=(x,y,a,b,al=.35,c='#10282c')=>{g.globalAlpha=al;ell(x,y,a,b,c);g.globalAlpha=1};
const hill=(fn,fill)=>{g.fillStyle=fill;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6)g.lineTo(x,fn(x));g.lineTo(W,H);g.fill()};
const grass=(fn,n,cs,d=90,k=1)=>{for(let i=0;i<n;i++){const x=rnd()*W,y=fn(x)+rnd()*rnd()*d;g.globalAlpha=.75;line([x,y,x+(rnd()-.4)*8*k,y-(8+rnd()*9)*k],cs[(rnd()*cs.length)|0],2.5)}g.globalAlpha=1};
const books=(x,y,s=1)=>at(x,y,s,()=>{let b=0;for(const [w,c,d] of [[92,'#2c6f8a',0],[82,'#c8443c',6],[88,'#e2b23c',-3],[70,'#1f8f76',5]]){b-=15;g.fillStyle=c;g.fillRect(-w/2+d,b,w,14);g.fillStyle='#fbeecb';g.fillRect(w/2+d-9,b+3,9,8)}});
const reader=(x,y,s=1)=>at(x,y,s,()=>{ell(0,-54,14,15,'#f0b890');ell(-4,-62,16,12,'#2a1c24');quad([-18,-40,20,-40,32,-2,-24,-2],'#d24b4b');quad([10,-14,10,0,-54,2,-50,-12],'#2c3f70');ell(-56,-4,10,6,'#f7ead0');quad([-34,-30,-8,-24,-10,-10,-38,-16],'#fff6de')});
const mailbox=(x,y,s=1)=>at(x,y,s,()=>{g.fillStyle='#6a4030';g.fillRect(-5,-72,10,72);rr(-36,-102,72,40,[20,20,3,3],'#c8443c');g.fillStyle='#f08070';g.fillRect(-28,-98,46,6);g.fillStyle='#fff6de';g.fillRect(-46,-86,26,17);g.fillStyle='#ffd35a';g.fillRect(28,-114,5,26);g.fillRect(28,-114,16,9)});
const sign=(x,y,s=1)=>at(x,y,s,()=>{g.fillStyle='#6a4030';g.fillRect(-5,-136,10,136);quad([-48,-130,44,-130,60,-116,44,-102,-48,-102],'#f3e2b6');quad([-42,-94,36,-94,36,-72,-42,-72,-54,-83],'#3f74b8');g.fillStyle='#5a4038';g.fillRect(-34,-119,64,5)});
const bottom=(y,c)=>{g.fillStyle=lin(y,H,[0,`rgba(${c},0)`],[.45,`rgba(${c},.5)`],[1,`rgba(${c},.8)`]);g.fillRect(0,y,W,H-y)};
const puffs=(cx,cy,w,h,n,dk,lt)=>{const b=[];for(let i=0;i<n;i++){const t=rnd()*2-1,e=Math.pow(1-t*t,.7)*(.7+.3*Math.sin(t*6+cx)),u=rnd();b.push([cx+t*w,cy-u*h*e,(.12+rnd()*.14)*h*(.6+e*.6),u*e])}b.sort((p,q)=>q[3]-p[3]);const m=(t,o)=>`rgb(${dk.map((v,i)=>Math.min(255,v+(lt[i]-v)*t+o)|0)})`;
 for(const [x,y,r,u] of b){const t=.1+u*.8;ell(x,y+r*.3,r*1.5,r*.8,m(t,-14));ell(x-r*.15,y,r*1.1,r*.6,m(t,4));ell(x-r*.3,y-r*.2,r*.65,r*.34,m(Math.min(1,t+.25),8))}};
