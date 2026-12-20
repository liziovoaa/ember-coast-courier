/* ---------- 3D projection ---------- */
let BASIS=null,FOCAL=600;
function computeBasis(){
  const ch=Math.cos(CAM.heading),sh=Math.sin(CAM.heading);
  const cp=Math.cos(CAM.pitch),sp=Math.sin(CAM.pitch);
  const fwd={x:sh*cp,y:sp,z:ch*cp};
  let right={x:ch,y:0,z:-sh};
  let up={x:-sh*sp,y:cp,z:-ch*sp};
  // camera roll
  const cr=Math.cos(CAM.roll),sr=Math.sin(CAM.roll);
  const r2={x:right.x*cr+up.x*sr,y:right.y*cr+up.y*sr,z:right.z*cr+up.z*sr};
  const u2={x:up.x*cr-right.x*sr,y:up.y*cr-right.y*sr,z:up.z*cr-right.z*sr};
  BASIS={fwd,right:r2,up:u2};
  FOCAL=H*1.05;
}
function project(x,y,z){
  const dx=x-CAM.x,dy=y-CAM.y,dz=z-CAM.z;
  const cz=dx*BASIS.fwd.x+dy*BASIS.fwd.y+dz*BASIS.fwd.z;
  if(cz<4)return null;
  const cx=dx*BASIS.right.x+dy*BASIS.right.y+dz*BASIS.right.z;
  const cy=dx*BASIS.up.x+dy*BASIS.up.y+dz*BASIS.up.z;
  return{x:W/2+cx/cz*FOCAL,y:H*0.52-cy/cz*FOCAL,z:cz,s:FOCAL/cz};
}
function poly(pts,fill,stroke){
  ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
  for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);
  ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
}
const FOG=[246,196,150];
function fogged(col,dist){
  const t=clamp((dist-900)/5200,0,0.88);
  return css(mix(col,FOG,t));
}
function drawSky(){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#2c4a7c');g.addColorStop(0.34,'#7d86b8');
  g.addColorStop(0.55,'#e8a37c');g.addColorStop(0.68,'#f7c489');
  g.addColorStop(0.72,'#f2b183');g.addColorStop(1,'#2e6f79');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // sun, low in the west-northwest
  const sun=project(CAM.x-5200,CAM.y+760,CAM.z+6800);
  if(sun){
    const R=H*0.30;
    const sg=ctx.createRadialGradient(sun.x,sun.y,0,sun.x,sun.y,R);
    sg.addColorStop(0,'rgba(255,240,205,0.95)');sg.addColorStop(0.12,'rgba(255,214,150,0.75)');
    sg.addColorStop(0.45,'rgba(250,170,110,0.28)');sg.addColorStop(1,'rgba(250,170,110,0)');
    ctx.fillStyle=sg;ctx.fillRect(sun.x-R,sun.y-R,R*2,R*2);
    ctx.beginPath();ctx.arc(sun.x,sun.y,H*0.038,0,TAU);
    ctx.fillStyle='#fff3d4';ctx.fill();
  }
  // distant headlands silhouette
  ctx.fillStyle='rgba(84,84,130,0.5)';
  for(let i=0;i<7;i++){
    const a=i/7*TAU+0.4;
    const p=project(CAM.x+Math.sin(a)*9500,180+((i*137)%220),CAM.z+Math.cos(a)*9500);
    if(!p)continue;
    const w=H*0.55,h=H*(0.05+((i*53)%40)/600);
    ctx.beginPath();ctx.moveTo(p.x-w,p.y);ctx.quadraticCurveTo(p.x,p.y-h*2.1,p.x+w,p.y);
    ctx.closePath();ctx.fill();
  }
}
function drawOcean(){
  const R=9800,cx=CAM.x,cz=CAM.z;
  const corners=[[cx-R,0,cz-R],[cx+R,0,cz-R],[cx+R,0,cz+R],[cx-R,0,cz+R]]
    .map(p=>project(p[0],p[1],p[2]));
  // clip: if any corner behind, just paint lower half
  const g=ctx.createLinearGradient(0,H*0.5,0,H);
  g.addColorStop(0,'#7fa8a4');g.addColorStop(0.25,'#3d7f88');g.addColorStop(1,'#1d4e63');
  if(corners.every(Boolean)){poly(corners,g);}
  else{ctx.fillStyle=g;ctx.fillRect(0,H*0.52,W,H*0.48);}
  // sun glitter path + wave sparkles (deterministic, camera-snapped)
  ctx.save();ctx.globalAlpha=0.5;
  const step=260;
  const gx=Math.floor(CAM.x/step)*step,gz=Math.floor(CAM.z/step)*step;
  for(let i=-14;i<15;i++)for(let j=-2;j<22;j++){
    const x=gx+i*step+((i*37+j*91)%120),z=gz+j*step+((i*53+j*29)%120);
    if(terrainH(x,z)>2)continue;
    const p=project(x,1.5,z);if(!p||p.y>H)continue;
    const tw=0.5+0.5*Math.sin(S.time*2.2+i*1.7+j*2.3);
    ctx.fillStyle=`rgba(255,226,170,${0.10+0.30*tw*clamp(1-p.z/6000,0,1)})`;
    const wdt=clamp(p.s*26,1,26);
    ctx.fillRect(p.x-wdt/2,p.y,wdt,Math.max(1,p.s*1.6));
  }
  ctx.restore();
  // dusk haze band on the horizon line
  const hz=project(CAM.x+BASIS.fwd.x*9000,CAM.y,CAM.z+BASIS.fwd.z*9000);
  if(hz){
    const hg=ctx.createLinearGradient(0,hz.y-H*0.07,0,hz.y+H*0.05);
    hg.addColorStop(0,'rgba(250,196,150,0)');
    hg.addColorStop(0.62,'rgba(250,196,150,0.34)');
    hg.addColorStop(1,'rgba(250,196,150,0)');
    ctx.fillStyle=hg;ctx.fillRect(0,hz.y-H*0.07,W,H*0.12);
  }
}
function terrainColor(h,slope){
  if(h<3)return mix([96,168,164],[238,214,166],clamp((h+7)/10,0,1)); // shallows to sand
  if(h<26)return mix([150,176,104],[104,152,84],clamp(h/26,0,1));
  if(h<120)return mix([104,152,84],[66,118,70],clamp((h-26)/94,0,1));
  if(h<240)return mix([66,118,70],[96,104,86],clamp((h-120)/120,0,1));
  if(h<360)return mix([96,112,80],[150,138,104],clamp((h-240)/120,0,1));
  return mix([150,138,104],[246,234,216],clamp((h-360)/130,0,1)); // pale summit
}
function drawTerrain(){
  const STEP=92,RAD=2550;
  const gx=Math.floor(CAM.x/STEP)*STEP,gz=Math.floor(CAM.z/STEP)*STEP;
  const quads=[];
  for(let i=-RAD;i<RAD;i+=STEP)for(let j=-RAD;j<RAD;j+=STEP){
    const x=gx+i,z=gz+j;
    const dx=x-CAM.x,dz=z-CAM.z,dist=Math.hypot(dx,dz);
    if(dist>RAD+STEP)continue;
    // only in front hemisphere (with margin)
    if(dx*BASIS.fwd.x+dz*BASIS.fwd.z<-STEP*2.2)continue;
    const h00=terrainH(x,z),h10=terrainH(x+STEP,z),h11=terrainH(x+STEP,z+STEP),h01=terrainH(x,z+STEP);
    const hMax=Math.max(h00,h10,h11,h01);
    if(hMax<-7)continue; // deep water: ocean shows through
    const pts=[[x,h00,z],[x+STEP,h10,z],[x+STEP,h11,z+STEP],[x,h01,z+STEP]]
      .map(p=>project(p[0],Math.max(p[1],-2.5),p[2]));
    if(pts.some(p=>!p))continue;
    const hAvg=(h00+h10+h11+h01)/4;
    const slope=Math.abs(h10-h01)/STEP;
    let col=terrainColor(hAvg,slope);
    // warm west-facing light
    const light=clamp(0.90+((h01-h10)/STEP)*0.55+((h00-h11)/STEP)*0.22,0.74,1.13);
    col=[col[0]*light,col[1]*light,col[2]*(0.92+light*0.08)];
    quads.push({pts,dist,col});
  }
  quads.sort((a,b)=>b.dist-a.dist);
  for(const q of quads)poly(q.pts,fogged(q.col,q.dist));
}

