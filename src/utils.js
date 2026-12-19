import gsap from 'gsap';

export const $ = (sel, el = document) => el.querySelector(sel);
export const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
// progress of v inside [a, b], clamped to 0..1
export const remap = (v, a, b) => clamp((v - a) / (b - a));
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export function splitWords(el) {
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.textContent = '';
  return text.split(/\s+/).map((word) => {
    const span = document.createElement('span');
    span.className = 'w';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = word;
    el.append(span, ' ');
    return span;
  });
}

export function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Size a canvas to its CSS box at device resolution and keep it in sync.
export function fitCanvas(canvas, onResize) {
  const ctx = canvas.getContext('2d');
  const state = { w: 0, h: 0, dpr: 1, ctx };
  const apply = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.w = Math.max(1, rect.width);
    state.h = Math.max(1, rect.height);
    state.dpr = dpr;
    canvas.width = Math.round(state.w * dpr);
    canvas.height = Math.round(state.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    onResize?.(state);
  };
  new ResizeObserver(apply).observe(canvas);
  apply();
  return state;
}

export function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// Build a scroll-driven scene: a pinned section whose progress (0..1) drives `render`.
// With `steps`, scroll only *selects* a step: entering step k plays it out over time (stepSeconds), so slow
// scrolling still animates instead of crawling. Scrolling back reverses; a big jump catches up faster.
export function pinnedScene(ScrollTrigger, section, { length = 300, render, onToggle, reduced, steps = 0, stepSeconds = 1.4 }) {
  if (reduced) {
    render(1, true, false);
    return null;
  }
  render(0, true, false);

  let shown = 0;
  let target = 0;
  const EPS = 1e-4;
  const targetFor = (s) => {
    if (s <= 0.004) return 0;
    if (s >= 1) return 1;
    const k = Math.min(steps - 1, Math.floor(s * steps));
    return k === steps - 1 ? 1 : (k + 1) / steps - EPS;
  };
  const secsAt = (k) => (Array.isArray(stepSeconds) ? stepSeconds[k] : stepSeconds);

  if (steps) {
    gsap.ticker.add((_, ms) => {
      if (shown === target) return;
      const dt = Math.min(ms / 1000, 0.05);
      const diff = target - shown;
      const dir = Math.sign(diff);
      const k = clamp(Math.floor((shown + dir * 1e-5) * steps), 0, steps - 1);
      const catchUp = Math.abs(diff) > 1.5 / steps ? 3 : 1;
      const move = Math.min(Math.abs(diff), (dt / (steps * secsAt(k))) * catchUp);
      shown = move >= Math.abs(diff) ? target : shown + dir * move;
      render(shown, false, shown !== target);
    });
  }

  return ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: `+=${length}%`,
    pin: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      if (!steps) return render(self.progress, false, false);
      target = targetFor(self.progress);
      // off-screen scenes snap to their start/end state; only the visible pin animates
      if (!self.isActive) {
        shown = target;
        render(shown, true, false);
      }
    },
    onToggle: (self) => onToggle?.(self.isActive)
  });
}
