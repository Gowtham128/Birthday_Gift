// ---------- INITIAL SETUP ----------
const jsConfetti = new JSConfetti();
const screens = Array.from(document.querySelectorAll('.screen'));
const intro = document.getElementById('intro');
const envelope = document.getElementById('envelope');
const mail = document.getElementById('mail');
const letter = document.getElementById('letter');
const gallery = document.getElementById('gallery');

const openBtn = document.getElementById('openBtn');
const envWrap = document.getElementById('envWrap');
const readLetter = document.getElementById('readLetter');
const backIntro = document.getElementById('backIntro');
const skipBtn = document.getElementById('skipBtn');

const galleryBtn = document.getElementById('galleryBtn');
const viewGallery2 = document.getElementById('viewGallery2');
const closeGallery = document.getElementById('closeGallery');

const bgMusic = document.getElementById('bgMusic');
const musicToggle = document.getElementById('musicToggle');

const lb = document.getElementById('lightbox');
const lbImage = document.getElementById('lbImage');
const lbVideo = document.getElementById('lbVideo');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');

const thumbs = Array.from(document.querySelectorAll('.thumb, .video-thumb'));

// keep gallery items list (images + the uploaded video as last item)
const galleryItems = [
  { type: 'image', src: 'https://i.imgur.com/0ZfR2wJ.jpg' },
  { type: 'image', src: 'https://i.imgur.com/qkY1S1m.jpg' },
  { type: 'image', src: 'https://i.imgur.com/6b7YVYq.jpg' },
  // uploaded video (local path) - developer note: path from uploaded file
  { type: 'video', src: '/mnt/data/WhatsApp Video 2025-11-24 at 10.44.14 AM.mp4' }
];

let currentIndex = 0;

// show a screen
function showScreen(el){
  screens.forEach(s => s.classList.remove('active'));
  el.classList.add('active');
}

// ---------- TYPEWRITER (single-line) ----------
document.querySelectorAll('.typewriter').forEach(el => {
  const text = el.getAttribute('data-tt') || el.textContent;
  el.textContent = '';
  // simple char-by-char
  let i = 0;
  const speed = 30;
  (function typeChar(){
    if(i <= text.length){ el.textContent = text.slice(0, i); i++; setTimeout(typeChar, speed); }
  })();
});

// ---------- TYPEWRITER MULTI-LINE (letter) ----------
async function runLetterTypewriter(){
  const p = document.getElementById('typewriterLetter');
  const lines = JSON.parse(p.getAttribute('data-lines'));
  p.textContent = '';
  for(let i=0;i<lines.length;i++){
    const line = lines[i];
    await typeLine(p, line, 22);          // chars per step
    if(i < lines.length-1) {
      p.textContent += '\n\n';
      await sleep(300);
    }
  }
}
function typeLine(node, txt, speed=40){
  return new Promise(res=>{
    let k=0;
    const t = setInterval(()=> {
      node.textContent += txt[k] || '';
      k++;
      if(k >= txt.length){ clearInterval(t); setTimeout(res, 120); }
    }, speed);
  });
}

function sleep(ms){ return new Promise(r=>setTimeout(r, ms)); }

// ---------- OPEN ENVELOPE FLOW ----------
openBtn.addEventListener('click', ()=> {
  showScreen(envelope);
  // gentle pop confetti
  jsConfetti.addConfetti({ confettiNumber: 40, emojis: ['💌','💖'] });
});

envWrap.addEventListener('click', async (e) => {
  if(envWrap.classList.contains('open')) return;
  envWrap.classList.add('open');

  // reveal mail after flap animation
  await sleep(700);
  showScreen(mail);
});

envWrap.addEventListener('keydown', (e) => { if(e.key === 'Enter') envWrap.click(); });

// mail actions
readLetter.addEventListener('click', async ()=> {
  showScreen(letter);
  await sleep(240);
  runLetterTypewriter();
});
viewGallery2.addEventListener('click', ()=> showScreen(gallery));
skipBtn.addEventListener('click', ()=> { showScreen(letter); runLetterTypewriter(); });
backIntro.addEventListener('click', ()=> showScreen(intro));

// gallery buttons
galleryBtn.addEventListener('click', ()=> showScreen(gallery));
closeGallery.addEventListener('click', ()=> showScreen(intro));
viewGallery2 && viewGallery2.addEventListener('click', ()=> showScreen(gallery));

// ---------- LIGHTBOX (slideshow) ----------
thumbs.forEach(t => {
  t.addEventListener('click', (ev) => {
    const idx = Number(t.getAttribute('data-index'));
    openLightbox(idx);
  });
});

function openLightbox(index){
  currentIndex = index;
  updateLightbox();
  lb.classList.remove('hidden');
  lb.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
}
function closeLightbox(){
  lb.classList.add('hidden');
  lb.setAttribute('aria-hidden','true');
  lbImage.src = '';
  lbVideo.pause(); lbVideo.currentTime = 0; lbVideo.classList.add('hidden');
  document.body.style.overflow = '';
}
function updateLightbox(){
  const item = galleryItems[currentIndex];
  if(!item) return;
  if(item.type === 'image'){
    lbVideo.classList.add('hidden');
    lbImage.classList.remove('hidden');
    lbImage.src = item.src;
  } else if(item.type === 'video'){
    lbImage.classList.add('hidden');
    lbVideo.classList.remove('hidden');
    lbVideo.querySelector('source').src = item.src;
    // Reload video source
    lbVideo.load();
  }
}
lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', ()=> { currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length; updateLightbox(); });
lbNext.addEventListener('click', ()=> { currentIndex = (currentIndex + 1) % galleryItems.length; updateLightbox(); });
document.addEventListener('keydown', (e)=> {
  if(!lb.classList.contains('hidden')){
    if(e.key === 'Escape') closeLightbox();
    if(e.key === 'ArrowLeft') lbPrev.click();
    if(e.key === 'ArrowRight') lbNext.click();
  }
});

