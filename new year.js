const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ================= Sky (stars) and effects ================= */
const sky = $('#sky'), fx = $('#fx');
const sctx = sky.getContext('2d'), fctx = fx.getContext('2d');
let W, H, stars = [], particles = [];

function resize() {
  W = window.innerWidth;
  H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  [sky, fx].forEach((c) => {
    c.width = W * dpr;
    c.height = H * dpr;
    c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  });
  stars = Array.from({ length: W < 600 ? 70 : 150 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.6 + 0.3,
    p: Math.random() * 6.28,
    v: Math.random() * 0.25 + 0.05
  }));
}
window.addEventListener('resize', resize);
resize();

const colors = ['#e3c27a', '#f6e3b0', '#fff8e7', '#c9a04e'];
const pick = () => colors[Math.floor(Math.random() * colors.length)];

function firework(x = Math.random() * W, y = Math.random() * H * 0.55 + 40) {
  const color = pick();
  for (let i = 0; i < (W < 600 ? 45 : 80); i++) {
    const a = Math.random() * Math.PI * 2;
    const s = Math.random() * 4.5 + 0.8;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0.045, life: 1, fade: 0.014, size: 2.2, color });
  }
}

function confetti(x, y) {
  for (let i = 0; i < 130; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 11 - 2,
      g: 0.22, life: 1, fade: 0.009,
      size: Math.random() * 5 + 3,
      color: pick(), square: true
    });
  }
}

function heart() {
  particles.push({
    x: Math.random() * W, y: H + 20,
    vx: (Math.random() - 0.5) * 0.6,
    vy: -Math.random() * 1.2 - 0.8,
    g: 0, life: 1, fade: 0.0028,
    size: Math.random() * 16 + 12,
    color: pick(), heart: true
  });
}

function animate(t) {
  sctx.clearRect(0, 0, W, H);
  stars.forEach((s) => {
    s.y -= s.v;
    if (s.y < 0) s.y = H;
    sctx.globalAlpha = 0.35 + Math.abs(Math.sin(t / 900 + s.p)) * 0.65;
    sctx.fillStyle = '#f6e3b0';
    sctx.beginPath();
    sctx.arc(s.x, s.y, s.r, 0, 6.28);
    sctx.fill();
  });

  fctx.clearRect(0, 0, W, H);
  particles = particles.filter((p) => p.life > 0);
  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.g;
    p.vx *= 0.985;
    p.life -= p.fade;
    fctx.globalAlpha = Math.max(p.life, 0);
    fctx.fillStyle = p.color;
    if (p.heart) {
      fctx.font = p.size + 'px serif';
      fctx.fillText('♥', p.x, p.y);
    } else if (p.square) {
      fctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
    } else {
      fctx.beginPath();
      fctx.arc(p.x, p.y, p.size, 0, 6.28);
      fctx.fill();
    }
  });
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

/* ================= Opening and countdown ================= */
$('#openBtn').addEventListener('click', async () => {
  $('#openBtn').disabled = true;
  $('#countdown').classList.remove('hidden');
  $('#opening').classList.add('leaving');
  await wait(1000);
  $('#opening').classList.add('hidden');

  const num = $('#countNumber');
  for (const n of [3, 2, 1]) {
    num.textContent = n;
    num.classList.remove('tick');
    void num.offsetWidth; // animation restart
    num.classList.add('tick');
    firework();
    await wait(1000);
  }
  num.classList.add('hidden');
  $('#welcome').classList.remove('hidden');
  for (let i = 0; i < 9; i++) {
    setTimeout(firework, i * 350);
  }
  confetti(W / 2, H * 0.7);
});

$('#enterBtn').addEventListener('click', async () => {
  $('#countdown').classList.add('leaving');
  document.body.classList.remove('locked');
  window.scrollTo(0, 0);
  await wait(1000);
  $('#countdown').classList.add('hidden');
});

/* ================= Scroll reveal ================= */
const revealer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('show');
      revealer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
$$('.reveal').forEach((el) => revealer.observe(el));

