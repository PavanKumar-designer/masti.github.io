import PROJECTS from './data.js';
import { createScene } from './scene.js';

const hero = document.getElementById('hero');
const loadingScreen = document.getElementById('loading-screen');
const loadingFill   = document.getElementById('loading-fill');
const loadingText   = document.getElementById('loading-text');

let loadedCount = 0;
const total = PROJECTS.length;
const scenes = [];
const wrappers = [];

// ── Build canvases ───────────────────────────────────────

PROJECTS.forEach((p, i) => {
  const wrap = document.createElement('div');
  wrap.className = 'model-canvas-wrap';
  wrap.id = `wrap-${p.id}`;
  wrap.style.cssText = `
    left: ${p.floatPos.left};
    top:  ${p.floatPos.top};
    width:  ${p.canvasSize}px;
    height: ${p.canvasSize}px;
  `;
  wrap.setAttribute('data-project', p.id);
  wrap.setAttribute('role', 'button');
  wrap.setAttribute('aria-label', `View ${p.title} project`);
  wrap.tabIndex = 0;

  const cvs = document.createElement('canvas');
  cvs.width  = p.canvasSize * Math.min(devicePixelRatio, 2);
  cvs.height = p.canvasSize * Math.min(devicePixelRatio, 2);
  cvs.style.width  = p.canvasSize + 'px';
  cvs.style.height = p.canvasSize + 'px';

  const lbl = document.createElement('span');
  lbl.className = 'model-canvas-label';
  lbl.textContent = p.title;

  wrap.append(cvs, lbl);
  hero.appendChild(wrap);
  wrappers.push(wrap);

  // Spin-up Three.js scene per canvas
  const s = createScene(cvs, {
    enableControls: false,
    cameraZ: p.cameraZ,
    onLoad: () => {
      loadedCount++;
      const pct = loadedCount / total;
      loadingFill.style.width = (pct * 100) + '%';
      loadingText.textContent = `Loading ${loadedCount} of ${total}`;
      if (loadedCount === total) dismissLoader();
    }
  });

  s.resize();
  s.load(p.modelUrl);
  scenes.push(s);

  // Click / keyboard → navigate
  wrap.addEventListener('click',   () => navigate(p.id));
  wrap.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') navigate(p.id); });
});

function navigate(id) {
  window.location.href = `/project.html?id=${id}`;
}

// ── Loading screen ───────────────────────────────────────

function dismissLoader() {
  setTimeout(() => {
    loadingScreen.classList.add('hidden');
    loadingScreen.addEventListener('transitionend', () => loadingScreen.remove(), { once: true });
  }, 400);
}

// Fallback: remove loader after 8s even if models stall
setTimeout(() => {
  if (loadingScreen.parentNode) dismissLoader();
}, 8000);

// ── Float + parallax animation ───────────────────────────

const floatState = PROJECTS.map((p, i) => ({
  phase:     p.floatPhase,
  amplitude: 10 + (i % 3) * 4,
  speed:     0.38 + (i * 0.05) % 0.25,
  depth:     p.floatDepth
}));

let mouseX = 0, mouseY = 0;
let targetMouseX = 0, targetMouseY = 0;

window.addEventListener('mousemove', e => {
  targetMouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
  targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
});

// ── Resize ───────────────────────────────────────────────

window.addEventListener('resize', () => {
  scenes.forEach(s => s.resize());
});

// ── Main loop ────────────────────────────────────────────

function animate(t) {
  requestAnimationFrame(animate);

  // Smooth mouse lerp
  mouseX += (targetMouseX - mouseX) * 0.06;
  mouseY += (targetMouseY - mouseY) * 0.06;

  PROJECTS.forEach((p, i) => {
    const f = floatState[i];
    const floatY    = Math.sin(t * 0.001 * f.speed + f.phase) * f.amplitude;
    const parallaxX = mouseX * 28 * f.depth;
    const parallaxY = mouseY * 16 * f.depth;

    wrappers[i].style.transform = `translate(${parallaxX}px, ${floatY + parallaxY}px)`;

    scenes[i].tick(t);
  });
}

requestAnimationFrame(animate);

// ── Nav scroll behavior ──────────────────────────────────

const nav = document.getElementById('nav');
const heroObs = new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting) {
      nav.classList.add('nav-dark');
      nav.classList.remove('nav-light-scrolled');
      nav.classList.remove('nav-scrolled');
    } else {
      nav.classList.remove('nav-dark');
      nav.classList.add('nav-scrolled');
    }
  },
  { threshold: 0.1 }
);

heroObs.observe(hero);
nav.classList.add('nav-dark');
