// 厚涂笔触：沿形体走向的弯曲笔触 + 鬃毛纹理 + 颜料厚度打光
const W=1440,H=860,K=2;let _s=7;const rnd=()=>(_s=(_s*1664525+1013904223)>>>0)/4294967296;
const src=document.createElement('canvas');src.width=W;src.height=H;const g=src.getContext('2d',{willReadFrequently:true});
const quad=(p,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const ell=(x,y,a,b,f,r=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
const glow=(x,y,r,c,a=1)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='lighter';g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1;g.globalCompositeOperation='source-over'};
const lin=(y0,y1,...s)=>{const q=g.createLinearGradient(0,y0,0,y1);s.forEach(([t,c])=>q.addColorStop(t,c));return q};
function paintAll(out,flow,opt={}){
 out.width=W*K;out.height=H*K;const o=out.getContext('2d',{willReadFrequently:true});
 const hc=document.createElement('canvas');hc.width=W*K;hc.height=H*K;const h=hc.getContext('2d',{willReadFrequently:true});
 o.scale(K,K);h.scale(K,K);h.fillStyle='#808080';h.fillRect(0,0,W,H);o.drawImage(src,0,0);
 const S=g.getImageData(0,0,W,H).data,N=W*H,L=new Float32Array(N);for(let i=0;i<N;i++)L[i]=S[i*4]*.3+S[i*4+1]*.59+S[i*4+2]*.11;
 let A=new Float32Array(N),B=new Float32Array(N),C=new Float32Array(N);
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x,a=L[i+1]-L[i-1],b=L[i+W]-L[i-W];A[i]=a*a;B[i]=b*b;C[i]=a*b}
 const blur=(a,r)=>{const t=new Float32Array(N);for(let y=0;y<H;y++){let s=0;for(let x=-r;x<W;x++){if(x+r<W)s+=a[y*W+x+r];if(x-r-1>=0)s-=a[y*W+x-r-1];if(x>=0)t[y*W+x]=s/(2*r+1)}}const u=new Float32Array(N);for(let x=0;x<W;x++){let s=0;for(let y=-r;y<H;y++){if(y+r<H)s+=t[(y+r)*W+x];if(y-r-1>=0)s-=t[(y-r-1)*W+x];if(y>=0)u[y*W+x]=s/(2*r+1)}}return u};
 for(let k=0;k<2;k++){A=blur(A,4);B=blur(B,4);C=blur(C,4)}
 const ang=(x,y)=>{x=Math.max(0,Math.min(W-1,x|0));y=Math.max(0,Math.min(H-1,y|0));const i=y*W+x,e=A[i]+B[i],f=flow(x,y);if(e<14)return f;const t=.5*Math.atan2(2*C[i],A[i]-B[i])+Math.PI/2,w=Math.min(1,(e-14)/60);
  const c=Math.cos(2*f)*(1-w)+Math.cos(2*t)*w,s=Math.sin(2*f)*(1-w)+Math.sin(2*t)*w;return .5*Math.atan2(s,c)};
 for(const [wid,len,step,gate] of (opt.layers||[[34,110,16,0],[17,60,9,16],[9,32,5.5,20],[4.6,17,3.2,26],[2.4,9,2,34]])){
  const now=gate?(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(out,0,0,W,H);return x.getImageData(0,0,W,H).data})():null;
  const P=[];for(let y=0;y<H+step;y+=step)for(let x=0;x<W+step;x+=step)P.push([x+(rnd()-.5)*step*1.4,y+(rnd()-.5)*step*1.4]);
  for(let i=P.length-1;i>0;i--){const k=(rnd()*(i+1))|0;[P[i],P[k]]=[P[k],P[i]]}
  for(const [px,py] of P){const x=Math.max(0,Math.min(W-1,px|0)),y=Math.max(0,Math.min(H-1,py|0)),i=(y*W+x)*4;
   if(now&&Math.abs(now[i]-S[i])+Math.abs(now[i+1]-S[i+1])+Math.abs(now[i+2]-S[i+2])<gate)continue;
   const r0=S[i],g0=S[i+1],b0=S[i+2],n=5,dl=len*(.7+rnd()*.6)/n,pts=[[px,py]];let a=ang(px,py),q=[px,py],sg=1;
   for(let k=0;k<n;k++){let b=ang(q[0],q[1]);if(Math.cos(b-a)<0)b+=Math.PI;a=b;q=[q[0]+Math.cos(a)*dl,q[1]+Math.sin(a)*dl];const xi=Math.max(0,Math.min(W-1,q[0]|0)),yi=Math.max(0,Math.min(H-1,q[1]|0)),j=(yi*W+xi)*4;
    if(k>0&&Math.abs(S[j]-r0)+Math.abs(S[j+1]-g0)+Math.abs(S[j+2]-b0)>70)break;pts.push(q)}
   if(pts.length<2)continue;
   const cm=(opt.calm||[]).some(q=>px>q[0]&&px<q[2]&&py>q[1]&&py<q[3])?.35:1,j1=(rnd()-.5)*16*cm,j2=(rnd()-.5)*13*cm,br=Math.max(2,Math.round(wid/2.6)),lw=wid/br*1.5;const nx=-Math.sin(a),ny=Math.cos(a);
   for(const c of [o,h]){c.lineCap='round';c.lineJoin='round'}
   for(let b=0;b<br;b++){const off=((b+.5)/br-.5)*wid,v=(rnd()-.5)*15*cm,cut=rnd()*.25;
    const path=c=>{c.beginPath();c.moveTo(pts[0][0]+nx*off+(pts[1][0]-pts[0][0])*cut,pts[0][1]+ny*off+(pts[1][1]-pts[0][1])*cut);for(let k=1;k<pts.length;k++)c.lineTo(pts[k][0]+nx*off,pts[k][1]+ny*off)};
    o.lineWidth=lw;o.strokeStyle=`rgb(${r0+j1+j2+v|0},${g0+j1+v|0},${b0+j1-j2+v|0})`;path(o);o.stroke();
    const e=Math.abs(off)/(wid/2);h.lineWidth=lw;const q2=(110+(rnd()*70+e*38)*cm)|0;h.strokeStyle=`rgba(${q2},${q2},${q2},.8)`;path(h);h.stroke()}}}
 const w=W*K,hh=H*K,O=o.getImageData(0,0,w,hh),D=O.data,Z=h.getImageData(0,0,w,hh).data,amt=opt.relief??.34;
 for(let y=1;y<hh-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4,d=(Z[i+4]-Z[i-4])+(Z[i+w*4]-Z[i-w*4]),m=Math.max(-26,Math.min(30,-d*amt));D[i]+=m;D[i+1]+=m;D[i+2]+=m*.92}
 o.putImageData(O,0,0);document.title='done'}
