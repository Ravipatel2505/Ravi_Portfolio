import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, clamp, easeInOut, esc, pinnedScene } from '../utils.js';

const NS = 'http://www.w3.org/2000/svg';

// A generic supervisor-pattern run. The request, files and names are made up for illustration.
const NODES = {
  start: { x: 52, y: 200, w: 64, h: 42, label: 'Start', io: true },
  sup: { x: 216, y: 200, w: 150, h: 60, label: 'Supervisor', sub: 'plans and routes' },
  ret: { x: 456, y: 56, w: 170, h: 56, label: 'Knowledge', sub: 'graph and vectors' },
  xls: { x: 456, y: 152, w: 170, h: 56, label: 'Data', sub: 'spreadsheets' },
  eml: { x: 456, y: 248, w: 170, h: 56, label: 'Email', sub: 'drafts and sends' },
  voi: { x: 456, y: 344, w: 170, h: 56, label: 'Voice', sub: 'text to speech' },
  end: { x: 598, y: 200, w: 56, h: 42, label: 'End', io: true }
};
// always drawn left to right; the token runs backwards on returns
const EDGES = [
  ['start', 'sup'],
  ['sup', 'ret'],
  ['sup', 'xls'],
  ['sup', 'eml'],
  ['sup', 'voi'],
  ['voi', 'end']
];

const STEPS = [
  { from: 'start', to: 'sup', title: 'The request reaches the supervisor', logs: [['user', 'Update the monthly report and email the summary to the team.']] },
  { from: 'sup', to: 'sup', title: 'The supervisor plans the work', logs: [['supervisor', 'Plan: find context, update the report, email the team, reply by voice.']] },
  { from: 'sup', to: 'ret', title: 'The knowledge agent searches the graph and vectors', logs: [['knowledge', 'Graph query: which team owns this report?'], ['knowledge', 'Vector search: 4 related passages.']] },
  { from: 'ret', to: 'sup', title: 'Context returns to the supervisor', logs: [['knowledge', 'Returned 2 graph facts and 4 passages.']] },
  { from: 'sup', to: 'xls', title: 'The data agent updates the report', logs: [['data', 'Read Sheet1!B2:F14.'], ['data', 'Wrote variance formulas to column G.']] },
  { from: 'xls', to: 'sup', title: 'The report is updated', logs: [['data', 'Done: 13 rows updated.']] },
  { from: 'sup', to: 'eml', title: 'The email agent writes to the team', logs: [['email', 'Drafted a summary for the team.'], ['email', 'Sent.']] },
  { from: 'eml', to: 'sup', title: 'The email is delivered', logs: [['email', 'Delivered.']] },
  { from: 'sup', to: 'voi', title: 'The voice agent reports back', logs: [['voice', 'Spoke the result back to the requester.']] },
  { from: 'voi', to: 'end', title: 'The run is complete', logs: [['system', 'Finished in 10 steps.']] }
];

