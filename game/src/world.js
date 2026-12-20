/* ---------- world ---------- */
// Islands: x,z, radius, height, ridge seed
const ISLANDS=[
  {x:0,z:0,r:1500,h:150},          // home island (runway + harbour town)
  {x:-2300,z:1900,r:1150,h:330},   // ring 2
  {x:600,z:3600,r:1250,h:430},     // ring 3 (tall peak)
  {x:2900,z:2700,r:1050,h:280},    // ring 4
  {x:3400,z:-400,r:1200,h:360},    // ring 5
  {x:1700,z:-2600,r:1000,h:250},   // ring 6
  {x:-1500,z:-2300,r:1150,h:390},  // ring 7
  {x:-3200,z:-500,r:950,h:240},    // ring 8
  {x:-900,z:5200,r:900,h:300},
  {x:4600,z:1500,r:850,h:260},
  {x:800,z:-4600,r:900,h:300},
  {x:-4600,z:900,r:800,h:220},
];
const _hCache=new Map();
function terrainH(x,z){
  x=Math.round(x);z=Math.round(z);
  const key=x*200003+z;
  const hit=_hCache.get(key);if(hit!==undefined)return hit;
  let h=-26;
  for(const is of ISLANDS){
    const dx=x-is.x,dz=z-is.z,d2=dx*dx+dz*dz,R=is.r;
    if(d2>R*R*2.6)continue;
    const d=Math.sqrt(d2)/R;
    let base=Math.exp(-d*d*2.1)*is.h;
    // ridged detail, fades at shore
    const ridge=Math.sin(x*0.004+is.x)*Math.cos(z*0.0035+is.z)
              +0.55*Math.sin(x*0.011+z*0.007)+0.3*Math.sin(z*0.017-x*0.005);
    base+=ridge*is.h*0.16*Math.exp(-d*d*1.4);
    h=Math.max(h,base-14);
  }
  // flatten home-island plateau for runway + town
  const rx=x-(-60),rz=z-(-160);
  const flat=Math.exp(-(rx*rx/900000+rz*rz/520000));
  h=lerp(h,16,clamp(flat*1.25,0,1));
  if(_hCache.size>260000)_hCache.clear();
  _hCache.set(key,h);
  return h;
}
const RUNWAY={x:-60,z:-160,len:980,wid:64,heading:0.32}; // heading rad, 0 = +z
const RINGS=[
  {x:-500,z:1250,y:300,r:95},
  {x:-2050,z:2050,y:430,r:90},
  {x:650,z:3450,y:560,r:92},
  {x:2750,z:2500,y:400,r:88},
  {x:3250,z:-250,y:470,r:90},
  {x:1650,z:-2450,y:360,r:86},
  {x:-1400,z:-2150,y:500,r:90},
  {x:-3050,z:-420,y:340,r:88},
];
// scatter: trees, houses, balloons, clouds
const TREES=[],HOUSES=[],BALLOONS=[],CLOUDS=[];
for(const is of ISLANDS){
  const n=is.r/9|0;
  for(let i=0;i<n;i++){
    const a=rnd()*TAU,d=Math.sqrt(rnd())*is.r*0.92;
    const x=is.x+Math.cos(a)*d,z=is.z+Math.sin(a)*d,h=terrainH(x,z);
    if(h>14&&h<is.h*0.62)TREES.push({x,z,h,s:rr(0.75,1.5),tone:rnd()});
  }
}
for(let i=0;i<64;i++){ // harbour town on home island, east shore
  const x=rr(260,880),z=rr(-820,520),h=terrainH(x,z);
  if(h>6&&h<70)HOUSES.push({x,z,h,w:rr(34,58),d:rr(30,48),ht:rr(24,44),rot:rr(-0.4,0.4),tone:rnd()});
}
const BALLOON_COLS=[[232,96,76],[84,150,190],[245,190,80],[150,110,200],[90,180,140]];
for(let i=0;i<7;i++)BALLOONS.push({x:rr(-3600,3600),z:rr(-3200,4200),y:rr(420,760),s:rr(0.8,1.35),
  col:BALLOON_COLS[i%BALLOON_COLS.length],phase:rnd()*TAU});
for(let i=0;i<46;i++)CLOUDS.push({x:rr(-6200,6200),z:rr(-6200,6800),y:rr(650,1150),s:rr(120,340),a:rr(0.35,0.8)});
const LIGHTHOUSE={x:1010,z:-980};
LIGHTHOUSE.h=terrainH(LIGHTHOUSE.x,LIGHTHOUSE.z);