/* ================= Missing image fallback ================= */
$$('.frame img').forEach((img) => {
  const fail = () => img.parentElement.classList.add('missing-img');
  img.addEventListener('error', fail);
  if (img.complete && img.naturalWidth === 0) fail();
});

/* ================= Lightbox ================= */
const photos = [...$$('.photo')];
let current = 0;

function showPhoto(i) {
  current = (i + photos.length) % photos.length;
  const photo = photos[current];
  const img = photo.querySelector('img');
  const missing = photo.querySelector('.frame').classList.contains('missing-img');
  $('#lbImage').classList.toggle('hidden', missing);
  $('#lbFallback').classList.toggle('hidden', !missing);
  if (!missing) {
    $('#lbImage').src = img.getAttribute('src');
    $('#lbImage').alt = img.alt;
  }
  $('#lbFallback small').textContent = img.getAttribute('src');
  $('#lbCaption').textContent = photo.querySelector('figcaption').textContent;
}

function openLightbox(i) {
  showPhoto(i);
  $('#lightbox').classList.remove('hidden');
  document.body.classList.add('locked');
}
function closeLightbox() {
  $('#lightbox').classList.add('hidden');
  document.body.classList.remove('locked');
}

photos.forEach((p, i) => p.querySelector('.frame').addEventListener('click', () => openLightbox(i)));
$('.lb-close').addEventListener('click', closeLightbox);
$('.lb-prev').addEventListener('click', () => showPhoto(current - 1));
$('.lb-next').addEventListener('click', () => showPhoto(current + 1));
$('#lightbox').addEventListener('click', (e) => {
  if (e.target.id === 'lightbox') closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if ($('#lightbox').classList.contains('hidden')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showPhoto(current - 1);
  if (e.key === 'ArrowRight') showPhoto(current + 1);
});

/* ================= Videos ================= */
$$('.player').forEach((player) => {
  const video = player.querySelector('video');
  const button = player.querySelector('.play');
  const toggle = () => {
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };
  const fail = () => {
    player.classList.add('no-video');
    button.disabled = true;
  };

  button.addEventListener('click', toggle);
  video.addEventListener('click', toggle);
  video.addEventListener('error', fail);
  if (video.error || video.networkState === 3) fail();

  video.addEventListener('play', () => {
    $$('video').forEach((v) => { if (v !== video) v.pause(); });
    player.classList.add('playing');
    button.textContent = '❚❚';
    button.setAttribute('aria-label', 'Pause video');
  });
  ['pause', 'ended'].forEach((type) => video.addEventListener(type, () => {
    player.classList.remove('playing');
    button.textContent = '▶';
    button.setAttribute('aria-label', 'Play video');
  }));
});

/* ================= Envelope, wishes, gift ================= */
$('#envelope').addEventListener('click', async () => {
  const envelope = $('#envelope');
  if (envelope.classList.contains('open')) return;
  envelope.classList.add('open');
  await wait(1500);
  $('#letterPaper').classList.remove('hidden');
  $('#letterPaper').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

$$('.wish').forEach((card) => card.addEventListener('click', () => {
  card.classList.toggle('flipped');
}));

$('#giftBox').addEventListener('click', () => {
  const gift = $('#giftBox');
  const box = gift.getBoundingClientRect();
  confetti(box.left + box.width / 2, box.top + box.height / 2);
  gift.classList.add('open');
  $('#giftMessage').classList.remove('hidden');
});

/* ================= Grand finale ================= */
let showTimers = [];

function stopShow() {
  showTimers.forEach(clearInterval);
  showTimers = [];
}
function startShow() {
  if (showTimers.length) return;
  firework();
  showTimers = [
    setInterval(() => { if (!document.hidden) firework(); }, 900),
    setInterval(() => { if (!document.hidden) heart(); }, 350)
  ];
}

new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) startShow();
  else stopShow();
}, { threshold: 0.25 }).observe($('#finale'));

$('#againBtn').addEventListener('click', () => {
  for (let i = 0; i < 8; i++) setTimeout(firework, i * 220);
});