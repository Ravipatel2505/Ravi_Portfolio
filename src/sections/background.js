import { $, esc } from '../utils.js';
import { stackGroups, education, profile } from '../data.js';

export function initStack() {
  $('#stackList').innerHTML = stackGroups.map((g) => `<div><dt>${esc(g.name)}</dt><dd>${esc(g.items.join(', '))}</dd></div>`).join('');
}

export function initEdu() {
  $('#eduRows').innerHTML = education
    .map(
      (e) => `<li>
      <div><h3>${esc(e.degree)}, ${esc(e.field)}</h3><p>${esc(e.school)}</p></div>
      <p class="meta">${esc(e.done)}<small>GPA ${esc(e.gpaText)}</small></p>
    </li>`
    )
    .join('');

  // Straight from the résumé's achievements.
  const recognition = [
    { title: 'GATE Computer Science', text: 'Qualified with a score of 401.', meta: '401', small: 'score' },
    { title: 'MachineHack Emotions Prediction hackathon', text: 'Secured 13th rank.', meta: '13th', small: 'rank' },
    { title: 'Emotion classification model', text: 'A deep learning model that classifies emotions from facial images.', meta: '', small: '' }
  ];
  $('#recRows').innerHTML = recognition
    .map((r) => `<li><div><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></div>${r.meta ? `<p class="meta">${esc(r.meta)}<small>${esc(r.small)}</small></p>` : ''}</li>`)
    .join('');
}

export function initContact() {
  const c = profile.contact;
  $('#contactRow').innerHTML = `
    <a class="btn" href="tel:${c.phone.replace(/\s/g, '')}">${esc(c.phone)}</a>
    <a class="btn" href="${c.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn (opens in a new tab)">LinkedIn</a>
    <a class="btn" href="${c.github}" target="_blank" rel="noopener" aria-label="GitHub (opens in a new tab)">GitHub</a>
    <button class="btn" id="copyMail" type="button" aria-live="polite">Copy email</button>`;
  const copy = $('#copyMail');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(c.email);
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = c.email;
    }
    setTimeout(() => (copy.textContent = 'Copy email'), 2200);
  });
}
