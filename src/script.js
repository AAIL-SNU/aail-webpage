// ── MEGA MENU ───────────────────────────────────────────────
const navbar   = document.getElementById('navbar');
const megaMenu = document.getElementById('mega-menu');

if (megaMenu) {
  navbar.addEventListener('mouseenter', () => {
    if (window.innerWidth >= 768) {
      megaMenu.classList.add('open');
    }
  });
  navbar.addEventListener('mouseleave', () => {
    megaMenu.classList.remove('open');
  });
}

// ── NAVBAR SCROLL (home page only) ──────────────────────────
const heroEl = document.getElementById('hero');
if (heroEl) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
}

// ── GO TO TOP ────────────────────────────────────────────────
const goTopBtn = document.getElementById('go-top');
window.addEventListener('scroll', () => {
  goTopBtn.classList.toggle('visible', window.scrollY > 200);
}, { passive: true });
goTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ── HAMBURGER MENU ──────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

document.body.addEventListener('click', e => {
  const li = e.target.closest('.has-dropdown');
  if (li && li.closest('#navbar')) {
    const isOpen = li.classList.contains('open');
    document.querySelectorAll('.has-dropdown').forEach(el => el.classList.remove('open'));
    if (!isOpen) li.classList.add('open');
    return;
  }
  document.querySelectorAll('.has-dropdown').forEach(el => el.classList.remove('open'));
});

// ── HERO SCROLL HINT ─────────────────────────────────────────
const heroScrollHint = document.getElementById('hero-scroll-hint');
if (heroScrollHint) {
  heroScrollHint.addEventListener('click', () => {
    const teaserSection = document.querySelector('.teaser-section');
    if (teaserSection) teaserSection.scrollIntoView({ behavior: 'smooth' });
  });
}

// ── HERO CANVAS (star-field) ─────────────────────────────────
const canvas = document.getElementById('hero-canvas');
const ctx    = canvas ? canvas.getContext('2d') : null;
const stars  = [];
const STAR_COUNT = 150;

function resizeCanvas() {
  if (!canvas) return;
  canvas.width  = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
}

function createStar() {
  const roll = Math.random();
  let r, da;
  if (roll < 0.12) {
    r  = Math.random() * 1.2 + 1.8;
    da = (Math.random() - 0.5) * 0.010;
  } else if (roll < 0.50) {
    r  = Math.random() * 0.6 + 0.8;
    da = (Math.random() - 0.5) * 0.005;
  } else {
    r  = Math.random() * 0.55 + 0.15;
    da = (Math.random() - 0.5) * 0.003;
  }
  return {
    x:  Math.random() * canvas.width,
    y:  Math.random() * canvas.height,
    r, a: Math.random(), da,
    vx: (Math.random() - 0.5) * 0.08,
    vy: (Math.random() - 0.5) * 0.08,
  };
}

function initCanvas() {
  if (!canvas) return;
  resizeCanvas();
  stars.length = 0;
  for (let i = 0; i < STAR_COUNT; i++) stars.push(createStar());
}

