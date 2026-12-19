import * as d3 from 'd3-force';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, esc, fitCanvas, hexA, pinnedScene } from '../utils.js';
import { C } from '../theme.js';
import { nodes as RAW_NODES, edges as RAW_EDGES, TYPES, STAGES, byId, neighbors, sharedTech } from '../graph-data.js';

const TYPE_LABEL = { Person: 'Person', Company: 'Company', School: 'University', Award: 'Award', Project: 'Project', Tech: 'Technology', Concept: 'Concept' };
const GROUPS = [
  ['Person', 'Person'],
  ['Organisation', 'Company'],
  ['Project', 'Project'],
  ['Technology', 'Tech'],
  ['Concept', 'Concept']
];

function cypherHtml(src) {
  return esc(src)
    .replace(/\b(MATCH|OPTIONAL MATCH|WHERE|RETURN|WITH|ORDER BY|OR|AS|count)\b/g, '<span class="cy-k">$1</span>')
    .replace(/(:[A-Z][A-Za-z_]+)/g, '<span class="cy-l">$1</span>')
    .replace(/(\[:[A-Z_]+\])/g, '<span class="cy-r">$1</span>')
    .replace(/(&quot;[^&]*&quot;)/g, '<span class="cy-s">$1</span>');
}

export function initGraph({ reduced, scrollToProgress }) {
  const section = $('#graph');
  const canvas = $('#kgCanvas');
  const inspect = $('#kgInspect');
  const rank = $('#kgRank');
  const cypherEl = $('#kgCypher');
  const stepsEl = $('#kgSteps');
  const colorOf = (type) => C.cat[type];

  $('#kgLegend').innerHTML = GROUPS.map(([label, type]) => `<span style="--c:${colorOf(type)}">${label}</span>`).join('');
  stepsEl.innerHTML = STAGES.map((s, i) => `<li><button type="button" data-i="${i}">${esc(s.title)}</button></li>`).join('');
  const stepBtns = [...stepsEl.querySelectorAll('button')];

  const shared = sharedTech();
  const sharedIds = new Set(shared.map((s) => s.id));
  rank.innerHTML = `<p class="rank-title">Used in more than one project</p><ul>${shared.map((s) => `<li><span>${esc(byId[s.id].label)}</span><b>${s.count}</b></li>`).join('')}</ul>`;

  // simulation model
  const nodes = RAW_NODES.map((n) => ({ ...n, alpha: 0, hot: 0, deg: neighbors(n.id).length }));
  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const links = RAW_EDGES.map(([s, t, r]) => ({ source: s, target: t, rel: r }));
  const sim = d3
    .forceSimulation(nodes)
    .force('link', d3.forceLink(links).id((d) => d.id).distance((l) => (l.rel === 'USES' ? 58 : l.rel === 'IMPLEMENTS' ? 80 : 90)).strength(0.55))
    .force('charge', d3.forceManyBody().strength(-210).distanceMax(330))
    .force('x', d3.forceX(0).strength(0.045))
    .force('y', d3.forceY(0).strength(0.07))
    .force('collide', d3.forceCollide().radius((d) => TYPES[d.type].r + 14))
    .alphaDecay(0.04)
    .stop();
  for (let i = 0; i < 400; i++) sim.tick();
  sim.alphaTarget(0);

  let raf = 0;
  let live = true;
  const view = { w: 800, h: 600, scale: 1, ox: 0, oy: 0 };
  const g = fitCanvas(canvas, (s) => {
    view.w = s.w;
    view.h = s.h;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    nodes.forEach((n) => {
      minX = Math.min(minX, n.x);
      maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y);
      maxY = Math.max(maxY, n.y);
    });
    const pad = 70;
    view.scale = Math.min((s.w - pad * 2) / (maxX - minX || 1), (s.h - pad * 2) / (maxY - minY || 1), 1.7);
    view.ox = s.w / 2 - ((minX + maxX) / 2) * view.scale;
    view.oy = s.h / 2 - ((minY + maxY) / 2) * view.scale;
    draw();
  });
  const toScreen = (n) => ({ x: n.x * view.scale + view.ox, y: n.y * view.scale + view.oy });

  let stage = 0;
  let hovered = null;
  let dragging = null;
  let st = null;

  function setStage(next, force = false) {
    if (next === stage && !force) return;
    stage = next;
    nodes.forEach((n) => gsap.to(n, { alpha: n.stage <= stage ? 1 : 0, duration: 0.7, delay: n.stage === stage ? Math.random() * 0.3 : 0, ease: 'power2.out', overwrite: true, onUpdate: draw }));
    stepBtns.forEach((b, i) => (i === stage - 1 ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    cypherEl.innerHTML = cypherHtml(STAGES[Math.max(0, stage - 1)].cypher);
    gsap.to(rank, { opacity: stage >= 4 ? 1 : 0, y: stage >= 4 ? 0 : -8, duration: 0.5 });
    if (!hovered) showInspect(null);
  }

  function showInspect(n) {
    if (!n) {
      const info = STAGES[Math.max(0, stage - 1)];
      inspect.innerHTML = `<p class="ty" style="color:var(--marigold)">Step ${Math.max(1, stage)} of ${STAGES.length}</p><p class="nm">${esc(info.title)}</p><p>${esc(info.note)}</p>`;
      return;
    }
    const nb = neighbors(n.id)
      .filter((x) => nodeMap[x.id].alpha > 0.5)
      .slice(0, 6)
      .map((x) => (x.dir === 'out' ? `-[:${x.rel}]-> ${byId[x.id].label}` : `<-[:${x.rel}]- ${byId[x.id].label}`))
      .join('<br>');
    inspect.innerHTML = `<p class="ty" style="color:${colorOf(n.type)}">${TYPE_LABEL[n.type]}</p><p class="nm">${esc(n.label)}</p><dl>${Object.entries(n.props)
      .map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`)
      .join('')}</dl><p class="rels">${nb}</p>`;
  }

  // ---- drawing (only runs while something changes) ----
  function draw() {
    if (raf || !live) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      frame();
    });
  }
  sim.on('tick', draw);

  function frame() {
    const { ctx, w, h } = g;
    ctx.clearRect(0, 0, w, h);
    const focus = hovered || dragging;
    const nbSet = focus ? new Set(neighbors(focus.id).map((x) => x.id)) : null;

    for (const l of links) {
      const a = l.source;
      const b = l.target;
      const al = Math.min(a.alpha, b.alpha);
      if (al < 0.02) continue;
      const pa = toScreen(a);
      const pb = toScreen(b);
      const lit = focus && (a === focus || b === focus);
      const dim = focus && !lit;
      const key = stage >= 4 && l.rel === 'USES' && sharedIds.has(b.id);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.lineWidth = lit ? 2 : key ? 1.6 : 1.1;
      ctx.strokeStyle = lit ? hexA(C.marigold, al) : key ? hexA(C.marigold, 0.6 * al) : hexA(C.onSpruceMute, (dim ? 0.12 : 0.38) * al);
      ctx.stroke();
      if (lit) {
        ctx.fillStyle = hexA(C.onSpruce, al);
        ctx.font = '500 12px "Bricolage Grotesque Variable", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(l.rel.toLowerCase().replace(/_/g, ' '), (pa.x + pb.x) / 2, (pa.y + pb.y) / 2 - 6);
      }
    }

    for (const n of nodes) {
      if (n.alpha < 0.02) continue;
      const p = toScreen(n);
      const T = TYPES[n.type];
      const col = colorOf(n.type);
      const isFocus = n === focus;
      const dim = focus && !isFocus && !nbSet.has(n.id);
      const key = stage >= 4 && sharedIds.has(n.id);
      n.hot += ((isFocus ? 1 : 0) - n.hot) * 0.25;
      const r = (T.r + n.deg * 0.25 + n.hot * 4) * Math.min(1.25, 0.75 + view.scale * 0.35) * (0.4 + 0.6 * n.alpha);
      const a = n.alpha * (dim ? 0.25 : 1);

      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, 6.283);
      ctx.fillStyle = hexA(C.spruce, a);
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = hexA(col, a);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 0.42, 0, 6.283);
      ctx.fillStyle = hexA(col, a);
      ctx.fill();

      if (key) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 6, 0, 6.283);
        ctx.strokeStyle = hexA(C.marigold, 0.85 * a);
        ctx.lineWidth = 1.6;
        ctx.setLineDash([3, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.font = `${isFocus || n.type === 'Person' ? 600 : 500} ${n.type === 'Person' ? 15 : 13}px "Bricolage Grotesque Variable", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = hexA(isFocus || n.type === 'Person' ? C.onSpruce : C.onSpruceMute, a);
      ctx.fillText(n.label, p.x, p.y + r + 16);
    }
    if (nodes.some((n) => n.alpha > 0.02 && n.alpha < 0.98) || nodes.some((n) => Math.abs(n.hot - (n === (hovered || dragging) ? 1 : 0)) > 0.02)) draw();
  }
  new IntersectionObserver(([entry]) => {
    live = entry.isIntersecting;
    if (live) draw();
  }, { threshold: 0 }).observe(canvas);

  // ---- interaction ----
  const pick = (ev) => {
    const r = canvas.getBoundingClientRect();
    const mx = ev.clientX - r.left;
    const my = ev.clientY - r.top;
    let best = null;
    let bd = 26;
    for (const n of nodes) {
      if (n.alpha < 0.5) continue;
      const p = toScreen(n);
      const d = Math.hypot(p.x - mx, p.y - my) - TYPES[n.type].r * 0.5;
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    return { n: best, mx, my };
  };
  canvas.addEventListener('pointermove', (ev) => {
    const { n, mx, my } = pick(ev);
    if (dragging) {
      dragging.fx = (mx - view.ox) / view.scale;
      dragging.fy = (my - view.oy) / view.scale;
      sim.alpha(0.3).restart();
      return;
    }
    if (n !== hovered) {
      hovered = n;
      showInspect(n);
      canvas.classList.toggle('pick', !!n);
      draw();
    }
  });
  canvas.addEventListener('pointerdown', (ev) => {
    const { n } = pick(ev);
    if (!n) return;
    dragging = n;
    hovered = n;
    showInspect(n);
    canvas.classList.add('drag');
    canvas.setPointerCapture(ev.pointerId);
    n.fx = n.x;
    n.fy = n.y;
    draw();
  });
  const release = () => {
    if (!dragging) return;
    dragging.fx = null;
    dragging.fy = null;
    dragging = null;
    canvas.classList.remove('drag');
    draw();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => {
    if (!dragging) {
      hovered = null;
      showInspect(null);
      canvas.classList.remove('pick');
      draw();
    }
  });

  // ---- scroll ----
  stepsEl.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && st && scrollToProgress) scrollToProgress(st, (Number(b.dataset.i) + 0.5) / STAGES.length);
    else if (b) setStage(Number(b.dataset.i) + 1);
  });

  const render = (p, immediate) => setStage(Math.min(STAGES.length, Math.floor(p * STAGES.length) + 1), immediate);
  st = pinnedScene(ScrollTrigger, section, { length: 400, render, reduced });
  if (reduced) {
    setStage(4, true);
    nodes.forEach((n) => (n.alpha = 1));
  } else setStage(1, true);
  showInspect(null);
  draw();
}
