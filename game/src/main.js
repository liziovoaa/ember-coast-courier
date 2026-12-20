/* ---------- render + main loop ---------- */
function render(){
  computeBasis();
  drawSky();
  drawOcean();
  drawTerrain();
  drawRunway();
  drawObjects();
  drawPlane();
  drawHUD();
}
let lastT=performance.now();
function frame(now){
  const dt=clamp((now-lastT)/1000,0,0.05);lastT=now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
/* Screenshot scenes: ?shot=1|2|3|4 pins a composed moment of real gameplay
   (same renderer, same world) so the entry screenshots are honest captures. */
const shotParam=new URLSearchParams(location.search).get('shot');
if(shotParam){
  const n=parseInt(shotParam,10);
  S.shot=n;S.mode='flying';
  document.getElementById('menuCard').classList.add('hidden');
  if(n===1){ // dawn departure: home island, harbour town, ring 1 ahead
    P.x=-455;P.z=60;P.y=345;P.heading=Math.atan2(RINGS[0].x-P.x,RINGS[0].z-P.z);
    P.roll=-0.16;P.pitch=0.05;P.speed=126;S.elapsed=14;S.score=0;
  }else if(n===2){ // threading ring 3 over the tall peak
    RINGS[0].done=RINGS[1].done=true;S.ringsDone=2;S.score=1310;S.elapsed=96;
    P.x=60;P.z=2820;P.y=505;P.heading=Math.atan2(RINGS[2].x-P.x,RINGS[2].z-P.z);
    P.roll=0.30;P.pitch=0.08;P.speed=138;
  }else if(n===3){ // golden-hour run at ring 6, balloons + lighthouse side
    for(let i=0;i<5;i++)RINGS[i].done=true;S.ringsDone=5;S.score=3420;S.elapsed=188;
    P.x=2280;P.z=-1980;P.y=395;P.heading=Math.atan2(RINGS[5].x-P.x,RINGS[5].z-P.z);
    P.roll=-0.34;P.pitch=-0.03;P.speed=144;
  }else{ // final approach to the strip, all rings done
    RINGS.forEach(r=>r.done=true);S.ringsDone=8;S.score=5980;S.elapsed=262;
    const s=Math.sin(RUNWAY.heading),c=Math.cos(RUNWAY.heading);
    P.x=RUNWAY.x-s*1250+430;P.z=RUNWAY.z-c*1250-60;P.y=235;
    P.heading=RUNWAY.heading-0.10;P.roll=0.08;P.pitch=-0.05;P.speed=106;P.throttle=0.56;
  }
  CAM.heading=P.heading;CAM.pitch=P.pitch*0.72-0.075;CAM.roll=P.roll*0.42;
  updateCamera(0.016,false);
  say(['','Dawn mail run — eight rings to thread','Over the tall peak, balloon country',
       'Golden hour over the southern isles',
       'All rings threaded — bring her home to the strip'][n]);
  S.msgT=999;
  // hold the composed moment: gentle forward drift only
  const hold={x:P.x,y:P.y,z:P.z,heading:P.heading,roll:P.roll,pitch:P.pitch};
  setInterval(()=>{Object.assign(P,hold);P.x+=Math.sin(hold.heading)*2.2;
    P.z+=Math.cos(hold.heading)*2.2;hold.x=P.x;hold.z=P.z;},50);
}
requestAnimationFrame(frame);