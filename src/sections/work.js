import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, esc } from '../utils.js';
import { projects } from '../data.js';

// Tiny syntax highlighter for the Python sketches (comments, strings, keywords, calls).
function highlight(src) {
  return src
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/(#.*$)|("[^"\n]*")|\b(def|for|in|return|if|else|import|from)\b|\b([A-Za-z_][\w.]*)(?=\()/gm, (m, com, str, kw, fn) =>
      com ? `<span class="c">${com}</span>` : str ? `<span class="s">${str}</span>` : kw ? `<span class="k">${kw}</span>` : `<span class="f">${fn}</span>`
    );
}

export function initWork({ reduced }) {
  const track = $('#hTrack');
  track.innerHTML = projects
    .map(({ view: v, stack }) => {
      return `
    <article class="pw-panel" aria-label="${esc(v.title)}">
      <div class="pw">
        <div class="pw-copy">
          <p class="pw-where">${esc(v.where)}</p>
          <h3>${esc(v.title)}</h3>
          <p class="pw-lead">${esc(v.lead)}</p>
          <ul class="pw-points">${v.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          <p class="pw-impact"><b>${esc(v.impact[0])}</b><span>${esc(v.impact[1])}</span></p>
        </div>
        <div class="pw-side">
          <div class="codecard"><pre><code>${highlight(v.code)}</code></pre></div>
          <div class="tags">${stack.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>
        </div>
      </div>
    </article>`;
    })
    .join('');

  if (reduced) return;
  const panels = $$('.pw-panel', track);
  const count = $('#hCount');
  const bar = $('#hBar');

  // Desktop: pin the section and let vertical scroll move the track sideways. Smaller screens just stack.
  gsap.matchMedia().add('(min-width: 901px)', () => {
    const distance = () => track.scrollWidth - window.innerWidth;
    gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: '#work',
        start: 'top top',
        end: () => '+=' + distance(),
        pin: true,
        scrub: 0.8,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          bar.style.transform = `scaleX(${self.progress})`;
          const i = Math.min(panels.length, Math.round(self.progress * (panels.length - 1)) + 1);
          count.textContent = `${i} of ${panels.length}`;
        }
      }
    });
  });
}
