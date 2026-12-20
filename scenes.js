'use strict';
// Hand-placed effects on the seven 1672 × 941 paintings. Drawing coordinates
// follow the same cover crop as CSS, including on an ultrawide screen.
const LivingWall=(()=>{
  const W=586,H=W*941/1672, TAU=2*Math.PI, {sin,cos,pow,abs}=Math;
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  let c,host=null,id,level,anchor,frame=0,then,step,t=0,detail,gain;
  const observer=new ResizeObserver(fit);
  function fit(){
    if(!host)return;
    const w=host.clientWidth,h=host.clientHeight;
    if(!(w&&h))return;
    // Bound pixel cost independently of OS display scaling or monitor size.
    const factor=Math.min(devicePixelRatio,Math.sqrt([0,405000,921600,1440000][level]/(w*h)),2048/Math.max(w,h));
    canvas.width=Math.max(1,Math.round(w*factor));
    canvas.height=Math.max(1,Math.round(h*factor));
    const scale=Math.max(w/W,h/H);
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    c.translate((w-W*scale)*anchor,(h-H*scale)*.34);
    c.scale(scale,scale);
    draw();
  }
  function show(target,scene,quality,x){
    if(host===target&&(!host||id===scene&&quality===level&&anchor===x))return;
    cancelAnimationFrame(frame);
    observer.disconnect();
    host=target;
    if(!host){
      canvas.remove();
      canvas.width=canvas.height=0;
      return;
    }
    c=canvas.getContext('2d');
    if(!c){host=null;return;}
    id=scene;level=quality;anchor=x;
    detail=[0,.5,1,1.45][quality];gain=[0,.74,1,1.18][quality];
    step=1000/[0,15,24,30][quality];
    host.append(canvas);fit();observer.observe(host);
    then=performance.now();
    frame=requestAnimationFrame(tick);
  }
  function tick(now){
    const delta=now-then;
    if(delta>=step-.2){
      const elapsed=Math.max(1,Math.floor((delta+.2)/step))*step;
      then+=elapsed;
      // Skip missed frames, and avoid jumps after system sleep.
      t+=Math.min(elapsed,100)/1000;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function draw(){
    c.clearRect(-1,-1,W+2,H+2);
    c.lineCap='round';
    scenes[id]();
  }
  const wrap=(x,n=1)=>x-n*Math.floor(x/n);
  const wave=a=>.5+.5*sin(a);
  const pulse=(a,exp=10)=>pow(wave(a),exp);
  const fade=(x)=>Math.min(1,x*7,(1-x)*7);
  // Stable particle phases keep positions continuous across a resize or preview.
  let seed=13977;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const particles=Array.from({length:240},()=>[random(),random(),random(),random()*TAU]);
  function paint(a){c.globalAlpha=Math.max(0,Math.min(1,a*gain));}
  function line(x,y,u,v,width,color,a){
    paint(a);c.strokeStyle=color;c.lineWidth=width;
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  // Reuse small transparent light sprites. No blur pass over the full wallpaper.
  const lamps=new Map();
  function glow(x,y,r,color,a,h=r){
    if(a<.006)return;
    let lamp=lamps.get(color);
    if(!lamp){
      lamp=document.createElement('canvas');lamp.width=lamp.height=96;
      const ctx=lamp.getContext('2d'),ramp=ctx.createRadialGradient(48,48,0,48,48,48);
      for(const [s,alpha] of [[0,'ff'],[.18,'b9'],[.45,'51'],[.75,'12'],[1,'00']])ramp.addColorStop(s,color+alpha);
      ctx.fillStyle=ramp;ctx.fillRect(0,0,96,96);lamps.set(color,lamp);
    }
    paint(a);c.drawImage(lamp,x-r,y-h,r*2,h*2);
  }
  function glint(x,y,s,color,a,angle=0){
    if(a<.02)return;
    glow(x,y,s*1.55,color,.68*a);
    c.save();c.translate(x,y);c.rotate(angle);
    paint(a);c.fillStyle='#fff8e9';
    c.beginPath();
    for(let i=0;i<8;i++){
      const d=i%2?s*.083:s;
      c.lineTo(d*cos(i*TAU/8),d*sin(i*TAU/8)*.78);
    }
    c.closePath();c.fill();c.restore();
  }
  function haze(y,color,a,drift=1){
    for(let i=0;i<8;i++){
      const phase=particles[i][3],x=wrap(132*i+t*(3+2*sin(phase))*drift,860)-137;
      glow(x,y+14*sin(t*.31+phase),135,color,a*(.55+.45*wave(t*.55+phase)),13+9*wave(phase));
    }
  }
  function sparks(color,count,wind,rise){
    for(let i=0;i<count*detail;i++){
      const [u,v,z,p]=particles[i],r=.3+z*z*1.18;
      const age=wrap(v+t*(.4+z)*rise/355);
      const x=wrap(u*628+wind*t*(.5+z)+13*sin(age*14+p),628)-21;
      const y=345-age*355,a=fade(age)*(.29+.71*wave(p+2.6*t));
      glow(x,y,5*r,color,a*.72);
      line(x,y,x+wind*.07*r,y-rise*.068*r,r*.86,'#fff2cc',a);
    }
  }
  const quill=new Path2D('M-12 2Q-6 -4 -1 -3L-2 -1L1 -3Q7 -3 12 -2Q7 2 3 2L5 .4L1 2.6Q-4 4 -12 2');
  function feathers(gold){
    for(let i=0;i<(gold?15:9)*detail;i++){
      const [u,v,z,p]=particles[30+i];
      const lvl=wrap(v+t*(.031+.044*z));
      const x=wrap(u*658-121*lvl+26*sin(lvl*9+p),658)-36;
      const y=-18+lvl*372+6*cos(lvl*14+p);
      const s=(.18+z*z*.85)*(gold ? .67 : 1),alpha=fade(lvl)*(.45+z*.5);
      c.save();c.translate(x,y);c.rotate(.42+1.2*sin(t*(.84+z)+p));
      c.scale(s,s*(.16+.84*abs(cos(t*1.7+p))));
      paint(alpha);c.fillStyle=gold?'#e8a749':'#180d29';c.fill(quill);
      c.lineWidth=.53;c.strokeStyle=gold?'#ffe7a6':'#b379ed';c.stroke(quill);
      c.beginPath();c.moveTo(-16,3.8);c.quadraticCurveTo(-5,-.4,10,-1.8);c.stroke();
      c.restore();
    }
  }
  function ravens(offset){
    // Small silhouettes bank, glide and beat their wings in loose formation.
    for(let i=0;i<5;i++){
      const phase=wrap((t+offset)/24-i*.041);
      const x=405-460*phase,y=61+26*sin(phase*6)+i*4.5+7*sin(i*3+t*1.1);
      const beat=sin(t*(6.5+.35*i)+i*4)*wave(t*2+i),s=(.56+.27*cos(i*9))*(1+phase*.34);
      c.save();c.translate(x,y);c.scale(s,s);c.rotate(.25*cos(phase*11+i));
      paint(fade(phase)*.81);c.fillStyle='#130e20';
      c.beginPath();c.moveTo(-2,.2);
      c.quadraticCurveTo(-7,-6+beat*4,-14,-2+beat*7);
      c.quadraticCurveTo(-6,-3+beat*5,0,2.1);c.lineTo(3,3);
      c.lineTo(1,1.2);c.quadraticCurveTo(8,-3+beat*5,12,-1+beat*8);
      c.quadraticCurveTo(6,-6+beat*4,0,-.6);c.lineTo(-3,-1);c.lineTo(-4,.3);c.fill();c.restore();
    }
  }
  function rose(){
    const dusk=wave(t*1.06);
    for(const [x,y] of [[365,73],[392,23],[529,25],[556,96]]){
      glow(x,y,60,'#e33dff',.12+.25*dusk);
    }
    for(const [i,[x,y]] of [[462,22],[424,60],[458,104],[505,190],[484,284],[523,92]].entries()){
      glint(x,y,i===5?2.5:6,'#ed82ff',pulse(t*1.75+i*3.9),.2*t);
    }
    ravens(4);haze(173,'#c788ff',.15,-1);
    sparks('#e181ff',42,-7,11);
    feathers(false);
  }
  function falls(x,y,w,h,tint){
    const count=18*detail;
    for(let i=0;i<count;i++){
      const [u,v,z]=particles[i],k=wrap(t*(.58+z)+v),px=x+(u-.5)*w;
      line(px,y+h*k,px+.55,y+h*k+h*.16,.32+z*.35,tint,.38*fade(k));
    }
    glow(x,y+h,1.7*w,tint,.24+.11*sin(t*2),w*.6);
  }
  function blood(){
    glow(495,64,108,'#fe1622',.09+.2*wave(t*1.15));
    glow(495,5,74,'#ff371c',.11+.22*wave(t*1.15),32);
    for(const [i,[x,y]] of [[32,47],[45,72],[54,136],[119,155],[29,154]].entries()){
      glow(x,y,11,'#ff4222',.19+.5*wave(t*2.5+i*13.8),18);
    }
    falls(89,154,8,52,'#ddd3c6');falls(86,215,9,51,'#eed8d1');
    const k=wrap(t/5);
    glint(436-39*k,185+107*k,9,'#ff5045',fade(k)*.86,.38);
    haze(249,'#f87266',.14);ravens(8);sparks('#ff351c',70,15,24);
  }
  function aurora(){
    // Curtains of light fold independently. Blend the streaks at the lower edge.
    const stride=level===1?4:2;
    const band=c.createLinearGradient(0,0,0,1);
    band.addColorStop(0,'#548dff00');band.addColorStop(.67,'#37baff55');
    band.addColorStop(.89,'#3aebffb4');band.addColorStop(1,'#adffff00');
    c.fillStyle=band;
    for(let i=0;i<248;i+=stride){
      const x=242+i;
      const base=73-.28*i+10*sin(i*.053-t*.67)+3*sin(i*.11+t*1.6)+6*cos(i*.031+t);
      const h=68+26*sin(i*.07-t*.41)+9*cos(i*1.71);
      paint(.56*fade(i/248)*(.48+.28*sin(i*.19+t)+.22*sin(i*1.96+t*1.2)));
      c.save();c.transform(1,0,-10,h,x+10,base-h);
      c.fillRect(0,0,stride+.4,1);c.restore();
    }
    glow(351+22*sin(t*.73),53,75,'#23e8f9',.16+.1*sin(t*.67),40);
  }
  function ripples(x,y,w,h,tint){
    for(let i=0;i<42*detail;i++){
      const [u,v,z,p]=particles[i];
      const px=x+(u-.5)*w+5*sin(t+5*p),py=y+v*h;
      const a=pulse(p+t*2.15,3)*.65;
      glow(px,py,4+z*12,tint,a,.65+z*.72);
      line(px-3*z,py,px+3*z,py,.32,'#f3fffb',a);
    }
  }
  function frost(){
    aurora();ripples(468,213,174,54,'#63dcff');
    haze(199,'#91d8ff',.18);
    glow(515,31,30,'#85dfff',.17+.15*wave(t));
    glow(545,103,30,'#67cbff',.18+.25*wave(t*1.3));
  }
  function noel(){
    for(const [i,[x,y]] of [[260,72],[343,31],[399,77],[300,47]].entries()){
      const age=wrap(t*.29+i*.26),r=2+29*(1-(1-age)**3);
      const col=i%2?'#ffcf7c':'#e69cff';
      glow(x,y,30,col,.42*fade(age)*(1-age));
      for(let j=0;j<25*detail;j++){
        const a=j*2.4,d=r*(.48+.56*particles[j][0]);
        const u=d*cos(a),v=d*sin(a)+12*age*age;
        line(x+u*.74,y+v*.74,x+u,y+v,.65,col,fade(age)*(1-age)*1.38);
        glow(x+u,y+v,1.3,col,fade(age));
      }
    }
    for(const [i,[x,y]] of [[437,92],[465,196],[563,40],[571,107],[540,20],[312,99],[371,84],[506,232]].entries())
      glint(x,y,7,'#ffe196',pulse(2*t+i*4.1),.15*t);
    haze(170,'#83afff',.12,-1);
  }
  const petal=new Path2D('M-4 0C-3 -2 1 -3 4 -1L3 .1L4 .8Q1 3 -4 0Z');
  function sakura(){
    haze(154,'#fcd4d7',.16,-1);
    for(const [i,[x,y]] of [[14,174],[51,190],[76,203],[114,226],[36,246]].entries()){
      glow(x,y,11,'#ff5650',.5+.24*sin(2.9*t+i*9),14);
      glow(x,y,3,'#fff3c7',.56+.3*sin(2*t+i));
    }
    glow(117,33,42,'#ff5361',.07+.15*wave(t*.9));
    for(let i=0;i<53*detail;i++){
      const [u,v,z,p]=particles[i];
      const age=wrap(v+t*(.039+.043*z));
      const x=wrap(u*654-235*age+22*sin(12*age+p)+8*cos(24*age+p),654)-31;
      const y=-15+365*age+9*sin(23*age+p);
      const s=.29+1.55*pow(z,3),a=fade(age)*(.45+.51*z);
      c.save();c.translate(x,y);
      c.rotate(p+.55*t+1.15*sin(t*1.35+p));
      c.scale(s,s*cos(t*(1.4+z)+p));
      paint(a);c.fillStyle=i%3===0?'#ffafc4':'#ffd7e4';c.fill(petal);
      line(-3,0,1,0,.47,'#ec6b93',a);
      c.restore();
    }
  }
  function grove(){
    falls(341,220,13,48,'#9affda');falls(394,235,10,32,'#91ffda');
    ripples(416,278,290,50,'#5ef2a6');
    haze(251,'#62fdb6',.13);
    const life=wave(t*1.9);
    glow(208,64,10,'#18ff97',.38+.47*life);
    glow(29,113,21,'#48ffc0',.19+.28*life);
    for(const [x,y] of [[250,207],[409,209],[321,315],[527,296]]){
      glow(x,y,16,'#66ffb9',.15+.37*wave(t*1.61+x));
    }
    // Will-o'-the-wisps curl off the staff and scatter above the water.
    for(let i=0;i<62*detail;i++){
      const [u,v,z,p]=particles[i];
      let x=u*W+15*cos(p+.45*t)+5*sin(t+v*6),y=89+v*230+14*sin(.62*t+p);
      let a=.06+pulse(t*(1.1+z)+p,2)*.91;
      if(i<10){
        const k=wrap(i*.1+.24*t);
        x=25+9*sin(k*8)+7*sin(9*k+t);y=112-53*k;a*=fade(k);
      }
      const r=.48+z*.95;
      glow(x,y,8*r,'#25ff94',a*.8);
      glow(x,y,1.8*r,'#f6ffd2',a);
      if(y>233&&y<281&&x>292)glow(x,565-y,6,'#72ffc3',a*.64,1.6);
    }
  }
  function crown(){
    // Slanted sunlight through the tracery. Soft edges across each shaft.
    for(let i=0;i<6;i++){
      const x=249+i*24+6*sin(.23*t+i),w=[11,3,7,16,5,4][i];
      c.save();c.translate(x,-9);c.transform(1,0,-.73+.019*sin(.36*t+i),1,0,0);
      const sun=c.createLinearGradient(-w,0,w,0);
      sun.addColorStop(0,'#ffbd6500');sun.addColorStop(.5,'#ffda88');sun.addColorStop(1,'#ffb03400');
      c.fillStyle=sun;
      for(let j=0;j<15;j++){
        paint((.13+.14*wave(t*.79+i))*(1-j/15));
        c.fillRect(-w,j*13,w*2,13);
      }
      c.restore();
    }
    glow(296,16,110,'#ffcf7a',.14+.2*wave(t*.79));
    for(let i=0;i<4;i++){
      const angle=-2.98+1.46*wrap(t*.15+i*.25);
      const a=fade(wrap(t*.15+i*.25));
      glint(466+83*cos(angle),92+81*sin(angle),i===1?7:3,'#ffd061',a,.31*t);
    }
    for(const [i,[x,y]] of [[466,12],[386,89],[555,90],[445,120],[487,117],[376,242],[518,205]].entries()){
      glint(x,y,i<3?11:6,'#ffcc69',pulse(t*1.6+i*4.1),.16*t);
    }
    sparks('#ffbd54',65,-6,8);feathers(true);
  }
  function ash(){
    const fire=.65+.18*sin(t*5.5)+.17*sin(t*8.3);
    for(const [i,[x,y]] of [[30,156],[69,167],[95,191],[47,249],[83,254],[150,32],[64,87],[296,286]].entries()){
      const a=fire*(.78+.21*sin(t*5+i*7.2));
      glow(x,y,34,'#ff3e05',a*.75,27);
      glow(x+3*sin(4*t+i),y,10,'#ffad2b',a,13+4*sin(t*7+i));
    }
    const breath=wave(t*1.56);
    glow(151,73,13,'#ff3007',breath*.85);
    glow(151,73,4,'#ffcc56',.48+.5*breath);
    glow(148,108,17,'#ff5b0a',breath*.58);
    for(let i=0;i<28*detail;i++){
      const [u,v,z]=particles[i],k=wrap(v+t*.66);
      const x=145+k*(36+u*40),y=106+48*k+sin(k*11+u*3)*10*k+17*z*k;
      glow(x,y,1+3*u,'#ff6a14',fade(k)*breath);
    }
    const k=wrap(t*.38);
    glint(476-k*59,178+k*56,9,'#ff650e',fade(k),-.8);
    glow(436,218,24,'#ff5205',fire*.6);
    haze(265,'#ff7145',.16);sparks('#ff6115',113,17,29);
  }
  const scenes=[null,blood,rose,frost,sakura,grove,crown,ash,noel];
  return {show};
})();

