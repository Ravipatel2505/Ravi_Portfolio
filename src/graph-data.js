// Knowledge graph of the resume. Same entities power the visual graph and the "Ask the resume" retriever.
// stage = scroll step at which the node appears in the KG scene.

// Node colours come from the CSS tokens (--c-*), see theme.js. Only the base radius lives here.
export const TYPES = {
  Person: { r: 15 },
  Company: { r: 12 },
  School: { r: 10 },
  Award: { r: 9 },
  Project: { r: 12 },
  Tech: { r: 8 },
  Concept: { r: 9 }
};

export const nodes = [
  { id: 'ravi', label: 'Ravikumar', type: 'Person', stage: 1, aliases: ['ravikumar', 'ravi'], props: { title: 'AI Engineer', focus: 'Agentic AI · Multi-Agent Systems', location: 'India' } },
  { id: 'tsystems', label: 'T-Systems', type: 'Company', stage: 1, aliases: ['t-systems', 'tsystems', 'telekom'], props: { group: 'Deutsche Telekom', role: 'AI Engineer (Apprentice)', since: 'Jul 2026' } },
  { id: 'deere', label: 'John Deere', type: 'Company', stage: 1, aliases: ['john deere', 'deere'], props: { role: 'AIML Engineer', period: 'Jun 2025 – May 2026' } },
  { id: 'symbiosis', label: 'Symbiosis', type: 'School', stage: 1, aliases: ['symbiosis', 'm.tech', 'mtech'], props: { degree: 'M.Tech AI & ML', gpa: '9.010', completed: 'May 2026' } },
  { id: 'charusat', label: 'CHARUSAT', type: 'School', stage: 1, aliases: ['charusat', 'b.tech', 'btech'], props: { degree: 'B.Tech Computer Science', gpa: '9.2310', completed: 'May 2024' } },
  { id: 'gate', label: 'GATE CS 401', type: 'Award', stage: 1, aliases: ['gate'], props: { score: 401 } },
  { id: 'machinehack', label: 'MachineHack #13', type: 'Award', stage: 1, aliases: ['machinehack', 'hackathon'], props: { rank: 13, task: 'Emotions Prediction' } },

  { id: 'p_digital', label: 'Digital Employees', type: 'Project', stage: 2, aliases: ['digital employee', 'digital employees', 'digital workforce'], props: { domain: 'Finance workflows', impact: '≈40 hrs/month saved' } },
  { id: 'p_aftersales', label: 'After-Sales MAS', type: 'Project', stage: 2, aliases: ['after-sales', 'after sales', 'aftersales'], props: { domain: 'Dealer support', pattern: 'Multi-agent + RAG' } },
  { id: 'p_email', label: 'Cold Email Gen', type: 'Project', stage: 2, aliases: ['cold email'], props: { period: 'Jan – Apr 2025', impact: '80% drafting automated' } },

  { id: 'python', label: 'Python', type: 'Tech', stage: 3, aliases: ['python'], props: { kind: 'language' } },
  { id: 'langgraph', label: 'LangGraph', type: 'Tech', stage: 3, aliases: ['langgraph'], props: { kind: 'agent orchestration' } },
  { id: 'langchain', label: 'LangChain', type: 'Tech', stage: 3, aliases: ['langchain'], props: { kind: 'LLM framework' } },
  { id: 'neo4j', label: 'Neo4j', type: 'Tech', stage: 3, aliases: ['neo4j'], props: { kind: 'graph database' } },
  { id: 'vectordb', label: 'Vector DB', type: 'Tech', stage: 3, aliases: ['vector database', 'vector databases', 'vector db', 'vector store'], props: { kind: 'similarity search' } },
  { id: 'chromadb', label: 'ChromaDB', type: 'Tech', stage: 3, aliases: ['chromadb', 'chroma'], props: { kind: 'vector database' } },
  { id: 'elevenlabs', label: 'ElevenLabs', type: 'Tech', stage: 3, aliases: ['elevenlabs'], props: { kind: 'STT / TTS API' } },
  { id: 'fastapi', label: 'FastAPI', type: 'Tech', stage: 3, aliases: ['fastapi'], props: { kind: 'backend' } },
  { id: 'docker', label: 'Docker', type: 'Tech', stage: 3, aliases: ['docker', 'containeriz'], props: { kind: 'containers' } },
  { id: 'gitlab', label: 'GitLab CI/CD', type: 'Tech', stage: 3, aliases: ['gitlab'], props: { kind: 'pipelines' } },
  { id: 'teams', label: 'MS Teams', type: 'Tech', stage: 3, aliases: ['microsoft teams', 'teams'], props: { kind: 'integration' } },
  { id: 'excel', label: 'Excel', type: 'Tech', stage: 3, aliases: ['excel'], props: { kind: 'tool calling target' } },
  { id: 'emailint', label: 'Email', type: 'Tech', stage: 3, aliases: ['email integration', 'email workflows', 'email automation'], props: { kind: 'integration' } },
  { id: 'openai', label: 'OpenAI API', type: 'Tech', stage: 3, aliases: ['openai'], props: { kind: 'LLM API' } },
  { id: 'spacy', label: 'SpaCy', type: 'Tech', stage: 3, aliases: ['spacy'], props: { kind: 'NLP' } },
  { id: 'nltk', label: 'NLTK', type: 'Tech', stage: 3, aliases: ['nltk'], props: { kind: 'NLP' } },

  { id: 'kg', label: 'Knowledge Graph', type: 'Concept', stage: 4, aliases: ['knowledge graph', 'knowledge graphs', 'kg', 'graph'], props: { role: 'enterprise knowledge layer' } },
  { id: 'semantic', label: 'Semantic Layer', type: 'Concept', stage: 4, aliases: ['semantic layer', 'semantic'], props: { role: 'meaning on top of data' } },
  { id: 'rag', label: 'RAG', type: 'Concept', stage: 4, aliases: ['rag', 'retrieval-augmented', 'retrieval augmented'], props: { role: 'grounded generation' } },
  { id: 'multiagent', label: 'Multi-Agent', type: 'Concept', stage: 4, aliases: ['multi-agent', 'multi agent', 'agentic'], props: { role: 'collaborating agents' } },
  { id: 'voice', label: 'Voice AI', type: 'Concept', stage: 4, aliases: ['voice', 'speech', 'stt', 'tts'], props: { role: 'real-time conversation' } },
  { id: 'toolcalling', label: 'Tool Calling', type: 'Concept', stage: 4, aliases: ['tool calling', 'function calling'], props: { role: 'agents that act' } }
];

