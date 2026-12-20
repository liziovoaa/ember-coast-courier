/* ---------- physics ---------- */
function targetPoint(){
  const r=RINGS.find(r=>!r.done);
  if(r)return{x:r.x,y:r.y,z:r.z,ring:r};
  return{x:RUNWAY.x,y:terrainH(RUNWAY.x,RUNWAY.z)+30,z:RUNWAY.z,ring:null};
}
function onRunway(x,z){
  const dx=x-RUNWAY.x,dz=z-RUNWAY.z,s=Math.sin(RUNWAY.heading),c=Math.cos(RUNWAY.heading);
  const along=dx*s+dz*c,across=dx*c-dz*s;
  return Math.abs(along)<RUNWAY.len/2&&Math.abs(across)<RUNWAY.wid/2+14;
}
function update(dt){
  S.time+=dt;
  if(S.msgT>0)S.msgT-=dt;
  if(S.flash>0)S.flash-=dt*1.6;
  if(S.shake>0)S.shake=Math.max(0,S.shake-dt*2.2);
  if(S.mode==='menu'){ // slow cinematic orbit for the menu backdrop
    const a=S.time*0.05;
    P.x=Math.sin(a)*2450;P.z=Math.cos(a)*2450-400;P.y=580+Math.sin(S.time*0.3)*36;
    P.heading=a+Math.PI/2+0.35;P.pitch=0.02;P.roll=-0.28;P.speed=118;
    updateCamera(dt,true);return;
  }
  if(S.mode!=='flying'||S.paused){updateCamera(dt,false);return;}
  S.elapsed+=dt;
  // controls
  let rollIn=0,pitchIn=0;
  if(keys.ArrowLeft||keys.KeyA)rollIn-=1;
  if(keys.ArrowRight||keys.KeyD)rollIn+=1;
  if(keys.ArrowUp)pitchIn+=1;
  if(keys.ArrowDown)pitchIn-=1;
  if(mouseSteer&&mouseSteer.dx!==undefined){
    rollIn+=clamp(mouseSteer.dx,-1,1);pitchIn+=clamp(-mouseSteer.dy,-1,1);}
  if(keys.KeyW)P.throttle=clamp(P.throttle+dt*0.55,0,1);
  if(keys.KeyS)P.throttle=clamp(P.throttle-dt*0.55,0,1);
  const boost=(keys.ShiftLeft||keys.ShiftRight)?1.45:1;
  const brake=keys.Space?0.55:1;
  // attitude
  const targetRoll=clamp(rollIn,-1,1)*0.95;
  P.roll=lerp(P.roll,targetRoll,1-Math.exp(-dt*4.2));
  P.pitch=clamp(P.pitch+pitchIn*dt*0.85,-0.62,0.58);
  if(!pitchIn)P.pitch=lerp(P.pitch,0,1-Math.exp(-dt*0.9));
  P.heading+=Math.sin(P.roll)*dt*0.92*clamp(P.speed/120,0.55,1.25);
  // speed: throttle vs drag vs gravity along pitch
  const thrust=P.throttle*96*boost;
  const drag=P.speed*0.62+ (keys.Space?46:0);
  P.speed+= (thrust-drag - Math.sin(P.pitch)*88)*dt;
  P.speed=clamp(P.speed,26,215);
  if(keys.Space)P.speed=Math.max(38,P.speed-dt*60);
  const stall=P.speed<58;
  if(stall){P.pitch=lerp(P.pitch,-0.34,dt*1.6);
    if(Math.floor(S.time*2)!==Math.floor((S.time-dt)*2))say('Stall — nose down, add throttle');}
  const vx=Math.sin(P.heading)*Math.cos(P.pitch)*P.speed;
  const vz=Math.cos(P.heading)*Math.cos(P.pitch)*P.speed;
  P.vy=Math.sin(P.pitch)*P.speed-(stall?26:0);
  const prevY=P.y,prevX=P.x,prevZ=P.z;
  P.x+=vx*dt;P.z+=vz*dt;P.y+=P.vy*dt;
  P.y=Math.min(P.y,1500);
  // world bounds: gentle turn-back warning
  const dc=Math.hypot(P.x,P.z);
  if(dc>6800){say('Edge of the chart — turning back is wise');
    P.heading=angLerp(P.heading,Math.atan2(-P.x,-P.z),dt*0.5);}
  // rings
  const tp=targetPoint();
  if(tp.ring){
    const d=Math.hypot(P.x-tp.x,P.y-tp.y,P.z-tp.z);
    if(d<tp.ring.r*0.92){
      tp.ring.done=true;S.ringsDone++;
      const bonus=Math.max(60,220-Math.floor(S.elapsed));
      S.score+=500+bonus;S.flash=0.55;
      beep(784,0.28,'sine',0.15);setTimeout(()=>beep(1175,0.4,'sine',0.13),110);
      say(S.ringsDone<RINGS.length?`Ring ${S.ringsDone} of ${RINGS.length} — lovely flying`
        :'All rings threaded — bring her home to the strip');
    }
  }
  // ground / water contact
  const ground=Math.max(terrainH(P.x,P.z),0);
  if(P.y<ground+7){
    const gentle=P.vy>-17&&Math.abs(P.roll)<0.35&&P.speed<128;
    if(onRunway(P.x,P.z)&&gentle&&prevY>=ground){
      if(S.ringsDone===RINGS.length){
        S.score+=1000+Math.round(S.hull)*6+Math.max(0,600-Math.floor(S.elapsed)*3);
        endGame(true,'Delivered','Every letter home before the harbour lights came on.');
      }else{
        S.score+=250;
        endGame(true,'Back on the strip',
          `Safe landing, with ${RINGS.length-S.ringsDone} ring${RINGS.length-S.ringsDone>1?'s':''} still glowing out there.`);
      }
      return;
    }
    if(gentle&&ground>2){ // rough-field bump: damage + bounce back into the air
      S.hull-=16;S.shake=1;P.y=ground+9;P.pitch=0.24;P.speed=Math.max(P.speed,86);
      beep(90,0.35,'triangle',0.22,45);say('Hard knock — hull '+Math.max(0,Math.round(S.hull))+'%');
      if(S.hull<=0){endGame(false,'Down in the heather','The mail is fine. The aeroplane has opinions.');return;}
    }else{
      S.shake=1.4;beep(70,0.7,'triangle',0.26,32);
      endGame(false,ground<=2?'A swim, then':'Into the hillside',
        'The courier cat is unhurt and already demanding a boat.');
      return;
    }
  }
  // engine sound
  if(AC&&engGain&&!muted){
    engOsc.frequency.value=52+P.throttle*58+P.speed*0.12;
    engGain.gain.value=0.028+P.throttle*0.05;
  }
  updateCamera(dt,false);
}
function updateCamera(dt,cinematic){
  const k=1-Math.exp(-dt*(cinematic?2.2:3.4));
  CAM.heading=angLerp(CAM.heading,P.heading,k);
  CAM.pitch=lerp(CAM.pitch,P.pitch*0.72-0.075,k);
  CAM.roll=lerp(CAM.roll,P.roll*0.42,k);
  const back=cinematic?150:118,up=cinematic?44:34;
  const fx=Math.sin(CAM.heading),fz=Math.cos(CAM.heading);
  CAM.x=P.x-fx*back;CAM.z=P.z-fz*back;CAM.y=P.y+up-Math.sin(CAM.pitch)*back*0.55;
  const cg=Math.max(terrainH(CAM.x,CAM.z),0)+16;
  if(CAM.y<cg)CAM.y=cg;
}

