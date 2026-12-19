import { profile, experience, projects, skills, education, achievements, strengths } from './data.js';
import { nodes, edges, byId, neighbors } from './graph-data.js';

const STOP = new Set(
  'a an the of and or to in on for with is are was were be been it its this that these those i me my we you he she they them as at by from into about what which who whom how do does did can could would should will has have had not no any all each other more most such than then so if but also over under between via using use used tell show give'.split(
    ' '
  )
);

const ALIAS = {
  kg: 'knowledge graph',
  rag: 'retrieval augmented generation',
  cicd: 'gitlab pipelines',
  llms: 'llm large language model',
  llm: 'large language model',
  mas: 'multi agent',
  tts: 'text speech',
  stt: 'speech text',
  gpa: 'gpa',
  school: 'university education',
  college: 'university education',
  degree: 'university education',
  studied: 'university education',
  study: 'university education',
  job: 'experience role',
  work: 'experience role',
  worked: 'experience role',
  company: 'experience role',
  employer: 'experience role',
  reach: 'contact email',
  contact: 'contact email phone linkedin github',
  mail: 'email',
  hobby: 'interests',
  strength: 'strengths',
  skill: 'skills',
  built: 'developed',
  build: 'developed',
  made: 'developed'
};

function stem(w) {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

export function tokenize(text, expand = false) {
  const raw = text.toLowerCase().match(/[a-z0-9]+/g) || [];
  const out = [];
  for (const w of raw) {
    if (STOP.has(w)) continue;
    out.push(stem(w));
    if (expand && ALIAS[w]) for (const x of ALIAS[w].split(' ')) out.push(stem(x));
  }
  return out;
}

function tagEntities(text) {
  const low = text.toLowerCase();
  return nodes.filter((n) => n.aliases.some((a) => (a.length <= 3 ? new RegExp(`\\b${a}\\b`).test(low) : low.includes(a)))).map((n) => n.id);
}

function buildCorpus() {
  const c = [];
  const add = (id, kind, title, text) => c.push({ id, kind, title, text, tags: tagEntities(`${title}. ${text}`) });

  add('summary', 'profile', 'Professional summary', profile.summary.join(' '));
  add('brand', 'profile', 'Professional identity', `${profile.title} focused on ${profile.roles.join(', ')}. ${profile.alt} ${profile.philosophy}`);
  add('objective', 'profile', 'Career objective', profile.objective);
  add('interests', 'profile', 'Professional interests', `Interests include ${profile.interests.join(', ')}.`);

  for (const e of experience) {
    const where = [e.location, e.group].filter(Boolean).join(', ');
    add(`exp-${e.id}`, 'experience', `${e.role} · ${e.company}`, `${e.role} at ${e.company}${where ? ` (${where})` : ''}, ${e.period}. Project: ${e.project}. ${e.blurb}`);
    e.bullets.forEach((b, i) => add(`exp-${e.id}-${i}`, 'experience', `${e.company} — contribution`, b));
    if (e.impact) add(`exp-${e.id}-impact`, 'impact', `${e.company} — business impact`, `Approximately ${e.impact.value} ${e.impact.unit} ${e.impact.note}.`);
    add(`exp-${e.id}-tech`, 'tech', `${e.company} — technologies`, `Technologies used: ${e.tech.join(', ')}.`);
  }

  for (const p of projects) {
    add(`proj-${p.id}`, 'project', p.title, `${p.title} (${p.category.join(', ')}). ${p.desc}`);
    add(`proj-${p.id}-caps`, 'project', `${p.title} — capabilities`, `Key capabilities: ${p.caps.join('; ')}.`);
    add(`proj-${p.id}-stack`, 'tech', `${p.title} — tech stack`, `Technology stack: ${p.stack.join(', ')}.`);
    const m = p.metrics.map((x) => `${x.prefix || ''}${x.value ?? x.text}${x.suffix || ''} ${x.label}`).join('; ');
    add(`proj-${p.id}-impact`, 'impact', `${p.title} — results`, `Impact: ${m}.`);
  }

  for (const s of skills) add(`skill-${s.name}`, 'skills', s.title, `${s.title} skills: ${s.items.join(', ')}.`);
  for (const ed of education) add(`edu-${ed.degree}`, 'education', `${ed.degree} · ${ed.school}`, `${ed.degree} in ${ed.field} from ${ed.school}, completed ${ed.done}, GPA ${ed.gpaText}.`);
  for (const a of achievements) add(`ach-${a.key}`, 'achievement', `Achievement — ${a.key}`, a.note);
  add('strengths', 'profile', 'Professional strengths', `Strengths: ${strengths.join('; ')}.`);
  const k = profile.contact;
  add('contact', 'contact', 'Contact information', `Email ${k.email}. Phone ${k.phone}. LinkedIn ${k.linkedin}. GitHub ${k.github}. Location: ${k.location}.`);
  return c;
}

export const corpus = buildCorpus();

// BM25 index
const K1 = 1.4;
const B = 0.75;
const docs = corpus.map((d) => tokenize(`${d.title} ${d.title} ${d.text}`));
const avgdl = docs.reduce((s, d) => s + d.length, 0) / docs.length;
const df = new Map();
docs.forEach((d) => new Set(d).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
const idf = (t) => Math.log(1 + (docs.length - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));

function bm25(qTokens, i) {
  const d = docs[i];
  const tf = new Map();
  d.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
  let score = 0;
  for (const t of new Set(qTokens)) {
    const f = tf.get(t);
    if (!f) continue;
    score += idf(t) * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.length) / avgdl)));
  }
  return score;
}