// [source, target, relation]
export const edges = [
  ['ravi', 'tsystems', 'WORKS_AT'],
  ['ravi', 'deere', 'WORKED_AT'],
  ['ravi', 'symbiosis', 'STUDIED_AT'],
  ['ravi', 'charusat', 'STUDIED_AT'],
  ['ravi', 'gate', 'ACHIEVED'],
  ['ravi', 'machinehack', 'ACHIEVED'],

  ['ravi', 'p_digital', 'BUILT'],
  ['ravi', 'p_aftersales', 'BUILT'],
  ['ravi', 'p_email', 'BUILT'],
  ['p_digital', 'tsystems', 'AT'],
  ['p_aftersales', 'deere', 'AT'],

  ['p_digital', 'python', 'USES'],
  ['p_digital', 'langgraph', 'USES'],
  ['p_digital', 'langchain', 'USES'],
  ['p_digital', 'neo4j', 'USES'],
  ['p_digital', 'vectordb', 'USES'],
  ['p_digital', 'elevenlabs', 'USES'],
  ['p_digital', 'docker', 'USES'],
  ['p_digital', 'gitlab', 'USES'],
  ['p_digital', 'teams', 'USES'],
  ['p_digital', 'excel', 'USES'],
  ['p_digital', 'emailint', 'USES'],

  ['p_aftersales', 'python', 'USES'],
  ['p_aftersales', 'langgraph', 'USES'],
  ['p_aftersales', 'langchain', 'USES'],
  ['p_aftersales', 'vectordb', 'USES'],
  ['p_aftersales', 'fastapi', 'USES'],

  ['p_email', 'python', 'USES'],
  ['p_email', 'langchain', 'USES'],
  ['p_email', 'openai', 'USES'],
  ['p_email', 'chromadb', 'USES'],
  ['p_email', 'fastapi', 'USES'],
  ['p_email', 'spacy', 'USES'],
  ['p_email', 'nltk', 'USES'],

  ['chromadb', 'vectordb', 'IS_A'],
  ['neo4j', 'kg', 'STORES'],
  ['kg', 'semantic', 'ENRICHED_BY'],
  ['rag', 'vectordb', 'RETRIEVES_FROM'],
  ['langgraph', 'multiagent', 'ORCHESTRATES'],
  ['elevenlabs', 'voice', 'POWERS'],
  ['p_digital', 'multiagent', 'IMPLEMENTS'],
  ['p_aftersales', 'multiagent', 'IMPLEMENTS'],
  ['p_aftersales', 'rag', 'IMPLEMENTS'],
  ['p_digital', 'kg', 'IMPLEMENTS'],
  ['p_digital', 'voice', 'IMPLEMENTS'],
  ['p_digital', 'toolcalling', 'IMPLEMENTS']
];

export const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

export const STAGES = [
  {
    title: 'People and places',
    note: 'Where I work, where I studied and what I have achieved.',
    cypher: 'MATCH (p:Person {name: "Ravikumar"})-[r]->(x)\nWHERE x:Company OR x:School OR x:Award\nRETURN p, r, x'
  },
  {
    title: 'Projects',
    note: 'The systems I built and where they were delivered.',
    cypher: 'MATCH (p:Person)-[:BUILT]->(proj:Project)\nOPTIONAL MATCH (proj)-[:AT]->(c:Company)\nRETURN p, proj, c'
  },
  {
    title: 'Technology',
    note: 'The stack behind each project.',
    cypher: 'MATCH (proj:Project)-[:USES]->(t:Tech)\nRETURN proj, t'
  },
  {
    title: 'What repeats',
    note: 'Ideas connect the tools. Dashed rings mark what is used in more than one project.',
    cypher: 'MATCH (t)<-[:USES]-(proj:Project)\nWITH t, count(proj) AS projects\nWHERE projects > 1\nRETURN t ORDER BY projects DESC'
  }
];

export function neighbors(id) {
  const out = [];
  for (const [s, t, r] of edges) {
    if (s === id) out.push({ id: t, rel: r, dir: 'out' });
    else if (t === id) out.push({ id: s, rel: r, dir: 'in' });
  }
  return out;
}

// nodes used by ≥2 projects (computed, not hard-coded)
export function sharedTech() {
  const count = {};
  for (const [s, t, r] of edges) if (r === 'USES' && byId[s].type === 'Project') count[t] = (count[t] || 0) + 1;
  return Object.entries(count)
    .filter(([, c]) => c > 1)
    .sort((a, b) => b[1] - a[1])
    .map(([id, c]) => ({ id, count: c }));
}
