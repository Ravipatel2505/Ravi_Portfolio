import gsap from 'gsap';
import { $, splitWords } from '../utils.js';

// One sentence, lit word by word as you scroll through a sticky screen.
export function initAbout({ reduced }) {
  const words = splitWords($('#stmt'));
  const byline = $('#byline');
  if (reduced) return;

  gsap.set(words, { opacity: 0.16 });
  gsap.set(byline, { opacity: 0, y: 12 });
  gsap
    .timeline({ scrollTrigger: { trigger: '#about', start: 'top top', end: 'bottom bottom', scrub: true } })
    .to(words, { opacity: 1, stagger: 0.1, duration: 0.3, ease: 'none' })
    .to(byline, { opacity: 1, y: 0, duration: 0.9, ease: 'none' }, '>-0.1');
}
