import PROJECTS from './data.js';
import { createScene } from './scene.js';

const params  = new URLSearchParams(location.search);
const id      = params.get('id');
const project = PROJECTS.find(p => p.id === id);

if (!project) {
  window.location.href = '/';
  throw new Error('Project not found');
}

// ── Populate metadata ────────────────────────────────────

document.title = `${project.title} — Pavan Kumar`;

const eyebrowEl  = document.getElementById('project-eyebrow');
const titleEl    = document.getElementById('project-title');
const taglineEl  = document.getElementById('project-tagline');
const introEl    = document.getElementById('story-intro');
const quoteEl    = document.getElementById('story-quote');
const bodyEl     = document.getElementById('story-body');
const specsEl    = document.getElementById('specs-body');
const prevLink   = document.getElementById('prev-link');
const nextLink   = document.getElementById('next-link');

eyebrowEl.innerHTML = `
  <span>${project.category}</span>
  <span class="divider">·</span>
  <span>${project.year}</span>
`;

titleEl.textContent   = project.title;
taglineEl.textContent = project.tagline;
introEl.textContent   = project.story.intro;
quoteEl.textContent   = project.story.pullQuote;

project.story.body.forEach(para => {
  const p = document.createElement('p');
  p.textContent = para;
  bodyEl.appendChild(p);
});

// Specs table
Object.entries(project.specs).forEach(([key, val]) => {
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${key}</td><td>${val}</td>`;
  specsEl.appendChild(tr);
});

// ── Prev / Next ──────────────────────────────────────────

const idx  = PROJECTS.findIndex(p => p.id === id);
const prev = PROJECTS[idx - 1];
const next = PROJECTS[idx + 1];

if (prev) {
  prevLink.href = `/project.html?id=${prev.id}`;
  prevLink.querySelector('.nav-title').textContent = prev.title;
} else {
  prevLink.style.visibility = 'hidden';
}

if (next) {
  nextLink.href = `/project.html?id=${next.id}`;
  nextLink.querySelector('.nav-title').textContent = next.title;
} else {
  nextLink.style.visibility = 'hidden';
}

// ── 3D Viewer ────────────────────────────────────────────

const canvas = document.getElementById('viewer-canvas');
const loader = document.getElementById('viewer-loader');

function fitCanvas() {
  const section = document.getElementById('viewer-section');
  canvas.width  = section.clientWidth  * Math.min(devicePixelRatio, 2);
  canvas.height = section.clientHeight * Math.min(devicePixelRatio, 2);
  canvas.style.width  = section.clientWidth  + 'px';
  canvas.style.height = section.clientHeight + 'px';
}

fitCanvas();

const s = createScene(canvas, {
  enableControls: true,
  enablePan:      false,
  enableZoom:     true,
  cameraZ:        project.cameraZ,
  minDistance:    1.5,
  maxDistance:    10,
  onLoad: () => {
    loader.classList.add('hidden');
  }
});

s.resize();
s.load(project.modelUrl);

window.addEventListener('resize', () => {
  fitCanvas();
  s.resize();
});

// ── Animation loop ───────────────────────────────────────

function animate(t) {
  requestAnimationFrame(animate);
  s.tick(t);
}

requestAnimationFrame(animate);

// ── Nav scroll ───────────────────────────────────────────

const nav = document.getElementById('nav');
nav.classList.add('nav-dark');

window.addEventListener('scroll', () => {
  const viewerBottom = document.getElementById('viewer-section').getBoundingClientRect().bottom;
  if (viewerBottom < 0) {
    nav.classList.remove('nav-dark', 'nav-scrolled');
    nav.classList.add('nav-light-scrolled');
  } else {
    nav.classList.remove('nav-light-scrolled');
    nav.classList.add('nav-dark', 'nav-scrolled');
  }
});