function drawCanvas() {
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  stars.forEach(s => {
    s.x += s.vx;
    s.y += s.vy;
    s.a += s.da;
    s.a = Math.max(0.05, Math.min(1, s.a));
    if (s.a <= 0.05 || s.a >= 1) s.da *= -1;
    if (s.x < 0) s.x = canvas.width;
    if (s.x > canvas.width) s.x = 0;
    if (s.y < 0) s.y = canvas.height;
    if (s.y > canvas.height) s.y = 0;

    // Glow halo for larger stars
    if (s.r > 1.4) {
      const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 5);
      glow.addColorStop(0, `rgba(255,255,255,${s.a * 0.22})`);
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Core dot
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${s.a})`;
    ctx.fill();

    // Cross sparkle for the brightest large stars
    if (s.r > 2.2) {
      ctx.strokeStyle = `rgba(255,255,255,${s.a * 0.5})`;
      ctx.lineWidth = 0.5;
      const len = s.r * 4;
      ctx.beginPath();
      ctx.moveTo(s.x - len, s.y); ctx.lineTo(s.x + len, s.y);
      ctx.moveTo(s.x, s.y - len); ctx.lineTo(s.x, s.y + len);
      ctx.stroke();
    }
  });

  requestAnimationFrame(drawCanvas);
}

if (canvas) {
  window.addEventListener('resize', resizeCanvas);
  initCanvas();
  drawCanvas();
}

// ── GALLERY MODAL ─────────────────────────────────────────────
// GALLERY is injected as a global from the template

let galleryItem  = null;
let galleryPhoto = 0;

function showGalleryPhoto(index) {
  const count = galleryItem.images.length;
  galleryPhoto = (index + count) % count;
  const img = document.createElement('img');
  img.src = galleryItem.images[galleryPhoto];
  img.alt = galleryItem.title;
  document.getElementById('gallery-modal-img-wrap').replaceChildren(img);
  document.getElementById('gallery-modal-count').textContent = `${galleryPhoto + 1} / ${count}`;
}

function openGalleryModal(index) {
  if (typeof GALLERY === 'undefined' || !GALLERY[index]) return;
  galleryItem = GALLERY[index];
  const modal = document.getElementById('gallery-modal');

  if (galleryItem.images.length) {
    showGalleryPhoto(0);
  } else {
    const parts = galleryItem.date.split(' ');
    document.getElementById('gallery-modal-img-wrap').innerHTML =
      `<div class="news-card-placeholder" style="width:100%;height:100%"><span>${parts[0]}</span><span>${parts.slice(1).join(' ')}</span></div>`;
  }
  modal.classList.toggle('multi', galleryItem.images.length > 1);

  document.getElementById('gallery-modal-date').textContent  = galleryItem.date;
  document.getElementById('gallery-modal-title').textContent = galleryItem.title;
  document.getElementById('gallery-modal-text').textContent  = galleryItem.body;

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeGalleryModal() {
  document.getElementById('gallery-modal').classList.remove('open');
  document.body.style.overflow = '';
}

function initGalleryModal() {
  const modal = document.getElementById('gallery-modal');
  if (!modal) return;
  document.getElementById('gallery-modal-close').addEventListener('click', closeGalleryModal);
  document.getElementById('gallery-modal-backdrop').addEventListener('click', closeGalleryModal);
  document.getElementById('gallery-modal-prev').addEventListener('click', () => showGalleryPhoto(galleryPhoto - 1));
  document.getElementById('gallery-modal-next').addEventListener('click', () => showGalleryPhoto(galleryPhoto + 1));
  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeGalleryModal();
    if (!modal.classList.contains('multi')) return;
    if (e.key === 'ArrowLeft')  showGalleryPhoto(galleryPhoto - 1);
    if (e.key === 'ArrowRight') showGalleryPhoto(galleryPhoto + 1);
  });
}

// ── PUBLICATION FILTERING (year-groups now mix pub types) ──────
function applyPubFilter(filter) {
  document.querySelectorAll('.pub-item').forEach(i =>
    i.classList.toggle('hidden', filter !== 'all' && i.dataset.type !== filter));
  document.querySelectorAll('.pub-year-group').forEach(g =>
    g.classList.toggle('hidden', !g.querySelector('.pub-item:not(.hidden)')));
}

// ── PUBLICATION TABS ─────────────────────────────────────────
function initPubTabs() {
  const tabs = document.querySelectorAll('.pub-tab[data-filter]');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      applyPubFilter(tab.dataset.filter);
    });
  });
}

// ── PROJECT TABS (toggles pre-rendered groups) ────────────────
function initProjTabs() {
  document.querySelectorAll('.proj-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.proj-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter    = tab.dataset.filter;
      const ongoing   = document.getElementById('projects-ongoing');
      const completed = document.getElementById('projects-completed');
      if (ongoing)   ongoing.classList.toggle('hidden',   filter !== 'ongoing');
      if (completed) completed.classList.toggle('hidden', filter !== 'completed');
    });
  });
}

// ── INITIAL SETUP ─────────────────────────────────────────────
initPubTabs();
initProjTabs();
initGalleryModal();
