import './styles/tokens.css';
import './styles/layout.css';
import './styles/demos.css';
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { $, $$, reducedMotion } from './utils.js';
import { loadTheme } from './theme.js';
import { initHero3D } from './hero3d.js';
import { initHero } from './sections/hero.js';
import { initAbout } from './sections/about.js';
import { initWork } from './sections/work.js';
import { initWorkflow } from './sections/workflow.js';
import { initGraph } from './sections/graph.js';
import { initAsk } from './sections/ask.js';
import { initVoice } from './sections/voice.js';
import { initStack, initEdu, initContact } from './sections/background.js';

gsap.registerPlugin(ScrollTrigger);

const reduced = reducedMotion();
const root = document.documentElement;
root.classList.add('ready');
if (reduced) root.classList.add('reduced');
history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

// ---------------------------------------------------------------- smooth scroll, driven by GSAP's ticker
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop(); // locked until the loader lifts
}
const scrollTo = (target, opts = {}) => {
  if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts });
  else if (typeof target === 'number') window.scrollTo({ top: target });
  else target.scrollIntoView();
};
const scrollToProgress = (st, ratio) => scrollTo(st.start + (st.end - st.start) * ratio, { duration: 1.2 });
// pinned sections live inside a pin-spacer wrapper once ScrollTrigger has run
const spacerOf = (el) => (el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el);

// ---------------------------------------------------------------- build the page (in page order, top to bottom)
loadTheme(); // canvas, SVG and WebGL read their colours from the CSS tokens
const obj = initHero3D($('#obj'), { reduced, tip: $('#objTip'), track: $('#top') });
const ctx = { reduced, scrollToProgress, obj };
const hero = initHero(ctx);
initAbout(ctx);
initWork(ctx);
initWorkflow(ctx);
initGraph(ctx);
initAsk(ctx);
initVoice(ctx);
initStack();
initEdu();
initContact();

// ---------------------------------------------------------------- header: smooth links and the current section
$$('[data-go]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    e.preventDefault();
    if (id === '#top') scrollTo(0);
    else scrollTo(spacerOf($(id)));
  })
);

const pills = $$('.pills .pill');
const zones = ['#work', '#agents', '#stack', '#contact'].map((id) => $(id));
let tops = [];
ScrollTrigger.addEventListener('refresh', () => {
  tops = zones.map((el) => spacerOf(el).getBoundingClientRect().top + window.scrollY);
});
let current = -2;
ScrollTrigger.create({
  start: 0,
  end: 'max',
  onUpdate: () => {
    const line = window.scrollY + window.innerHeight * 0.5;
    let idx = -1;
    tops.forEach((top, i) => {
      if (top <= line) idx = i;
    });
    if (idx === current) return;
    current = idx;
    pills.forEach((p, i) => (i === idx ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')));
  }
});

// ---------------------------------------------------------------- loader
const curtain = $('#curtain');
let revealed = false;
function reveal() {
  if (revealed) return;
  revealed = true;
  gsap.to(curtain, {
    yPercent: -100,
    duration: 0.9,
    ease: 'power4.inOut',
    onComplete: () => {
      curtain.remove();
      lenis?.start();
      ScrollTrigger.refresh();
    }
  });
  gsap.delayedCall(reduced ? 0 : 0.45, hero.play);
}

// Hold the reveal until the web fonts are in, so the hero never flashes in a fallback font. Capped at 2.5 s.
const fonts = Promise.all(['600 1em "Bricolage Grotesque Variable"', '400 1em "Bricolage Grotesque Variable"', '400 1em "JetBrains Mono"'].map((f) => document.fonts.load(f))).catch(() => {});
Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => setTimeout(reveal, reduced ? 0 : 350));

// Webfonts and late layout change pin positions, so recalculate once things settle.
document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
