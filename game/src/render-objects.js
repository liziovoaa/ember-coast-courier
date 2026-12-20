/* ---------- world objects ---------- */
function runwayPoint(along,across,y){
  const s=Math.sin(RUNWAY.heading),c=Math.cos(RUNWAY.heading);
  const x=RUNWAY.x+along*s+across*c,z=RUNWAY.z+along*c-across*s;
  return project(x,(y===undefined?terrainH(x,z):y)+2.2,z);
}
function drawRunway(){
  const L=RUNWAY.len/2,Wd=RUNWAY.wid/2;
  const corners=[runwayPoint(-L,-Wd),runwayPoint(L,-Wd),runwayPoint(L,Wd),runwayPoint(-L,Wd)];
  if(corners.some(p=>!p))return;
  poly(corners,'#3c4149');
  const inner=[runwayPoint(-L+8,-Wd+5),runwayPoint(L-8,-Wd+5),runwayPoint(L-8,Wd-5),runwayPoint(-L+8,Wd-5)];
  if(inner.every(Boolean))poly(inner,'#474d57');
  // centreline dashes
  ctx.fillStyle='rgba(255,244,214,0.92)';
  for(let a=-L+40;a<L-30;a+=86){
    const p1=runwayPoint(a,-3.4),p2=runwayPoint(a+44,-3.4),p3=runwayPoint(a+44,3.4),p4=runwayPoint(a,3.4);
    if([p1,p2,p3,p4].every(Boolean))poly([p1,p2,p3,p4],'rgba(255,244,214,0.92)');
  }
  // threshold bars
  for(const end of[-1,1])for(let i=-3;i<=3;i++){
    const a=end*(L-26),ac=i*8.4;
    const p1=runwayPoint(a-16,ac-2.6),p2=runwayPoint(a+16,ac-2.6),
          p3=runwayPoint(a+16,ac+2.6),p4=runwayPoint(a-16,ac+2.6);
    if([p1,p2,p3,p4].every(Boolean))poly([p1,p2,p3,p4],'rgba(255,255,255,0.95)');
  }
  // edge lights, glowing at dusk
  for(let a=-L;a<=L;a+=82)for(const side of[-1,1]){
    const p=runwayPoint(a,side*(Wd+7),terrainH(RUNWAY.x,RUNWAY.z)+4);
    if(!p)continue;
    const r=clamp(p.s*3.4,1.1,5);
    const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r*3.4);
    g.addColorStop(0,'rgba(255,224,150,0.95)');g.addColorStop(1,'rgba(255,190,90,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,r*3.4,0,TAU);ctx.fill();
  }
  // hangars beside the strip
  for(let i=0;i<3;i++){
    const a=-260+i*250,base=runwayPoint(a,Wd+95);
    if(!base)continue;
    const w=clamp(base.s*150,4,240),h=w*0.34;
    ctx.fillStyle=i===1?'#8a4f3d':'#6e5a4e';
    ctx.beginPath();ctx.moveTo(base.x-w/2,base.y);ctx.lineTo(base.x-w/2,base.y-h*0.55);
    ctx.quadraticCurveTo(base.x,base.y-h*1.25,base.x+w/2,base.y-h*0.55);
    ctx.lineTo(base.x+w/2,base.y);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(255,214,150,0.85)';
    ctx.fillRect(base.x-w*0.30,base.y-h*0.52,w*0.60,h*0.52);
  }
}
function drawTree(t){
  const base=project(t.x,t.h,t.z);if(!base||base.y>H+60)return;
  const s=base.s*t.s;if(s<0.55)return;
  const trunkH=16*s,canH=52*s,canW=21*s;
  ctx.strokeStyle='#5b4230';ctx.lineWidth=Math.max(1,3.4*s);
  ctx.beginPath();ctx.moveTo(base.x,base.y);ctx.lineTo(base.x,base.y-trunkH);ctx.stroke();
  const greens=[[46,96,58],[58,116,64],[38,84,62],[74,128,66]];
  const col=greens[(t.tone*4)|0];
  for(let i=0;i<3;i++){
    const y0=base.y-trunkH-i*canH*0.30,w=canW*(1-i*0.24),hh=canH*0.52;
    poly([{x:base.x-w,y:y0},{x:base.x+w,y:y0},{x:base.x,y:y0-hh}],
      fogged(mix(col,[255,190,120],i*0.10),base.z));
  }
}
function drawHouse(hs){
  const p=project(hs.x,hs.h,hs.z);if(!p||p.y>H+80)return;
  const s=p.s;if(s<0.35)return;
  const w=hs.w*s,d=hs.d*s*0.55,ht=hs.ht*s;
  const walls=[[250,238,214],[246,222,190],[238,208,178],[252,244,226]][(hs.tone*4)|0];
  // front + side walls (simple isometric-ish box facing camera)
  poly([{x:p.x-w/2,y:p.y},{x:p.x+w/2,y:p.y},{x:p.x+w/2,y:p.y-ht},{x:p.x-w/2,y:p.y-ht}],
    fogged(walls,p.z));
  poly([{x:p.x+w/2,y:p.y},{x:p.x+w/2+d,y:p.y-d*0.4},{x:p.x+w/2+d,y:p.y-ht-d*0.4},{x:p.x+w/2,y:p.y-ht}],
    fogged(mix(walls,[120,90,80],0.35),p.z));
  // terracotta roof
  const roof=mix([186,84,58],[150,62,48],hs.tone);
  poly([{x:p.x-w/2-4*s,y:p.y-ht},{x:p.x+w/2+4*s,y:p.y-ht},
        {x:p.x+w/2+d,y:p.y-ht-d*0.4-13*s},{x:p.x-w/2+d*0.4,y:p.y-ht-d*0.4-13*s}],
    fogged(roof,p.z));
  poly([{x:p.x-w/2-4*s,y:p.y-ht},{x:p.x-w/2+d*0.4,y:p.y-ht-d*0.4-13*s},
        {x:p.x-w/2+d*0.4,y:p.y-ht-d*0.4},{x:p.x-w/2,y:p.y-ht}],
    fogged(mix(roof,[90,50,44],0.4),p.z));
  // lit windows
  if(s>0.8){
    ctx.fillStyle='rgba(255,205,110,0.95)';
    const ww=Math.max(1.6,7*s),wh=Math.max(2,9*s);
    ctx.fillRect(p.x-w*0.32,p.y-ht*0.66,ww,wh);
    ctx.fillRect(p.x+w*0.10,p.y-ht*0.66,ww,wh);
    if(ht>30*s)ctx.fillRect(p.x-w*0.10,p.y-ht*0.34,ww,wh);
  }
}
function drawLighthouse(){
  const base=project(LIGHTHOUSE.x,LIGHTHOUSE.h,LIGHTHOUSE.z);
  if(!base)return;
  const s=base.s,Ht=190*s,w0=26*s,w1=16*s;
  for(let i=0;i<5;i++){
    const y0=base.y-Ht*i/5,y1=base.y-Ht*(i+1)/5;
    const wa=lerp(w0,w1,i/5),wb=lerp(w0,w1,(i+1)/5);
    poly([{x:base.x-wa,y:y0},{x:base.x+wa,y:y0},{x:base.x+wb,y:y1},{x:base.x-wb,y:y1}],
      i%2?'#e4573d':'#fdf3e0');
  }
  const topY=base.y-Ht;
  ctx.fillStyle='#33404f';ctx.fillRect(base.x-w1*1.25,topY-16*s,w1*2.5,16*s);
  poly([{x:base.x-w1*1.5,y:topY-16*s},{x:base.x+w1*1.5,y:topY-16*s},{x:base.x,y:topY-42*s}],'#b8432f');
  // rotating beam
  const a=S.time*0.55;
  const tip=project(LIGHTHOUSE.x+Math.sin(a)*2600,LIGHTHOUSE.h+185,LIGHTHOUSE.z+Math.cos(a)*2600);
  if(tip){
    const g=ctx.createLinearGradient(base.x,topY-8*s,tip.x,tip.y);
    g.addColorStop(0,'rgba(255,240,190,0.50)');g.addColorStop(1,'rgba(255,240,190,0)');
    ctx.fillStyle=g;
    poly([{x:base.x,y:topY-14*s},{x:tip.x,y:tip.y-46*tip.s*8},{x:tip.x,y:tip.y+46*tip.s*8},
          {x:base.x,y:topY-2*s}],g);
  }
  const lg=ctx.createRadialGradient(base.x,topY-8*s,0,base.x,topY-8*s,60*s+8);
  lg.addColorStop(0,'rgba(255,246,200,0.95)');lg.addColorStop(1,'rgba(255,246,200,0)');
  ctx.fillStyle=lg;ctx.beginPath();ctx.arc(base.x,topY-8*s,60*s+8,0,TAU);ctx.fill();
}
function drawBalloon(b){
  const y=b.y+Math.sin(S.time*0.4+b.phase)*16;
  const p=project(b.x+Math.sin(S.time*0.05+b.phase)*90,y,b.z);
  if(!p)return;
  const s=p.s*b.s,R=64*s;if(R<3)return;
  for(let i=-3;i<=3;i++){
    ctx.beginPath();
    ctx.ellipse(p.x,p.y,R*Math.abs(Math.cos(i/3.4*Math.PI/2))*0.98+1,R*1.12,0,0,TAU);
    ctx.fillStyle=css(i%2?mix(b.col,[255,255,255],0.35):b.col,0.96);ctx.fill();
  }
  ctx.strokeStyle='rgba(70,48,36,0.8)';ctx.lineWidth=Math.max(1,2*s);
  ctx.beginPath();
  ctx.moveTo(p.x-R*0.42,p.y+R*0.95);ctx.lineTo(p.x-13*s,p.y+R*1.55);
  ctx.moveTo(p.x+R*0.42,p.y+R*0.95);ctx.lineTo(p.x+13*s,p.y+R*1.55);ctx.stroke();
  ctx.fillStyle='#8a5a36';ctx.fillRect(p.x-16*s,p.y+R*1.55,32*s,24*s);
}
function drawCloud(c){
  const p=project(c.x+((S.time*14+c.s)%900)-450,c.y,c.z);
  if(!p||p.y<-160||p.y>H+80)return;
  const s=p.s*c.s;if(s<8)return;
  ctx.save();ctx.globalAlpha=c.a;
  const puffs=[[-0.55,0.10,0.55],[-0.22,-0.14,0.78],[0.16,-0.20,0.9],[0.52,0.02,0.62],[0.05,0.14,0.8]];
  for(const [ox,oy,r] of puffs){
    const g=ctx.createRadialGradient(p.x+ox*s,p.y+oy*s*0.4,0,p.x+ox*s,p.y+oy*s*0.4,r*s*0.62);
    g.addColorStop(0,'rgba(255,244,228,0.92)');
    g.addColorStop(0.7,'rgba(252,214,190,0.55)');
    g.addColorStop(1,'rgba(252,214,190,0)');
    ctx.fillStyle=g;ctx.beginPath();
    ctx.ellipse(p.x+ox*s,p.y+oy*s*0.4,r*s*0.72,r*s*0.40,0,0,TAU);ctx.fill();
  }
  ctx.restore();
}
function drawRing(r,isNext){
  const N=44,pts=[];
  // ring faces the approach: plane perpendicular to direction from previous point
  const idx=RINGS.indexOf(r);
  const prev=idx===0?{x:-150,z:-1750}:RINGS[idx-1];
  const ang=Math.atan2(r.x-prev.x,r.z-prev.z);
  const rx=Math.cos(ang),rz=-Math.sin(ang);
  for(let i=0;i<=N;i++){
    const a=i/N*TAU,off=Math.cos(a)*r.r,up=Math.sin(a)*r.r;
    const p=project(r.x+rx*off,r.y+up,r.z+rz*off);
    if(!p)return;pts.push(p);
  }
  const pulse=isNext?1+Math.sin(S.time*4)*0.16:1;
  const baseW=clamp(pts[0].s*13,1.4,15)*pulse;
  ctx.lineCap='round';
  // glow pass
  ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
  ctx.strokeStyle=r.done?'rgba(140,220,170,0.20)':`rgba(255,190,80,${isNext?0.42:0.22})`;
  ctx.lineWidth=baseW*2.7;ctx.stroke();
  // gold band with shading segments
  for(let i=0;i<N;i++){
    const a=i/N*TAU;
    const light=0.72+0.42*Math.max(0,Math.sin(a+0.7));
    ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[i+1].x,pts[i+1].y);
    ctx.strokeStyle=r.done?`rgba(120,205,160,${0.55*light})`
      :`rgba(${255*light|0},${196*light|0},${84*light|0},0.97)`;
    ctx.lineWidth=baseW;ctx.stroke();
  }
  // sparkles on the next ring
  if(isNext&&!r.done){
    for(let i=0;i<7;i++){
      const a=S.time*1.7+i/7*TAU;
      const p=pts[Math.floor(((a%TAU)/TAU)*N)];
      const tw=0.5+0.5*Math.sin(S.time*6+i*2.1);
      ctx.fillStyle=`rgba(255,246,205,${0.35+0.6*tw})`;
      ctx.beginPath();ctx.arc(p.x,p.y,baseW*(0.32+0.3*tw),0,TAU);ctx.fill();
    }
  }
}
function drawObjects(){
  const items=[];
  for(const t of TREES){const d=Math.hypot(t.x-CAM.x,t.z-CAM.z);
    if(d<2900)items.push({d,fn:()=>drawTree(t)});}
  for(const hs of HOUSES){const d=Math.hypot(hs.x-CAM.x,hs.z-CAM.z);
    if(d<3400)items.push({d,fn:()=>drawHouse(hs)});}
  items.push({d:Math.hypot(LIGHTHOUSE.x-CAM.x,LIGHTHOUSE.z-CAM.z),fn:drawLighthouse});
  for(const b of BALLOONS)items.push({d:Math.hypot(b.x-CAM.x,b.z-CAM.z),fn:()=>drawBalloon(b)});
  items.sort((a,b)=>b.d-a.d);
  for(const it of items)it.fn();
  const next=RINGS.find(r=>!r.done);
  const ringItems=RINGS.map(r=>({r,d:Math.hypot(r.x-CAM.x,r.z-CAM.z)}))
    .sort((a,b)=>b.d-a.d);
  for(const {r} of ringItems)drawRing(r,r===next);
  const cloudItems=CLOUDS.map(c=>({c,d:Math.hypot(c.x-CAM.x,c.z-CAM.z)}))
    .sort((a,b)=>b.d-a.d);
  for(const {c} of cloudItems)drawCloud(c);
}

