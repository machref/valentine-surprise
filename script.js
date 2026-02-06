// script.js - Vanilla JS for Valentine interaction

// Helpers
const $ = (sel) => document.querySelector(sel);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const yesBtn = $('#yesBtn');
const noBtn = $('#noBtn');
const card = $('#card');
const celebrate = $('#celebrate');
const confettiCanvas = $('#confettiCanvas');
const heartsLayer = document.querySelector('.floating-hearts');

// NO button: avoid being clicked by moving when mouse gets close
(() => {
  let moving = false;
  const threshold = 120; // px distance threshold
  // make parent positioned so absolute moves are relative
  const parent = card;
  parent.style.position = 'relative';
  noBtn.style.transition = 'transform 0.18s ease, left 0.2s ease, top 0.2s ease';

  // move to a random position inside the viewport/card bounds
  function moveNoButton(){
    // when moving, use absolute positioning relative to parent
    noBtn.style.position = 'absolute';
    const pw = parent.clientWidth, ph = parent.clientHeight;
    const bw = noBtn.offsetWidth, bh = noBtn.offsetHeight;
    const padding = 10;
    const maxLeft = pw - bw - padding;
    const maxTop = ph - bh - padding;
    const left = Math.random() * maxLeft;
    const top = Math.random() * maxTop;
    noBtn.style.left = `${left}px`;
    noBtn.style.top = `${top}px`;
  }

  // distance between two points
  function dist(ax,ay,bx,by){
    const dx = ax-bx, dy = ay-by; return Math.hypot(dx,dy);
  }

  // Mouse move handler - move NO when cursor is near
  function onMove(e){
    const rect = noBtn.getBoundingClientRect();
    const mx = e.clientX, my = e.clientY;
    const cx = rect.left + rect.width/2, cy = rect.top + rect.height/2;
    const d = dist(mx,my,cx,cy);
    if(d < threshold && !moving){
      moving = true;
      moveNoButton();
      setTimeout(()=>moving=false, 300);
    }
  }

  // For touch devices, we keep NO stationary but allow small bounce
  function isTouch(){ return 'ontouchstart' in window || navigator.maxTouchPoints>0 }

  if(!isTouch()){
    window.addEventListener('mousemove', onMove);
  }
  // Also avoid focusing the button
  noBtn.addEventListener('mouseenter', ()=>{
    if(!isTouch()) moveNoButton();
  });
})();