export function initWorkflow({ reduced }) {
  const section = $('#agents');
  const svg = $('#wfSvg');
  const logEl = $('#wfLog');
  const stepEl = $('#wfStep');
  const meter = $('#wfMeter');

  const mk = (tag, attrs = {}, parent = svg) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    parent.append(el);
    return el;
  };

  const anchorOut = (n) => ({ x: n.x + n.w / 2, y: n.y });
  const anchorIn = (n) => ({ x: n.x - n.w / 2, y: n.y });
  const edgeEls = {};
  EDGES.forEach(([a, b]) => {
    const A = anchorOut(NODES[a]);
    const B = anchorIn(NODES[b]);
    const mx = (A.x + B.x) / 2;
    edgeEls[`${a}-${b}`] = mk('path', { class: 'wf-edge', d: `M${A.x} ${A.y} C${mx} ${A.y} ${mx} ${B.y} ${B.x} ${B.y}` });
  });

  const nodeEls = {};
  Object.entries(NODES).forEach(([id, n]) => {
    const g = mk('g', { class: 'wf-node' });
    mk('rect', { x: n.x - n.w / 2, y: n.y - n.h / 2, width: n.w, height: n.h, rx: n.io ? n.h / 2 : 14 }, g);
    mk('text', { x: n.x, y: n.sub ? n.y - 4 : n.y + 5 }, g).textContent = n.label;
    if (n.sub) mk('text', { x: n.x, y: n.y + 15, class: 'sub' }, g).textContent = n.sub;
    nodeEls[id] = g;
  });

  const token = mk('circle', { class: 'wf-token', r: 7, cx: -20, cy: -20 });
  const edgeFor = (a, b) => (edgeEls[`${a}-${b}`] ? { el: edgeEls[`${a}-${b}`], rev: false } : edgeEls[`${b}-${a}`] ? { el: edgeEls[`${b}-${a}`], rev: true } : null);
  const N = STEPS.length;
  let lastKey = '';

  function renderLog(i, visibleInStep) {
    const lines = [];
    for (let k = 0; k <= i; k++) {
      const logs = STEPS[k].logs;
      const count = k < i ? logs.length : visibleInStep;
      for (let j = 0; j < count; j++) lines.push(logs[j]);
    }
    logEl.innerHTML = lines
      .slice(-7)
      .map(([who, text]) => `<li><b class="a-${who}">${who}</b><span>${esc(text)}</span></li>`)
      .join('');
  }

  function render(p) {
    const raw = clamp(p) * N;
    const i = Math.min(N - 1, Math.floor(raw));
    const t = p >= 1 ? 1 : raw - i;
    const step = STEPS[i];
    const started = p > 0.001;

    Object.entries(nodeEls).forEach(([id, el]) => {
      const visited = STEPS.slice(0, i + 1).some((s) => s.from === id || (s.to === id && (s !== step || t > 0.75)));
      const active = started && (step.to === id ? t > 0.75 : step.from === id && t <= 0.75);
      el.classList.toggle('active', active);
      el.classList.toggle('done', visited && !active);
    });
    Object.entries(edgeEls).forEach(([key, el]) => {
      const used = STEPS.slice(0, i).some((s) => key === `${s.from}-${s.to}` || key === `${s.to}-${s.from}`);
      const now = started && (key === `${step.from}-${step.to}` || key === `${step.to}-${step.from}`) && step.from !== step.to;
      el.classList.toggle('on', now);
      el.classList.toggle('done', used && !now);
    });

    if (started && step.from !== step.to) {
      const e = edgeFor(step.from, step.to);
      const len = e.el.getTotalLength();
      const te = easeInOut(clamp(t * 1.1));
      const pt = e.el.getPointAtLength(len * (e.rev ? 1 - te : te));
      token.setAttribute('cx', pt.x);
      token.setAttribute('cy', pt.y);
    } else if (started) {
      const n = NODES[step.from];
      token.setAttribute('cx', n.x + Math.cos(t * 6.28) * (n.w / 2 + 8));
      token.setAttribute('cy', n.y - n.h / 2 - 10 + Math.sin(t * 6.28) * 3);
    } else {
      token.setAttribute('cx', -20);
    }

    const visible = started ? Math.min(step.logs.length, Math.ceil(t * step.logs.length * 1.6)) : 0;
    const key = `${started ? i : -1}:${visible}`;
    if (key !== lastKey) {
      lastKey = key;
      if (started) renderLog(i, visible);
      else logEl.innerHTML = '<li><b class="a-system">system</b><span>Waiting for a request. Scroll to start the run.</span></li>';
      stepEl.textContent = started ? `Step ${i + 1} of ${N}. ${step.title}.` : 'Ready. Scroll to begin.';
    }
    meter.style.transform = `scaleX(${clamp(p)})`;
  }

  pinnedScene(ScrollTrigger, section, { length: 320, render, reduced, steps: N, stepSeconds: 1.5 });
}
