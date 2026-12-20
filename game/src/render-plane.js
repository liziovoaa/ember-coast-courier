/* ---------- the aeroplane (chase view) ---------- */
function drawPlane(){
  const cx=W/2,cy=H*0.645 - P.pitch*H*0.10;
  const u=Math.min(W,H)/880;               // unit scale
  const shake=S.shake>0?(Math.random()-0.5)*S.shake*9:0;
  ctx.save();
  ctx.translate(cx+shake,cy+shake*0.6);
  ctx.rotate(-P.roll*0.82);
  const bob=Math.sin(S.time*2.3)*2.2*u;
  ctx.translate(0,bob);
  // soft shadow blob far below is skipped; wing first (behind fuselage)
  const wingSpan=560*u,wingY=-4*u;
  const flex=Math.sin(S.time*7)*3*u+P.roll*10*u;
  // main wing
  const wg=ctx.createLinearGradient(-wingSpan/2,0,wingSpan/2,0);
  wg.addColorStop(0,'#d94f38');wg.addColorStop(0.18,'#f0764f');
  wg.addColorStop(0.5,'#ffb37a');wg.addColorStop(0.82,'#f0764f');wg.addColorStop(1,'#d94f38');
  ctx.beginPath();
  ctx.moveTo(-wingSpan/2,wingY+16*u+flex);
  ctx.quadraticCurveTo(-wingSpan*0.30,wingY-26*u,0,wingY-20*u);
  ctx.quadraticCurveTo(wingSpan*0.30,wingY-26*u,wingSpan/2,wingY+16*u-flex);
  ctx.quadraticCurveTo(wingSpan*0.30,wingY+30*u,0,wingY+34*u);
  ctx.quadraticCurveTo(-wingSpan*0.30,wingY+30*u,-wingSpan/2,wingY+16*u+flex);
  ctx.closePath();ctx.fillStyle=wg;ctx.fill();
  ctx.strokeStyle='rgba(120,40,26,0.55)';ctx.lineWidth=2*u;ctx.stroke();
  // wing cream stripes + roundels
  ctx.fillStyle='rgba(255,243,220,0.92)';
  for(const sgn of[-1,1]){
    ctx.fillStyle='rgba(255,243,220,0.92)';
    ctx.save();ctx.translate(sgn*wingSpan*0.335,wingY+2*u);ctx.rotate(sgn*0.045);
    ctx.fillRect(-13*u,-24*u,26*u,52*u);ctx.restore();
    ctx.beginPath();ctx.arc(sgn*wingSpan*0.435,wingY+9*u,17*u,0,TAU);
    ctx.fillStyle='#fdf3e0';ctx.fill();
    ctx.beginPath();ctx.arc(sgn*wingSpan*0.435,wingY+9*u,11*u,0,TAU);
    ctx.fillStyle='#2e6f79';ctx.fill();
    ctx.beginPath();ctx.arc(sgn*wingSpan*0.435,wingY+9*u,5*u,0,TAU);
    ctx.fillStyle='#e4573d';ctx.fill();
  }
  // tailplane
  const tailSpan=230*u,tailY=78*u;
  ctx.beginPath();
  ctx.moveTo(-tailSpan/2,tailY+10*u);ctx.quadraticCurveTo(0,tailY-16*u,tailSpan/2,tailY+10*u);
  ctx.quadraticCurveTo(0,tailY+26*u,-tailSpan/2,tailY+10*u);ctx.closePath();
  ctx.fillStyle='#e85f42';ctx.fill();ctx.strokeStyle='rgba(120,40,26,0.5)';ctx.stroke();
  // fuselage: tapered body seen from behind-above
  const fg=ctx.createLinearGradient(-52*u,0,52*u,0);
  fg.addColorStop(0,'#c9452f');fg.addColorStop(0.32,'#f0764f');
  fg.addColorStop(0.55,'#ffc08a');fg.addColorStop(0.8,'#f0764f');fg.addColorStop(1,'#c9452f');
  ctx.beginPath();
  ctx.moveTo(0,-96*u);                                   // nose (far, up-screen)
  ctx.bezierCurveTo(48*u,-92*u,66*u,-52*u,60*u,-4*u);
  ctx.bezierCurveTo(54*u,40*u,34*u,76*u,14*u,92*u);
  ctx.lineTo(-14*u,92*u);
  ctx.bezierCurveTo(-34*u,76*u,-54*u,40*u,-60*u,-4*u);
  ctx.bezierCurveTo(-66*u,-52*u,-48*u,-92*u,0,-96*u);
  ctx.closePath();ctx.fillStyle=fg;ctx.fill();
  ctx.strokeStyle='rgba(120,40,26,0.45)';ctx.lineWidth=2*u;ctx.stroke();
  // cream spine stripe
  ctx.beginPath();
  ctx.moveTo(0,-94*u);ctx.bezierCurveTo(16*u,-66*u,18*u,-16*u,12*u,54*u);
  ctx.lineTo(-12*u,54*u);ctx.bezierCurveTo(-18*u,-16*u,-16*u,-66*u,0,-94*u);
  ctx.closePath();ctx.fillStyle='rgba(255,243,220,0.85)';ctx.fill();
  // vertical fin
  ctx.beginPath();
  ctx.moveTo(0,34*u);ctx.quadraticCurveTo(6*u,74*u,4*u,106*u);
  ctx.lineTo(-4*u,106*u);ctx.quadraticCurveTo(-6*u,74*u,0,34*u);ctx.closePath();
  ctx.fillStyle='#fdf3e0';ctx.fill();
  ctx.beginPath();ctx.arc(0,82*u,9*u,0,TAU);ctx.fillStyle='#e4573d';ctx.fill();
  // cockpit canopy with the courier cat
  const canY=-28*u;
  const cg=ctx.createLinearGradient(0,canY-44*u,0,canY+34*u);
  cg.addColorStop(0,'rgba(190,228,240,0.96)');cg.addColorStop(0.55,'rgba(96,150,175,0.92)');
  cg.addColorStop(1,'rgba(52,92,118,0.95)');
  ctx.beginPath();ctx.ellipse(0,canY,36*u,40*u,0,0,TAU);ctx.fillStyle=cg;ctx.fill();
  ctx.strokeStyle='rgba(255,243,220,0.9)';ctx.lineWidth=3*u;ctx.stroke();
  // cat pilot: white head, ears, red bead collar, scarf streaming
  ctx.save();ctx.translate(0,canY+8*u);
  ctx.fillStyle='#fffaf2';
  for(const sgn of[-1,1]){ // ears
    ctx.beginPath();ctx.moveTo(sgn*15*u,-12*u);ctx.lineTo(sgn*19*u,-30*u);
    ctx.lineTo(sgn*4*u,-20*u);ctx.closePath();ctx.fill();
    ctx.fillStyle='#f6b8c4';
    ctx.beginPath();ctx.moveTo(sgn*14*u,-16*u);ctx.lineTo(sgn*16.5*u,-26*u);
    ctx.lineTo(sgn*8*u,-19*u);ctx.closePath();ctx.fill();ctx.fillStyle='#fffaf2';
  }
  ctx.beginPath();ctx.arc(0,-4*u,17*u,0,TAU);ctx.fill();
  ctx.strokeStyle='#c81f2e';ctx.lineWidth=3.4*u;
  ctx.beginPath();ctx.arc(0,8*u,13*u,0.25,Math.PI-0.25);ctx.stroke();
  ctx.beginPath();ctx.arc(0,20*u,4.6*u,0,TAU);ctx.fillStyle='#e01f30';ctx.fill();
  ctx.beginPath();ctx.arc(-1.6*u,18.4*u,1.5*u,0,TAU);ctx.fillStyle='rgba(255,255,255,0.85)';ctx.fill();
  ctx.restore();
  // scarf tails in the slipstream
  ctx.strokeStyle='#2e8f86';ctx.lineWidth=6*u;ctx.lineCap='round';
  for(const sgn of[-1,1]){
    ctx.beginPath();ctx.moveTo(sgn*16*u,canY+22*u);
    const wob=Math.sin(S.time*9+sgn*2)*9*u;
    ctx.quadraticCurveTo(sgn*40*u,canY+44*u+wob,sgn*50*u,canY+74*u+wob*1.6);
    ctx.stroke();
  }
  // canopy glint
  ctx.beginPath();ctx.ellipse(-11*u,canY-24*u,9*u,20*u,-0.4,0,TAU);
  ctx.fillStyle='rgba(255,255,255,0.38)';ctx.fill();
  // propeller blur disc at the nose
  const propR=64*u;
  const pg=ctx.createRadialGradient(0,-96*u,4*u,0,-96*u,propR);
  pg.addColorStop(0,'rgba(60,44,40,0.10)');pg.addColorStop(0.82,'rgba(60,44,40,0.16)');
  pg.addColorStop(0.96,'rgba(60,44,40,0.34)');pg.addColorStop(1,'rgba(60,44,40,0)');
  ctx.beginPath();ctx.ellipse(0,-96*u,propR,propR*0.30,0,0,TAU);ctx.fillStyle=pg;ctx.fill();
  ctx.beginPath();ctx.arc(0,-96*u,8*u,0,TAU);ctx.fillStyle='#7c3a2a';ctx.fill();
  // exhaust wisps
  if(S.mode==='flying'){
    ctx.fillStyle='rgba(255,255,255,0.20)';
    for(let i=0;i<4;i++){
      const t=((S.time*1.6+i/4)%1);
      ctx.beginPath();
      ctx.arc((i%2?34:-34)*u+Math.sin(S.time*6+i)*4*u,(30+t*130)*u,(5+t*17)*u,0,TAU);ctx.fill();
    }
  }
  ctx.restore();
}

