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

// ── PUBLICATION FILTERING (year-groups now mix pub types) ──────
let pubFilter = 'all';
function applyPubFilter(filter) {
  if (filter !== undefined) pubFilter = filter;
  const q = (document.getElementById('pub-search')?.value || '').trim().toLowerCase();
  document.querySelectorAll('.pub-item').forEach(i => {
    const typeOk = pubFilter === 'all' || i.dataset.type === pubFilter;
    const textOk = !q || i.textContent.toLowerCase().includes(q);
    i.classList.toggle('hidden', !(typeOk && textOk));
  });
  document.querySelectorAll('.pub-year-group').forEach(g =>
    g.classList.toggle('hidden', !g.querySelector('.pub-item:not(.hidden)')));
}

function initPubSearch() {
  const search = document.getElementById('pub-search');
  if (search) search.addEventListener('input', () => applyPubFilter());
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
initPubSearch();
initProjTabs();
