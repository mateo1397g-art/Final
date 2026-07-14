(function(){
  const wrap = document.querySelector('.wrap');
  const hud = document.querySelector('.hud');
  const title = document.querySelector('h1');
  const stage = document.getElementById('stage');
  const bubbleLayer = document.getElementById('bubbleLayer');
  const truck = document.getElementById('truck');
  const smog = document.getElementById('smog');
  const buildingsWrap = document.getElementById('buildings');
  const bins = Array.from(document.querySelectorAll('.bin'));
  const scoreVal = document.getElementById('scoreVal');
  const livesVal = document.getElementById('livesVal');
  const timeVal = document.getElementById('timeVal');
  const timeBar = document.getElementById('timeBar');
  const startScreen = document.getElementById('startScreen');
  const endScreen = document.getElementById('endScreen');
  const endTitle = document.getElementById('endTitle');
  const endMsg = document.getElementById('endMsg');
  const endScore = document.getElementById('endScore');
  const startBtn = document.getElementById('startBtn');
  const restartBtn = document.getElementById('restartBtn');

  const TYPES = {
    vidrio:   ['🍾','🫙','🍷'],
    carton:   ['📦','🧃'],
    plastico: ['🧴','🥤','🛍️'],
    organico: ['🍌','🍎','🥕','🍂']
  };
  const TYPE_KEYS = Object.keys(TYPES);

  let score, lives, timeLeft, running, elapsed;
  let truckX, truckDir, truckSpeed;
  let spawnTimeoutId, tickIntervalId, rafId, lastTs;
  let bubbles;
  let windows = [];
  let audioCtx = null;

  function buildCity(){
    buildingsWrap.innerHTML = '';
    windows = [];
    const n = 9;
    for(let i=0;i<n;i++){
      const h = 45 + Math.random()*55;
      const b = document.createElement('div');
      b.className = 'building';
      b.style.height = h + '%';
      const cols = 2 + Math.floor(Math.random()*2);
      b.style.setProperty('--cols', cols);
      const rows = 3 + Math.floor(Math.random()*3);
      for(let w=0; w<cols*rows; w++){
        const win = document.createElement('div');
        win.className = 'window';
        b.appendChild(win);
        windows.push(win);
      }
      buildingsWrap.appendChild(b);
    }
    windows = windows.sort(()=>Math.random()-0.5);
  }

  function beep(freq, dur, type){
    try{
      if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    }catch(e){}
  }

  function resetState(){
    score = 0; lives = 3; timeLeft = 60; running = true; elapsed = 0;
    truckX = 5; truckDir = 1; truckSpeed = 10;
    bubbles = [];
    bubbleLayer.innerHTML = '';
    scoreVal.textContent = '0';
    livesVal.textContent = '❤❤❤';
    timeVal.textContent = '60';
    timeBar.style.width = '100%';
    smog.style.opacity = '0.45';
    windows.forEach(w=>w.classList.remove('lit'));
    bins.forEach(b=>b.classList.remove('hover-ok','hover-bad','shake','flash'));
    truck.style.left = truckX + '%';
    truck.style.transform = 'scaleX(1)';
  }

  function updateCityMood(){
    const smogOpacity = Math.max(0, 0.45 - score*0.012);
    smog.style.opacity = smogOpacity.toFixed(2);
    const litCount = Math.min(windows.length, Math.floor(score*1.2));
    windows.forEach((w,i)=>{
      if(i < litCount) w.classList.add('lit');
      else w.classList.remove('lit');
    });
  }

  function spawnExhaust(){
    const rect = truck.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const puff = document.createElement('div');
    puff.className = 'exhaust';
    const offsetX = truckDir > 0 ? rect.left - stageRect.left - 6 : rect.right - stageRect.left - 4;
    puff.style.left = offsetX + 'px';
    puff.style.top = (rect.top - stageRect.top + rect.height*0.5) + 'px';
    bubbleLayer.appendChild(puff);
    setTimeout(()=>puff.remove(), 900);
  }

  function spawnBubble(){
    if(!running) return;
    const type = TYPE_KEYS[Math.floor(Math.random()*TYPE_KEYS.length)];
    const emojiSet = TYPES[type];
    const emoji = emojiSet[Math.floor(Math.random()*emojiSet.length)];

    const el = document.createElement('div');
    el.className = 'bubble';
    el.textContent = emoji;
    el.dataset.type = type;

    const stageRect = stage.getBoundingClientRect();
    const truckRect = truck.getBoundingClientRect();
    const bubbleSizePx = stageRect.width * 0.10;
    let leftPx = (truckRect.left - stageRect.left) + truckRect.width*0.30 - bubbleSizePx/2;
    leftPx = Math.max(4, Math.min(leftPx, stageRect.width - bubbleSizePx - 4));
    const topPx = (truckRect.top - stageRect.top) + truckRect.height*0.65;

    el.style.left = leftPx + 'px';
    el.style.top = topPx + 'px';

    bubbleLayer.appendChild(el);

    const speed = (42 + elapsed*1.0);
    const bubble = {el, type, x:leftPx, y:topPx, speed, dragging:false, removed:false};
    bubbles.push(bubble);
    attachDrag(bubble);

    const interval = Math.max(850, 2100 - elapsed*12);
    spawnTimeoutId = setTimeout(spawnBubble, interval);
  }

  function attachDrag(bubble){
    const el = bubble.el;
    let offsetX=0, offsetY=0, stageRect=null;

    el.addEventListener('pointerdown', (e)=>{
      if(!running || bubble.removed) return;
      el.setPointerCapture(e.pointerId);
      bubble.dragging = true;
      el.classList.add('dragging');
      stageRect = stage.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      offsetX = e.clientX - elRect.left;
      offsetY = e.clientY - elRect.top;
      e.preventDefault();
    });

    el.addEventListener('pointermove', (e)=>{
      if(!bubble.dragging) return;
      const x = e.clientX - stageRect.left - offsetX;
      const y = e.clientY - stageRect.top - offsetY;
      bubble.x = x; bubble.y = y;
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      checkBinHover(bubble);
    });

    function endDrag(){
      if(!bubble.dragging) return;
      bubble.dragging = false;
      el.classList.remove('dragging');
      bins.forEach(b=>b.classList.remove('hover-ok','hover-bad'));
      resolveDrop(bubble);
    }
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
  }

  function checkBinHover(bubble){
    const bin = binUnderBubble(bubble);
    bins.forEach(b=>b.classList.remove('hover-ok','hover-bad'));
    if(bin){
      if(bin.dataset.type === bubble.type) bin.classList.add('hover-ok');
      else bin.classList.add('hover-bad');
    }
  }

  function binUnderBubble(bubble){
    const elRect = bubble.el.getBoundingClientRect();
    const cx = elRect.left + elRect.width/2;
    const cy = elRect.top + elRect.height/2;
    for(const bin of bins){
      const r = bin.getBoundingClientRect();
      if(cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom){
        return bin;
      }
    }
    return null;
  }

  function resolveDrop(bubble){
    const bin = binUnderBubble(bubble);
    if(!bin) return;
    if(bin.dataset.type === bubble.type){
      correctSort(bubble, bin);
    } else {
      wrongSort(bubble, bin);
    }
  }

  function floatText(x,y,text,color){
    const f = document.createElement('div');
    f.className = 'floater';
    f.textContent = text;
    f.style.left = x+'px';
    f.style.top = y+'px';
    f.style.color = color;
    bubbleLayer.appendChild(f);
    setTimeout(()=>f.remove(), 800);
  }

  function correctSort(bubble, bin){
    score += 1;
    scoreVal.textContent = score;
    bin.classList.add('flash');
    setTimeout(()=>bin.classList.remove('flash'),350);
    floatText(bubble.x, bubble.y-10, '+1', '#68d391');
    beep(880, 0.15, 'triangle');
    bubble.el.classList.add('pop');
    removeBubble(bubble);
    updateCityMood();
  }

  function wrongSort(bubble, bin){
    loseLife();
    bin.classList.add('shake');
    setTimeout(()=>bin.classList.remove('shake'),350);
    floatText(bubble.x, bubble.y-10, '¡Ups!', '#E8543E');
    beep(160, 0.25, 'sawtooth');
    bubble.el.classList.add('fall-fade');
    removeBubble(bubble);
  }

  function missBubble(bubble){
    loseLife();
    beep(120, 0.3, 'square');
    bubble.el.classList.add('fall-fade');
    removeBubble(bubble);
  }

  function removeBubble(bubble){
    bubble.removed = true;
    setTimeout(()=>bubble.el.remove(), 320);
    bubbles = bubbles.filter(b=>b!==bubble);
  }

  function loseLife(){
    lives -= 1;
    livesVal.textContent = '❤'.repeat(Math.max(lives,0)) + '♡'.repeat(Math.max(3-lives,0));
    if(lives <= 0){
      endGame(false);
    }
  }

  function gameLoop(ts){
    if(!running) return;
    if(!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs)/1000, 0.05);
    lastTs = ts;
    elapsed += dt;

    truckSpeed = 10 + elapsed*0.15;
    truckX += truckDir * truckSpeed * dt;
    if(truckX > 82){ truckX = 82; truckDir = -1; truck.style.transform='scaleX(-1)'; }
    if(truckX < 3){ truckX = 3; truckDir = 1; truck.style.transform='scaleX(1)'; }
    truck.style.left = truckX + '%';
    if(Math.random() < dt*3) spawnExhaust();

    const stageRect = stage.getBoundingClientRect();
    const binsTop = bins[0].getBoundingClientRect().top;
    const floorY = binsTop - stageRect.top;

    bubbles.forEach(bubble=>{
      if(bubble.dragging || bubble.removed) return;
      bubble.y += bubble.speed * dt;
      bubble.el.style.top = bubble.y + 'px';
      if(bubble.y + bubble.el.offsetHeight*0.6 >= floorY){
        missBubble(bubble);
      }
    });

    rafId = requestAnimationFrame(gameLoop);
  }

  function startTimer(){
    tickIntervalId = setInterval(()=>{
      timeLeft -= 1;
      timeVal.textContent = Math.max(timeLeft,0);
      timeBar.style.width = Math.max(0,(timeLeft/60)*100) + '%';
      if(timeLeft <= 0){
        endGame(true);
      }
    }, 1000);
  }

  function endGame(timeUp){
    if(!running) return;
    running = false;
    clearTimeout(spawnTimeoutId);
    clearInterval(tickIntervalId);
    cancelAnimationFrame(rafId);
    lastTs = null;

    endTitle.textContent = timeUp ? '⏱ ¡Tiempo!' : '💥 ¡Se llenó de basura!';
    endMsg.textContent = timeUp
      ? 'Así de limpia dejaste la ciudad:'
      : 'Se te cayó demasiada basura. Puntaje final:';
    endScore.textContent = score + ' puntos';
    endScreen.classList.remove('hidden');
  }

  function startGame(){
    resetState();
    startScreen.classList.add('hidden');
    endScreen.classList.add('hidden');
    startTimer();
    spawnTimeoutId = setTimeout(spawnBubble, 700);
    lastTs = null;
    rafId = requestAnimationFrame(gameLoop);
  }

  function fitStage(){
    const titleH = title.offsetHeight;
    const hudH = hud.offsetHeight;
    const gaps = 24; // gaps between title/hud/stage
    const outerPadding = 40; // body padding

    const availW = window.innerWidth - outerPadding;
    const availH = window.innerHeight - outerPadding - titleH - hudH - gaps;

    let w = availW;
    let h = w * 9/16;
    if(h > availH){
      h = availH;
      w = h * 16/9;
    }
    w = Math.max(w, 480);
    h = Math.max(h, 270);

    stage.style.width = w + 'px';
    stage.style.height = h + 'px';
    wrap.style.width = w + 'px';
  }

  window.addEventListener('resize', fitStage);

  buildCity();
  fitStage();
  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', startGame);
})();