export const indexInfo = { chunks: corpus.length, entities: nodes.length, relations: edges.length };

export function search(query, { graph = true, k = 4 } = {}) {
  const t0 = performance.now();
  const q = tokenize(query, true);
  const scored = corpus
    .map((d, i) => ({ ...d, score: bm25(q, i), via: null }))
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score);
  const hits = scored.slice(0, k);
  const top = hits[0]?.score || 1;
  hits.forEach((h) => (h.rel = h.score / top));

  const low = query.toLowerCase();
  const queryEntities = nodes.filter((n) => n.aliases.some((a) => (a.length <= 3 ? new RegExp(`\\b${a}\\b`).test(low) : low.includes(a)))).map((n) => n.id);

  const hops = [];
  if (graph && hits.length) {
    const seeds = new Set([...queryEntities, ...hits.slice(0, 2).flatMap((h) => h.tags)]);
    const near = new Map();
    for (const s of seeds) for (const nb of neighbors(s)) if (!seeds.has(nb.id)) near.set(nb.id, [...(near.get(nb.id) || []), s]);
    const taken = new Set(hits.map((h) => h.id));
    const extra = corpus
      .filter((d) => !taken.has(d.id))
      .map((d) => {
        const viaNodes = d.tags.filter((t) => near.has(t));
        return { d, viaNodes, score: viaNodes.length };
      })
      .filter((x) => x.score >= 2)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
    for (const { d, viaNodes } of extra) {
      const hop = viaNodes[0];
      const seed = near.get(hop)[0];
      hops.push({ ...d, score: 0, rel: 0.35, via: `${byId[seed].label} to ${byId[hop].label}` });
    }
  }
  return { hits, hops, entities: queryEntities.map((id) => byId[id]), ms: performance.now() - t0 };
}

function firstSentences(text, max = 230) {
  const parts = text.match(/[^.!?]+[.!?]+/g) || [text];
  let out = '';
  for (const p of parts) {
    if ((out + p).length > max && out) break;
    out += p;
  }
  return out.trim();
}

export function synthesize(result) {
  const all = [...result.hits, ...result.hops];
  if (!result.hits.length) {
    return 'Nothing in my résumé matches that. Try asking about projects, skills, experience, education, or how to contact me.';
  }
  const lead = result.hits.slice(0, 2).filter((h, i) => i === 0 || h.rel > 0.55);
  const body = lead.map((h) => `${firstSentences(h.text)} [${all.indexOf(h) + 1}]`).join(' ');
  const hop = result.hops[0] ? ` Also relevant, through the graph (${result.hops[0].via}): ${firstSentences(result.hops[0].text, 150)} [${all.indexOf(result.hops[0]) + 1}]` : '';
  return body + hop;
}

export const SUGGESTIONS = [
  'What did Ravi build at T-Systems?',
  'Which projects use RAG?',
  'Does he know Neo4j?',
  'How does he handle voice agents?',
  "What's his GPA?",
  'How can I contact him?'
];
