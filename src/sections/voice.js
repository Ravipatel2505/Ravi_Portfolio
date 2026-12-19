import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, clamp, easeInOut, lerp, pinnedScene, remap } from '../utils.js';

// A generic explainer of low-latency voice agents. It depicts no real system, company or data:
// the timings are an illustrative budget, measured from the moment the user stops speaking.

const NS = 'http://www.w3.org/2000/svg';
const T0 = -600;
const T1 = 3800;
const CUT = 1000; // barge-in time

const LANES = [
  { id: 'user', label: 'User speaks' },
  { id: 'ep', label: 'End of speech' },
  { id: 'stt', label: 'Speech to text' },
  { id: 'llm', label: 'Model and tools' },
  { id: 'tts', label: 'Text to speech' },
  { id: 'out', label: 'Audio plays' }
];
const IDS = LANES.map((l) => l.id);
const BUILD = ['ep', 'stt', 'llm', 'tts', 'out']; // order the sequential baseline is drawn in

const L0 = { user: [-600, 0], ep: [0, 500], stt: [500, 1100], llm: [1100, 2100], tts: [2100, 2900], out: [2900, 3700] };
const L1 = { ...L0, ep: [0, 250], stt: [0, 250], llm: [250, 1250], tts: [1250, 2050], out: [2050, 2850] };
const L2 = { ...L1, tts: [600, 1350], out: [750, 1550] };
const BASE_TFA = L0.out[0];

const BEATS = [
  { mode: 'Sequential', title: 'Run it as a pipeline', text: 'Each stage waits for the one before it, so the user hears nothing until all of them finish.' },
  { mode: 'Streaming transcription', title: 'Transcribe while they talk', text: 'Streaming speech-to-text works while the user is still speaking, and a short end-of-speech window closes the turn quickly.' },
  { mode: 'Streaming speech', title: 'Speak before the answer is finished', text: 'Stream the model’s first sentence into text-to-speech instead of waiting for the full answer.' },
  { mode: 'Barge-in', title: 'Let them interrupt', text: 'When the user cuts in, stop playback, cancel generation and go back to listening.' }
];
const IDLE_CAPTION = 'One conversational turn, timed from the moment the user stops speaking.';

