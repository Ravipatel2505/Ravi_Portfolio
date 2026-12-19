import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, esc } from '../utils.js';
import { search, synthesize, SUGGESTIONS, indexInfo } from '../retrieval.js';

const KIND = { profile: 'About', experience: 'Experience', impact: 'Impact', tech: 'Technology', project: 'Project', skills: 'Skills', education: 'Education', achievement: 'Recognition', contact: 'Contact' };
const CHIPS = [SUGGESTIONS[0], SUGGESTIONS[1], SUGGESTIONS[2], SUGGESTIONS[5]];
const IGNORE = new Set('the and for what how does his has did who are was were with about tell from that this which your you can have had not but'.split(' '));

export function initAsk({ reduced }) {
  const form = $('#askForm');
  const input = $('#askInput');
  const graphToggle = $('#askGraph');
  const meta = $('#askMeta');
  const answer = $('#askAnswer');
  const hitsEl = $('#askHits');
  $('#askChips').innerHTML = CHIPS.map((s) => `<button type="button" class="chip">${esc(s)}</button>`).join('');

  let typing = null;

  function highlight(text, q) {
    const words = (q.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => w.length >= 3 && !IGNORE.has(w));
    let out = esc(text);
    if (words.length) out = out.replace(new RegExp(`\\b(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi'), '<mark>$1</mark>');
    return out;
  }

  function run(q) {
    q = q.trim();
    if (!q) return;
    const res = search(q, { graph: graphToggle.checked });
    const all = [...res.hits, ...res.hops];
    meta.textContent = `${all.length} ${all.length === 1 ? 'source' : 'sources'} in ${res.ms.toFixed(1)} ms, from ${indexInfo.chunks} passages.`;

    hitsEl.innerHTML = all.length
      ? all
          .map(
            (h, i) => `<li class="hit">
        <div class="hit-top"><b>${i + 1}</b><span>${esc(KIND[h.kind] || h.kind)}</span></div>
        <h3>${esc(h.title)}</h3>
        <p>${highlight(h.text.length > 190 ? h.text.slice(0, 187) + '…' : h.text, q)}</p>
        ${h.via ? `<p class="via">Found through the graph: ${esc(h.via)}</p>` : ''}</li>`
          )
          .join('')
      : '<li class="hit"><p>No matching passages. Try a different question.</p></li>';
    if (!reduced) gsap.from('#askHits .hit', { opacity: 0, y: 10, stagger: 0.06, duration: 0.4, ease: 'power2.out' });

    const full = synthesize(res);
    typing?.kill();
    const state = { n: 0 };
    const paint = (n) => {
      let s = full.slice(0, n);
      const open = s.lastIndexOf('[');
      if (open > s.lastIndexOf(']')) s = s.slice(0, open);
      answer.innerHTML = esc(s).replace(/\[(\d)\]/g, '<sup>$1</sup>');
    };
    if (reduced) paint(full.length);
    else typing = gsap.to(state, { n: full.length, duration: Math.min(1.8, full.length * 0.009), ease: 'none', onUpdate: () => paint(Math.round(state.n)) });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(input.value);
  });
  graphToggle.addEventListener('change', () => run(input.value || SUGGESTIONS[1]));
  $('#askChips').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    input.value = b.textContent;
    run(b.textContent);
  });

  const first = () => {
    input.value = SUGGESTIONS[1];
    run(SUGGESTIONS[1]);
  };
  if (reduced) first();
  else ScrollTrigger.create({ trigger: '#ask .ask-grid', start: 'top 75%', once: true, onEnter: first });
}