// YES button: show celebration, run confetti and hearts, optional music
(() => {
  const ctx = confettiCanvas.getContext('2d');
  let W, H, confettiParts = [];

  function resizeCanvas(){
    confettiCanvas.width = W = window.innerWidth;
    confettiCanvas.height = H = window.innerHeight;
  }

  // create particles
  function spawnConfetti(count=120){
    confettiParts = [];
    const colors = ['#ff6b92','#ff2d68','#ffd1dc','#ffb3c6','#ff7aa2'];
    for(let i=0;i<count;i++){
      confettiParts.push({
        x: Math.random()*W,
        y: Math.random()*H - H,
        w: 6 + Math.random()*10,
        h: 8 + Math.random()*12,
        vx: (Math.random()-0.5)*2,
        vy: 2 + Math.random()*4,
        r: Math.random()*360,
        vr: (Math.random()-0.5)*8,
        color: colors[Math.floor(Math.random()*colors.length)]
      });
    }
  }

  function updateConfetti(){
    ctx.clearRect(0,0,W,H);
    for(const p of confettiParts){
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(p.r * Math.PI/180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);
      ctx.restore();
      if(p.y > H + 50){ p.y = -20; p.x = Math.random()*W; }
    }
  }

  let animId = null;
  function runAnimation(){
    updateConfetti();
    animId = requestAnimationFrame(runAnimation);
  }

  // floating hearts background
  function startHearts(count=14){
    for(let i=0;i<count;i++){
      const el = document.createElement('div');
      el.className = 'heart';
      const size = 8 + Math.random()*34;
      el.style.width = `${size}px`; el.style.height = `${size}px`;
      const left = Math.random()*100;
      el.style.left = `${left}%`;
      const delay = Math.random()*2;
      const duration = 4 + Math.random()*6;
      el.style.transition = `transform ${duration}s linear ${delay}s, opacity ${duration}s linear ${delay}s`;
      heartsLayer.appendChild(el);
      // trigger animation via translateY
      requestAnimationFrame(()=>{
        el.style.transform = `translateY(-${120 + Math.random()*80}vh) rotate(${Math.random()*360}deg)`;
        el.style.opacity = '0';
      });
      // cleanup
      setTimeout(()=>el.remove(), (delay+duration)*1000 + 2000);
    }
  }

  // optional simple music using WebAudio (soft arpeggio)
  // Emoji burst: create many emoji elements that float up with random speed
  function emojiBurst(count=36){
    const container = document.createElement('div');
    container.className = 'emoji-burst';
    celebrate.appendChild(container);
    const emojis = ['🎉','💖','🥰','💐','🌹','✨','😍','🎊','😘'];
    for(let i=0;i<count;i++){
      const el = document.createElement('div');
      el.className = 'emoji';
      el.textContent = emojis[Math.floor(Math.random()*emojis.length)];
      const size = 18 + Math.random()*40;
      el.style.fontSize = `${size}px`;
      const left = Math.random()*100;
      el.style.left = `${left}%`;
      const delay = Math.random()*0.4;
      const duration = 3 + Math.random()*4;
      el.style.animation = `emojiPop ${duration}s cubic-bezier(.2,.8,.2,1) ${delay}s forwards`;
      container.appendChild(el);
      // remove each after finished
      setTimeout(()=>el.remove(), (delay+duration)*1000 + 500);
    }
    // cleanup container
    setTimeout(()=>container.remove(), 10000);
  }

  // richer synthesized music using WebAudio
  function playMusic(){
    try{
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const now = ctx.currentTime;
      const master = ctx.createGain(); master.gain.value = 0.06; master.connect(ctx.destination);
      // simple chord progression with bell-like oscillators
      const chordSeq = [ [440, 660, 880], [392, 588, 784], [523.25, 659.25, 783.99] ];
      chordSeq.forEach((chord, idx)=>{
        chord.forEach((freq)=>{
          const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0, now + idx*1.1);
          g.gain.linearRampToValueAtTime(0.08, now + idx*1.1 + 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx*1.1 + 1.05);
          o.connect(g); g.connect(master);
          o.start(now + idx*1.1); o.stop(now + idx*1.1 + 1.2);
        });
      });
      // gentle pad underlay
      const pad = ctx.createOscillator(); pad.type = 'triangle'; pad.frequency.value = 110; const padG = ctx.createGain(); padG.gain.value = 0.02; pad.connect(padG); padG.connect(master);
      pad.start(now); pad.stop(now + 4.8);
    }catch(e){console.warn('Audio playback failed',e)}
  }

  yesBtn.addEventListener('click', ()=>{
    // hide question area
    card.style.transform = 'scale(.98)';
    card.style.opacity = '0';
    setTimeout(()=>card.style.display = 'none', 300);

    // show celebration overlay
    celebrate.classList.remove('hidden');
    celebrate.setAttribute('aria-hidden', 'false');

    // start confetti
    resizeCanvas();
    spawnConfetti(200);
    runAnimation();
    // spawn hearts
    startHearts(28);
    // emoji burst
    emojiBurst(48);
    // animate message pulse
    const msg = celebrate.querySelector('.message');
    if(msg){ msg.classList.add('pulse'); }
    // play music
    playMusic();
  });

  // canvas resize listener
  window.addEventListener('resize', ()=>{
    if(confettiCanvas) resizeCanvas();
  });

  // initialize canvas size
  if(confettiCanvas) resizeCanvas();

  // Stop animation when user leaves page
  window.addEventListener('blur', ()=>{ if(animId) cancelAnimationFrame(animId); });
})();

// end of script