export function initVoice({ reduced }) {
  const section = $('#voice');
  const root = $('#vx');

  root.innerHTML = `
    <div class="panel vx-chart">
      <div class="vx-head">
        <span class="vx-num" id="vxNum">0 ms</span>
        <span class="vx-lab">until the user hears the first word</span>
        <span class="vx-saved" id="vxSaved"></span>
        <span class="vx-mode" id="vxMode">Idle</span>
      </div>
      <svg id="vxSvg" viewBox="0 0 720 340" role="img" aria-label="Timeline of one voice-agent turn, comparing a sequential pipeline with a streaming pipeline"></svg>
      <div class="vx-cap">
        <b id="vxCapTitle">One conversational turn</b>
        <p id="vxCapText" aria-live="polite">${IDLE_CAPTION}</p>
        <div class="vx-dots" id="vxDots" aria-hidden="true">${BEATS.map(() => '<i></i>').join('')}</div>
      </div>
    </div>`;

  const svg = $('#vxSvg');
  const W = 720;
  const ML = 138;
  const MR = 22;
  const TOP = 26;
  const ROW = 46;
  const BAR = 22;
  const x = (t) => ML + ((t - T0) / (T1 - T0)) * (W - ML - MR);
  const laneY = (i) => TOP + i * ROW + (ROW - BAR) / 2;
  const axisY = TOP + LANES.length * ROW;
  const mk = (tag, attrs = {}, parent = svg) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    parent.append(el);
    return el;
  };

  for (let t = 0; t <= 3500; t += 500) {
    mk('line', { class: 'vg-grid', x1: x(t), x2: x(t), y1: TOP - 4, y2: axisY });
    mk('text', { class: 'vg-tick', x: x(t), y: axisY + 18, 'text-anchor': 'middle' }).textContent = t === 0 ? '0' : `${t / 1000} s`;
  }
  mk('line', { class: 'vg-zero', x1: x(0), x2: x(0), y1: TOP - 10, y2: axisY });
  mk('text', { class: 'vg-zero-t', x: x(0) + 6, y: 12 }).textContent = 'User stops speaking';
  LANES.forEach((l, i) => {
    mk('line', { class: 'vg-row', x1: ML - 4, x2: W - MR, y1: TOP + (i + 1) * ROW, y2: TOP + (i + 1) * ROW });
    mk('text', { class: 'vg-lane', x: ML - 14, y: laneY(i) + BAR * 0.72, 'text-anchor': 'end' }).textContent = l.label;
  });

  const ghost = {};
  const bar = {};
  const dur = {};
  IDS.forEach((id, i) => {
    if (id !== 'user') ghost[id] = mk('rect', { class: 'vg-ghost', y: laneY(i), height: BAR, rx: 5, width: 0 });
  });
  IDS.forEach((id, i) => {
    bar[id] = mk('rect', { class: `vg-bar vg-${id}`, y: laneY(i), height: BAR, rx: 5, width: 0 });
    if (id !== 'user' && id !== 'out') dur[id] = mk('text', { class: 'vg-dur', y: laneY(i) + BAR * 0.72, opacity: 0 });
  });
  const bargeBar = mk('rect', { class: 'vg-bar vg-user', y: laneY(0), height: BAR, rx: 5, width: 0, opacity: 0.9 });
  mk('line', { class: 'vg-cut', x1: x(CUT), x2: x(CUT), y1: TOP - 4, y2: axisY, opacity: 0, id: 'vgCut' });
  const cutLine = $('#vgCut');
  const cutText = mk('text', { class: 'vg-cut-t', x: x(CUT) + 6, y: laneY(0) - 6, opacity: 0 });
  cutText.textContent = 'User interrupts';
  const cross = mk('path', { class: 'vg-cross', d: 'M-6 -6 L6 6 M6 -6 L-6 6', opacity: 0, transform: `translate(${x(CUT)} ${laneY(5) + BAR / 2})` });
  const firstAudio = mk('g', { class: 'vg-first', opacity: 0 });
  mk('path', { d: 'M0 0 L-5 8 L5 8 Z' }, firstAudio);
  mk('text', { x: 0, y: 22, 'text-anchor': 'middle' }, firstAudio).textContent = 'First word';
  const playhead = mk('line', { class: 'vg-play', y1: TOP - 8, y2: axisY, opacity: 0 });

  const els = {
    num: $('#vxNum'),
    saved: $('#vxSaved'),
    mode: $('#vxMode'),
    capTitle: $('#vxCapTitle'),
    capText: $('#vxCapText'),
    dots: $$('#vxDots i')
  };

  const cur = {};
  IDS.forEach((id) => (cur[id] = [L0[id][0], L0[id][1]]));
  let started = false;
  let live = true;
  let lastBeat = -2;

  function layoutAt(bp) {
    const m1 = easeInOut(remap(bp, 1.05, 1.75));
    const m2 = easeInOut(remap(bp, 2.05, 2.8));
    const out = {};
    for (const id of IDS) {
      out[id] = [lerp(lerp(L0[id][0], L1[id][0], m1), L2[id][0], m2), lerp(lerp(L0[id][1], L1[id][1], m1), L2[id][1], m2)];
    }
    return out;
  }

  function render(prog) {
    const P = clamp(prog);
    const bp = P * BEATS.length;
    started = P > 0;
    const beat = P <= 0 ? -1 : Math.min(BEATS.length - 1, Math.floor(bp));
    const layout = layoutAt(bp);
    const barge = easeInOut(remap(bp, 3.1, 3.7));
    const ghostOn = clamp(remap(bp, 1.0, 1.3));

    IDS.forEach((id) => {
      let [s, e] = layout[id];
      if (barge > 0 && (id === 'llm' || id === 'tts' || id === 'out') && s < CUT) e = lerp(e, Math.min(e, CUT), barge);
      const bi = BUILD.indexOf(id);
      const reveal = id === 'user' ? 1 : P <= 0 ? 0 : clamp(remap(bp, 0.04 + bi * 0.19, 0.24 + bi * 0.19));
      cur[id] = [s, e];
      bar[id].setAttribute('x', x(s));
      bar[id].setAttribute('width', Math.max(0, x(s + (e - s) * reveal) - x(s)));
      if (ghost[id]) {
        ghost[id].setAttribute('x', x(L0[id][0]));
        ghost[id].setAttribute('width', x(L0[id][1]) - x(L0[id][0]));
        ghost[id].setAttribute('opacity', ghostOn * 0.9);
      }
      if (dur[id]) {
        dur[id].setAttribute('x', x(e) + 7);
        dur[id].textContent = `${Math.round((e - s) / 10) * 10} ms`;
        dur[id].setAttribute('opacity', reveal > 0.95 ? 1 : 0);
      }
    });

    bargeBar.setAttribute('x', x(CUT));
    bargeBar.setAttribute('width', (x(1350) - x(CUT)) * barge);
    cutLine.setAttribute('opacity', barge);
    cutText.setAttribute('opacity', barge);
    cross.setAttribute('opacity', barge);

    const tfa = bp < 1 ? BASE_TFA * remap(bp, 0.04, 0.99) : layout.out[0];
    els.num.textContent = `${(Math.round(tfa / 10) * 10).toLocaleString('en-US')} ms`;
    els.num.classList.toggle('fast', tfa < 1200 && started);
    firstAudio.setAttribute('opacity', bp >= 0.99 ? clamp(remap(bp, 0.99, 1.1)) : 0);
    firstAudio.setAttribute('transform', `translate(${x(layout.out[0])} ${laneY(5) + BAR + 6})`);
    const saved = BASE_TFA - tfa;
    els.saved.textContent = bp >= 1.3 && saved > 20 ? `${Math.round(saved / 10) * 10} ms faster (${Math.round((saved / BASE_TFA) * 100)}%)` : '';
    playhead.setAttribute('opacity', started ? 1 : 0);

    if (beat !== lastBeat) {
      lastBeat = beat;
      els.mode.textContent = beat < 0 ? 'Idle' : BEATS[beat].mode;
      els.capTitle.textContent = beat < 0 ? 'One conversational turn' : BEATS[beat].title;
      els.capText.textContent = beat < 0 ? IDLE_CAPTION : BEATS[beat].text;
      els.dots.forEach((d, i) => d.classList.toggle('on', i <= beat));
    }
  }

  // The playhead sweeps on its own clock, so the chart keeps moving however slowly you scroll.
  const PERIOD = 5.6;
  gsap.ticker.add((time) => {
    if (!live || reduced || !started) return;
    const t = T0 + ((time % PERIOD) / PERIOD) * (T1 - T0);
    playhead.setAttribute('x1', x(t));
    playhead.setAttribute('x2', x(t));
    for (const id of IDS) bar[id].classList.toggle('hot', t >= cur[id][0] && t <= cur[id][1]);
  });
  new IntersectionObserver(([e]) => (live = e.isIntersecting), { threshold: 0 }).observe(svg);

  pinnedScene(ScrollTrigger, section, { length: 280, render, reduced, steps: BEATS.length, stepSeconds: [4.4, 3.2, 3.2, 3.2] });
}
