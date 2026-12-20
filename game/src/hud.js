/* ---------- HUD & instruments ---------- */
function gauge(cx,cy,r,label,value,unit,min,max,redFrom){
  ctx.save();
  const g=ctx.createRadialGradient(cx,cy-r*0.3,r*0.1,cx,cy,r);
  g.addColorStop(0,'#3d4a63');g.addColorStop(1,'#141d30');
  ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.fillStyle=g;ctx.fill();
  ctx.strokeStyle='rgba(255,214,150,0.85)';ctx.lineWidth=2;ctx.stroke();
  const a0=Math.PI*0.78,a1=Math.PI*2.22;
  for(let i=0;i<=10;i++){
    const a=a0+(a1-a0)*i/10,inner=r*(i%5===0?0.74:0.82);
    ctx.strokeStyle=(redFrom!==undefined&&min+(max-min)*i/10>=redFrom)?'#ff7a5c':'#ffe9c4';
    ctx.lineWidth=i%5===0?2.4:1.2;
    ctx.beginPath();
    ctx.moveTo(cx+Math.cos(a)*inner,cy+Math.sin(a)*inner);
    ctx.lineTo(cx+Math.cos(a)*r*0.92,cy+Math.sin(a)*r*0.92);ctx.stroke();
  }
  const t=clamp((value-min)/(max-min),0,1),na=a0+(a1-a0)*t;
  ctx.strokeStyle='#ffb35c';ctx.lineWidth=3;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(cx-Math.cos(na)*r*0.16,cy-Math.sin(na)*r*0.16);
  ctx.lineTo(cx+Math.cos(na)*r*0.80,cy+Math.sin(na)*r*0.80);ctx.stroke();
  ctx.beginPath();ctx.arc(cx,cy,r*0.10,0,TAU);ctx.fillStyle='#ffd696';ctx.fill();
  ctx.fillStyle='#fff3da';ctx.textAlign='center';
  ctx.font=`700 ${Math.max(13,r*0.34)}px system-ui,sans-serif`;
  ctx.fillText(String(Math.round(value)),cx,cy+r*0.52);
  ctx.font=`600 ${Math.max(8,r*0.17)}px system-ui,sans-serif`;ctx.fillStyle='#ffd9a0';
  ctx.fillText(label,cx,cy-r*0.42);
  ctx.font=`${Math.max(8,r*0.16)}px system-ui,sans-serif`;ctx.fillStyle='rgba(255,233,196,0.75)';
  ctx.fillText(unit,cx,cy+r*0.74);
  ctx.restore();
}
function drawHUD(){
  if(S.mode==='menu')return;
  const knots=P.speed*1.32,feet=Math.max(0,(P.y-Math.max(terrainH(P.x,P.z),0))*3.28);
  const hdg=((P.heading*180/Math.PI)%360+360)%360;
  // instrument panel
  const pw=Math.min(W*0.94,760),ph=118,px=(W-pw)/2,py=H-ph-14;
  ctx.save();
  ctx.beginPath();ctx.roundRect(px,py,pw,ph,20);
  const pg=ctx.createLinearGradient(0,py,0,py+ph);
  pg.addColorStop(0,'rgba(24,34,56,0.88)');pg.addColorStop(1,'rgba(12,18,34,0.92)');
  ctx.fillStyle=pg;ctx.fill();
  ctx.strokeStyle='rgba(255,214,150,0.55)';ctx.lineWidth=1.4;ctx.stroke();
  // rivets
  ctx.fillStyle='rgba(255,214,150,0.7)';
  for(const [rx,ry] of [[px+14,py+14],[px+pw-14,py+14],[px+14,py+ph-14],[px+pw-14,py+ph-14]]){
    ctx.beginPath();ctx.arc(rx,ry,3,0,TAU);ctx.fill();}
  const gy=py+ph/2,gr=44;
  gauge(px+pw*0.14,gy,gr,'SPEED',knots,'knots',0,300,255);
  gauge(px+pw*0.36,gy,gr,'ALTITUDE',feet,'feet AGL',0,3000);
  // artificial horizon
  const hx=px+pw*0.58,hy=gy,hr=44;
  ctx.save();ctx.beginPath();ctx.arc(hx,hy,hr,0,TAU);ctx.clip();
  ctx.translate(hx,hy);ctx.rotate(P.roll*0.9);ctx.translate(0,P.pitch*hr*1.15);
  ctx.fillStyle='#7fb2d9';ctx.fillRect(-hr*1.6,-hr*1.8,hr*3.2,hr*1.8);
  ctx.fillStyle='#a9743f';ctx.fillRect(-hr*1.6,0,hr*3.2,hr*1.8);
  ctx.fillStyle='#fff3da';ctx.fillRect(-hr*1.6,-1.2,hr*3.2,2.4);
  ctx.restore();
  ctx.beginPath();ctx.arc(hx,hy,hr,0,TAU);
  ctx.strokeStyle='rgba(255,214,150,0.85)';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle='#ffb35c';ctx.lineWidth=3.4;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(hx-26,hy);ctx.lineTo(hx-8,hy);ctx.lineTo(hx,hy+6);
  ctx.lineTo(hx+8,hy);ctx.lineTo(hx+26,hy);ctx.stroke();
  ctx.fillStyle='#ffd9a0';ctx.textAlign='center';
  ctx.font='600 8px system-ui,sans-serif';ctx.fillText('ATTITUDE',hx,hy-hr*0.62);
  gauge(px+pw*0.80,gy,gr,'HEADING',hdg,'degrees',0,360);
  // throttle + hull bars at panel right edge (inside on narrow screens)
  const bx=px+pw*0.915,bw=13;
  ctx.fillStyle='rgba(255,255,255,0.14)';
  ctx.beginPath();ctx.roundRect(bx,py+16,bw,ph-44,6);ctx.fill();
  const th=(ph-44)*P.throttle;
  ctx.fillStyle='#ffb35c';
  ctx.beginPath();ctx.roundRect(bx,py+16+(ph-44)-th,bw,th,6);ctx.fill();
  ctx.fillStyle='#ffd9a0';ctx.font='600 8px system-ui,sans-serif';
  ctx.fillText('THR',bx+bw/2,py+ph-14);
  ctx.restore();
  // mission card, top-left
  ctx.save();
  const mw=252,mh=104;
  ctx.beginPath();ctx.roundRect(16,16,mw,mh,16);
  ctx.fillStyle='rgba(18,28,50,0.78)';ctx.fill();
  ctx.strokeStyle='rgba(255,214,150,0.5)';ctx.stroke();
  ctx.fillStyle='#ffd696';ctx.font='700 11px system-ui,sans-serif';ctx.textAlign='left';
  ctx.fillText('EMBER COAST COURIER',32,40);
  ctx.fillStyle='#fff7e8';ctx.font='700 21px system-ui,sans-serif';
  const tp=targetPoint();
  ctx.fillText(tp.ring?`Ring ${S.ringsDone+1} of ${RINGS.length}`:'Land on the strip',32,68);
  const dist=Math.round(Math.hypot(P.x-tp.x,P.z-tp.z)/10)*10;
  ctx.font='500 13px system-ui,sans-serif';ctx.fillStyle='rgba(255,240,214,0.9)';
  const mins=Math.floor(S.elapsed/60),secs=Math.floor(S.elapsed%60);
  ctx.fillText(`${dist} m · ${mins}:${String(secs).padStart(2,'0')} · score ${S.score}`,32,92);
  // ring pips
  for(let i=0;i<RINGS.length;i++){
    ctx.beginPath();ctx.arc(178+i*11,34,4,0,TAU);
    ctx.fillStyle=RINGS[i].done?'#8fe3ae':'rgba(255,214,150,0.35)';ctx.fill();
  }
  ctx.restore();
  // compass strip, top-centre
  ctx.save();
  const cw=Math.min(W*0.4,420),cx0=(W-cw)/2;
  ctx.beginPath();ctx.roundRect(cx0,16,cw,34,12);
  ctx.fillStyle='rgba(18,28,50,0.72)';ctx.fill();
  ctx.strokeStyle='rgba(255,214,150,0.45)';ctx.stroke();
  ctx.textAlign='center';ctx.font='700 13px system-ui,sans-serif';
  const dirs=[[0,'N'],[45,'NE'],[90,'E'],[135,'SE'],[180,'S'],[225,'SW'],[270,'W'],[315,'NW']];
  for(const [deg,label] of dirs){
    let rel=((deg-hdg+540)%360)-180;
    if(Math.abs(rel)>62)continue;
    const x=W/2+rel/62*(cw/2-16);
    ctx.fillStyle=label.length===1?'#ffd696':'rgba(255,240,214,0.85)';
    ctx.fillText(label,x,38);
  }
  ctx.fillStyle='#ffb35c';
  ctx.beginPath();ctx.moveTo(W/2-6,16);ctx.lineTo(W/2+6,16);ctx.lineTo(W/2,25);ctx.closePath();ctx.fill();
  ctx.restore();
  // guidance arrow toward target, screen-space
  const tpProj=project(tp.x,tp.y,tp.z);
  const bearing=Math.atan2(tp.x-P.x,tp.z-P.z);
  let rel=((bearing-P.heading)%TAU+TAU)%TAU;if(rel>Math.PI)rel-=TAU;
  const onScreen=tpProj&&tpProj.x>60&&tpProj.x<W-60&&tpProj.y>70&&tpProj.y<H-170;
  ctx.save();
  if(onScreen){
    // diamond marker on the target itself
    const pulse=1+Math.sin(S.time*4)*0.14,r=17*pulse;
    ctx.strokeStyle='rgba(255,214,120,0.95)';ctx.lineWidth=2.6;
    ctx.beginPath();
    ctx.moveTo(tpProj.x,tpProj.y-r);ctx.lineTo(tpProj.x+r,tpProj.y);
    ctx.lineTo(tpProj.x,tpProj.y+r);ctx.lineTo(tpProj.x-r,tpProj.y);
    ctx.closePath();ctx.stroke();
  }else{
    const ax=W/2+Math.sin(rel)*Math.min(W,H)*0.34;
    const ay=H*0.40-Math.cos(rel)*Math.min(W,H)*0.10;
    ctx.translate(ax,ay);ctx.rotate(rel);
    ctx.fillStyle='rgba(255,190,92,0.95)';
    ctx.beginPath();ctx.moveTo(0,-26);ctx.lineTo(15,14);ctx.lineTo(0,5);ctx.lineTo(-15,14);
    ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(120,60,20,0.6)';ctx.lineWidth=1.6;ctx.stroke();
  }
  ctx.restore();
  // centre message
  if(S.msgT>0&&S.mode==='flying'){
    ctx.save();ctx.globalAlpha=clamp(S.msgT,0,1);
    ctx.font='italic 600 24px Georgia,serif';ctx.textAlign='center';
    ctx.shadowColor='rgba(0,0,0,0.55)';ctx.shadowBlur=10;
    ctx.fillStyle='#fff3da';ctx.fillText(S.msg,W/2,H*0.20);
    ctx.restore();
  }
  if(S.paused&&S.mode==='flying'){
    ctx.save();ctx.fillStyle='rgba(10,16,32,0.45)';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#fff3da';ctx.font='italic 600 40px Georgia,serif';ctx.textAlign='center';
    ctx.fillText('Paused — press P to fly on',W/2,H/2);ctx.restore();
  }
  // vignette + ring flash
  const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.max(W,H)*0.78);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(16,14,40,0.34)');
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(S.flash>0){ctx.fillStyle=`rgba(255,220,140,${S.flash*0.28})`;ctx.fillRect(0,0,W,H);}
}