// ---------- BACKGROUND MUSIC (play/pause + fade) ----------
let musicPlaying = false;
function fadeAudio(el, targetVol, duration=600){
  const start = el.volume;
  const startTime = Date.now();
  const step = () => {
    const t = (Date.now() - startTime) / duration;
    el.volume = start + (targetVol - start) * Math.min(1, t);
    if(t < 1) requestAnimationFrame(step);
  };
  step();
}
musicToggle.addEventListener('click', async ()=> {
  try {
    if(!musicPlaying){
      await bgMusic.play(); // may be blocked by browsers if not user gesture — our button is user gesture so ok
      fadeAudio(bgMusic, 0.55, 800);
      musicToggle.textContent = 'Pause Music ⏸';
      musicPlaying = true;
    } else {
      fadeAudio(bgMusic, 0.0, 600);
      setTimeout(()=> { bgMusic.pause(); }, 650);
      musicToggle.textContent = 'Play Music ▶';
      musicPlaying = false;
    }
  } catch(err){
    console.warn('Audio play prevented', err);
  }
});

// auto gentle prompt: attempt to load but do not autoplay loud
bgMusic.volume = 0.0;
bgMusic.load();

// ---------- SAVE LETTER (download text as .txt) ----------
const saveLetter = document.getElementById('saveLetter');
if (saveLetter) {
  saveLetter.addEventListener('click', ()=> {
    const p = document.getElementById('typewriterLetter');
    const txt = p.textContent || "Happy Birthday!";
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'love-letter.txt'; document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  });
}

// ---------- CONFETTI on final button ----------
const finalConfetti = document.getElementById('finalConfetti');
if (finalConfetti) {
  finalConfetti.addEventListener('click', ()=> {
    jsConfetti.addConfetti({
      confettiNumber: 300,
      emojis: ['🎉','🎂','💖','✨']
    });
  });
}

// ---------- Emoji Floating Hearts (fixed & upgraded) ----------
(function floatingEmojiHearts() {
  const decor = document.getElementById('decor');
  if (!decor) return;

  const heartEmojis = ['❤️','💗','💕','💖','💞'];

  function spawnHeartBurst(count = 6) {
    // spawn a burst/cluster of hearts from random bottom position
    const burstX = Math.random() * window.innerWidth; // px from left
    for (let i = 0; i < count; i++) {
      createHeartAt(burstX, i);
    }
  }

  function createHeartAt(burstX, index) {
    const h = document.createElement('div');
    h.className = 'float-heart';
    h.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];

    // size
    const size = Math.round(18 + Math.random() * 36);
    h.style.fontSize = size + 'px';

    // position: place near burstX with slight horizontal jitter
    const jitter = (Math.random() - 0.5) * 120; // px
    const leftPx = Math.max(6, Math.min(window.innerWidth - 6, burstX + jitter));
    h.style.left = leftPx + 'px';

    // set custom CSS variables for drift and duration (JS -> CSS)
    // drift is px value controlling sideways travel
    const drift = Math.round((Math.random() - 0.5) * 400); // -200 .. +200 px
    const duration = (3.2 + Math.random() * 2.6).toFixed(2); // sec 3.2 - 5.8
    h.style.setProperty('--drift', drift + 'px');
    h.style.setProperty('--duration', duration + 's');
    h.style.animationDuration = duration + 's';

    // slight initial rotation random
    h.style.transform = `translateY(0) translateX(0) rotate(${Math.random()*20-10}deg)`;

    // append and remove when done
    decor.appendChild(h);
    // remove after animation ends (add small buffer)
    setTimeout(()=> {
      if (h && h.parentNode) h.parentNode.removeChild(h);
    }, Math.round(duration * 1000) + 400);
  }

  // continuous gentle hearts every ~450ms
  const gentleInterval = setInterval(() => {
    // small chance to spawn a big burst
    if (Math.random() < 0.12) {
      spawnHeartBurst(6 + Math.floor(Math.random() * 6)); // burst of 6-11 hearts
    } else {
      // spawn 1-2 single hearts
      createHeartAt(Math.random() * window.innerWidth, 0);
      if (Math.random() > 0.7) createHeartAt(Math.random() * window.innerWidth, 0);
    }
  }, 450);

  // optional: spawn a big burst when opening envelope
  // (we can hook into your envelope open flow by listening for envWrap.open class changes)
  const observer = new MutationObserver(muts => {
    muts.forEach(m => {
      if (m.type === 'attributes' && m.attributeName === 'class') {
        if (envWrap && envWrap.classList.contains('open')) {
          // burst from envelope center
          const envRect = envWrap.getBoundingClientRect();
          const centerX = envRect.left + envRect.width / 2;
          spawnHeartBurst(10);
          // small extra burst after short delay
          setTimeout(()=> spawnHeartBurst(6), 180);
        }
      }
    });
  });
  if (envWrap) observer.observe(envWrap, { attributes: true });

  // keep running
})();

// ---------- Accessibility / ESC to intro ----------
document.addEventListener('keydown', (e)=>{
  if(e.key === 'Escape') showScreen(intro);
});

// ---------- ensure thumbs indexing corresponds to galleryItems ----------
document.querySelectorAll('.thumb, .video-thumb').forEach((el,i)=> el.setAttribute('data-index', i));


// ---------- END ----------
