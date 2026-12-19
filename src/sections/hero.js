import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, remap } from '../utils.js';

export function initHero({ reduced, obj }) {
  const copy = $('#heroCopy');
  const hint = $('#hint');

  // The page-load sequence: the name rises out of its mask, then the rest settles in.
  const intro = gsap
    .timeline({ paused: true })
    .from('.name .ln > span', { yPercent: 115, duration: 1.2, stagger: 0.12, ease: 'expo.out' })
    .from('.role, .tagline', { opacity: 0, y: 16, duration: 0.9, stagger: 0.15, ease: 'power3.out' }, '-=0.8')
    .from('.bar > *', { opacity: 0, y: -12, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, '-=1.1');

  if (!reduced) {
    // Scroll drives the 3D object; the text eases out of the way.
    ScrollTrigger.create({
      trigger: '#top',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = self.progress;
        obj.setProgress(p);
        copy.style.opacity = String(1 - remap(p, 0.1, 0.5));
        copy.style.transform = `translate3d(0, ${-p * 90}px, 0)`;
        hint.style.opacity = String(1 - remap(p, 0, 0.08));
      }
    });
  }

  return {
    play() {
      if (!reduced) intro.play();
      obj.intro();
    }
  };
}
