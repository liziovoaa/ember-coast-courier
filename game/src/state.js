/* ---------- game state ---------- */
const S={mode:'menu',time:0,elapsed:0,score:0,ringsDone:0,hull:100,msg:'',msgT:0,
  shake:0,flash:0,shot:0,paused:false};
const P={x:0,y:0,z:0,heading:0,pitch:0,roll:0,speed:0,throttle:0.62,vy:0};
const CAM={x:0,y:0,z:0,heading:0,pitch:0,roll:0};
function resetPlane(){
  // airborne start south of home island, aimed at ring 1
  P.x=-210;P.z=-950;P.y=340;P.heading=Math.atan2(RINGS[0].x-P.x,RINGS[0].z-P.z);
  P.pitch=0;P.roll=0;P.speed=118;P.throttle=0.66;P.vy=0;
  CAM.heading=P.heading;CAM.pitch=0;CAM.roll=0;
  S.elapsed=0;S.score=0;S.ringsDone=0;S.hull=100;S.shake=0;S.flash=0;
  RINGS.forEach(r=>r.done=false);
}
resetPlane();
const keys={};let mouseSteer=null;
addEventListener('keydown',e=>{keys[e.code]=true;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
  if(e.code==='Enter'&&S.mode!=='flying')startGame();
  if(e.code==='KeyP'&&S.mode==='flying')S.paused=!S.paused;
  if(e.code==='KeyM')toggleMute();});
addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('pointerdown',e=>{mouseSteer={x:e.clientX,y:e.clientY};});
addEventListener('pointermove',e=>{if(mouseSteer){mouseSteer.dx=(e.clientX-mouseSteer.x)/160;
  mouseSteer.dy=(e.clientY-mouseSteer.y)/160;}});
addEventListener('pointerup',()=>mouseSteer=null);

/* ---------- audio (synthesised, no assets) ---------- */
let AC=null,engOsc=null,engGain=null,muted=false;
function initAudio(){if(AC)return;try{
  AC=new (window.AudioContext||window.webkitAudioContext)();
  engOsc=AC.createOscillator();engOsc.type='sawtooth';engOsc.frequency.value=64;
  const filt=AC.createBiquadFilter();filt.type='lowpass';filt.frequency.value=420;
  engGain=AC.createGain();engGain.gain.value=0;
  engOsc.connect(filt).connect(engGain).connect(AC.destination);engOsc.start();
}catch(e){}}
function beep(freq,dur,type,vol,slideTo){if(!AC||muted)return;
  const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=freq;
  if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,AC.currentTime+dur);
  g.gain.setValueAtTime(vol||0.12,AC.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+dur);
  o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+dur);}
function toggleMute(){muted=!muted;if(engGain)engGain.gain.value=0;}
function say(m){S.msg=m;S.msgT=3.2;}

function startGame(){
  initAudio();if(AC&&AC.state==='suspended')AC.resume();
  resetPlane();S.mode='flying';S.paused=false;
  document.getElementById('menuCard').classList.add('hidden');
  document.getElementById('endCard').classList.add('hidden');
  say('Thread the golden rings — follow the arrow');
}
document.getElementById('startBtn').onclick=startGame;
document.getElementById('againBtn').onclick=startGame;
function endGame(win,title,sub){
  S.mode='ended';
  const mins=Math.floor(S.elapsed/60),secs=Math.floor(S.elapsed%60);
  document.getElementById('endKicker').textContent=win?'Route complete':'Route interrupted';
  document.getElementById('endTitle').textContent=title;
  document.getElementById('endSub').textContent=sub;
  document.getElementById('endStats').innerHTML=
    `Score <b>${S.score}</b> &nbsp;·&nbsp; Rings <b>${S.ringsDone} / ${RINGS.length}</b>`+
    ` &nbsp;·&nbsp; Time <b>${mins}:${String(secs).padStart(2,'0')}</b> &nbsp;·&nbsp; Hull <b>${Math.max(0,Math.round(S.hull))}%</b>`;
  document.getElementById('endCard').classList.remove('hidden');
  if(engGain)engGain.gain.value=0;
  if(win){beep(660,0.35,'sine',0.14);setTimeout(()=>beep(880,0.5,'sine',0.14),160);}
}

