// Single source of truth — every word on the site comes from resume.md.

export const profile = {
  name: 'Ravikumar Uchadadiya',
  title: 'AI Engineer',
  roles: ['Agentic AI', 'Multi-Agent Systems', 'LLM Engineering'],
  tagline: 'Engineering Intelligence. Building Autonomous Systems.',
  alt: 'I build intelligent AI systems that think, communicate, collaborate, and automate real-world business workflows.',
  summary: [
    'I am an AI Engineer specializing in Agentic AI, Multi-Agent Systems, Large Language Models, and enterprise AI automation.',
    'I have hands-on experience developing production-oriented intelligent applications using LangGraph, LangChain, Retrieval-Augmented Generation (RAG), Knowledge Graphs, Vector Databases, and conversational AI technologies.',
    'My professional experience includes building autonomous AI agents capable of interacting with enterprise applications, participating in Microsoft Teams meetings, communicating through voice, retrieving contextual information, and automating business workflows.',
    'I enjoy taking ownership of the complete AI engineering lifecycle, from understanding business problems and designing system architectures to development, integration, containerization, deployment, and continuous improvement.'
  ],
  philosophy:
    'AI should not be limited to generating responses. Intelligent systems should understand context, reason, interact with tools, collaborate with other agents, and complete meaningful tasks.',
  objective:
    'To continue growing as an AI Engineer by building advanced Agentic AI systems, autonomous multi-agent applications, intelligent voice assistants, and enterprise automation solutions.',
  interests: [
    'Agentic AI Engineering',
    'Autonomous AI Agents',
    'Multi-Agent Systems',
    'Enterprise AI Automation',
    'LLM Application Development',
    'Voice AI and Conversational AI',
    'Knowledge Graphs and Semantic Retrieval',
    'AI Workflow Orchestration',
    'Production AI Systems'
  ],
  contact: {
    email: 'raviuchadadiya255@gmail.com',
    phone: '+91 9898703806',
    linkedin: 'https://linkedin.com/in/ravikumaruchadadiya',
    github: 'https://github.com/Ravipatel2505',
    location: 'India'
  }
};

export const experience = [
  {
    id: 'tsystems',
    company: 'T-Systems ICT India Pvt. Ltd.',
    group: 'Deutsche Telekom Group',
    role: 'AI Engineer (Apprentice)',
    period: 'July 2026 – Present',
    location: 'Pune, India',
    current: true,
    project: 'Enterprise Digital Employees — Agentic AI Platform',
    blurb:
      'An enterprise Agentic AI platform that introduces intelligent digital employees for finance workflows. They have their own Microsoft Teams identities, join meetings, communicate through voice, retrieve enterprise knowledge, and autonomously execute business tasks.',
    bullets: [
      'Owned the full lifecycle of an enterprise Agentic AI platform.',
      'Designed multi-agent workflows using LangGraph and LangChain.',
      'Implemented tool calling to retrieve and manipulate Excel data.',
      'Enabled agents to update Excel files, share results, and handle email workflows.',
      'Implemented real-time voice interactions using Speech-to-Text and Text-to-Speech through the ElevenLabs API.',
      'Developed a knowledge layer using Neo4j Knowledge Graphs, semantic layers, and vector databases.',
      'Improved contextual information retrieval beyond conventional RAG implementations.',
      'Containerized applications using Docker and developed GitLab CICD pipelines.',
      'Delivered the application to the testing team within approximately 3–4 months.'
    ],
    impact: { value: 40, unit: 'hours / month', note: 'saved across 40 users — about one hour per user per month' },
    tech: [
      'Python', 'LangGraph', 'LangChain', 'Neo4j', 'Knowledge Graphs', 'Semantic Layer', 'Vector Databases',
      'ElevenLabs API', 'Docker', 'GitLab CICD', 'Microsoft Teams', 'Excel Automation', 'Email Integration'
    ]
  },
  {
    id: 'deere',
    company: 'John Deere Pvt. Ltd.',
    group: '',
    role: 'AIML Engineer',
    period: 'June 2025 – May 2026',
    location: '',
    current: false,
    project: 'Multi-Agent After-Sales Support System',
    blurb:
      'An Agentic AI-powered after-sales support system using a collaborative multi-agent architecture to improve technical support and issue resolution for dealers and customers.',
    bullets: [
      'Developed a multi-agent architecture using LangGraph.',
      'Implemented collaborative reasoning between autonomous AI agents.',
      'Integrated LangChain and LLM-based capabilities.',
      'Implemented Retrieval-Augmented Generation (RAG) with vector database integration.',
      'Retrieved similar historical support cases to provide relevant recommendations.',
      'Developed FastAPI backend services serving LLM-driven recommendations.',
      'Improved query resolution efficiency and dealer support turnaround.'
    ],
    impact: null,
    tech: ['Python', 'LangGraph', 'LangChain', 'LLMs', 'RAG', 'Vector Databases', 'FastAPI']
  }
];

export const projects = [
  {
    id: 'digital',
    n: '01',
    title: 'Enterprise Digital Employees',
    sub: 'Agentic AI Platform',
    category: ['Enterprise AI', 'Agentic AI', 'Multi-Agent Systems', 'Voice AI'],
    desc:
      'An enterprise digital workforce of intelligent AI agents that automate finance workflows. The agents join Microsoft Teams meetings with their own identities, speak, retrieve enterprise information, and execute business tasks.',
    caps: [
      'Multi-agent workflow orchestration',
      'Real-time voice interaction',
      'Microsoft Teams integration',
      'Knowledge Graph-based retrieval',
      'Semantic information retrieval',
      'Excel data operations',
      'Email automation',
      'Enterprise workflow automation'
    ],
    stack: ['Python', 'LangGraph', 'LangChain', 'Neo4j', 'Vector Databases', 'ElevenLabs', 'Docker', 'GitLab CICD'],
    metrics: [{ value: 40, suffix: ' hrs', label: 'saved per month across 40 users' }],
    view: {
      where: 'AI Engineer at T-Systems, Deutsche Telekom Group. July 2026 to now.',
      title: 'Digital employees for finance teams',
      lead: 'Agents with their own Microsoft Teams identities. They join meetings, speak, look things up and finish business tasks.',
      points: [
        'Multi-agent workflows in LangGraph, with tool calling over Excel and email.',
        'A Neo4j knowledge graph, semantic layer and vectors, for retrieval that goes beyond plain RAG.',
        'Real-time voice with ElevenLabs. Containerised with Docker, shipped with GitLab CI/CD, in testing within 3 to 4 months.'
      ],
      impact: ['≈40 hours', 'saved every month across 40 users'],
      code: `# simplified sketch of the supervisor pattern
def handle(request, meeting):
    plan = supervisor.plan(request)
    context = knowledge.search(plan)   # graph + vectors
    for step in plan.steps:
        tools[step.tool].run(step, context)
    voice.say(summary(plan), meeting)`
    }
  },
  {
    id: 'aftersales',
    n: '02',
    title: 'Multi-Agent After-Sales Support',
    sub: 'Agentic AI · RAG',
    category: ['Agentic AI', 'Multi-Agent Systems', 'RAG'],
    desc:
      'An intelligent after-sales technical support system where multiple specialized AI agents work together to assist dealers and customers, grounded in historical support cases via retrieval-augmented generation.',
    caps: [
      'Collaborative multi-agent reasoning',
      'LangGraph-based orchestration',
      'Historical case retrieval',
      'RAG-based knowledge retrieval',
      'Vector database integration',
      'LLM-powered recommendations',
      'FastAPI backend services'
    ],
    stack: ['Python', 'LangGraph', 'LangChain', 'LLMs', 'RAG', 'Vector Databases', 'FastAPI'],
    metrics: [{ text: 'Faster', label: 'query resolution and dealer support turnaround' }],
    view: {
      where: 'AIML Engineer at John Deere. June 2025 to May 2026.',
      title: 'After-sales support, answered by a team of agents',
      lead: 'Specialised agents reason together over past support cases and recommend fixes to dealers and customers.',
      points: [
        'A multi-agent architecture in LangGraph, with collaborative reasoning between agents.',
        'RAG over a vector database, retrieving similar historical support cases.',
        'FastAPI services that serve the LLM-driven recommendations.'
      ],
      impact: ['Faster resolution', 'of dealer and customer support queries'],
      code: `# simplified sketch
def recommend(case):
    similar = vector_db.search(case.text, k=5)
    findings = [a.review(case, similar) for a in specialists]
    return llm.compose(case, similar, findings)`
    }
  },
  {
    id: 'coldmail',
    n: '03',
    title: 'Cold Email Generation with LLMs',
    sub: 'LLM Engineering · NLP',
    category: ['LLM Engineering', 'NLP', 'Workflow Automation'],
    period: 'January 2025 – April 2025',
    desc:
      'An AI-powered application that automates personalized cold email generation: it extracts relevant information from job descriptions, retrieves matching portfolio links, and writes structured outreach emails with LLMs.',
    caps: [
      'Job description extraction',
      'Portfolio information retrieval',
      'Context-aware email generation',
      'Retrieval-augmented prompt design',
      'Automated personalized outreach'
    ],
    stack: ['Python', 'LangChain', 'OpenAI API', 'ChromaDB', 'FastAPI', 'NLTK', 'SpaCy'],
    metrics: [
      { value: 80, suffix: '%', label: 'of cold email drafting automated' },
      { value: 30, prefix: '+', suffix: '%', label: 'improvement in response rates' }
    ],
    view: {
      where: 'Personal project. January to April 2025.',
      title: 'Cold emails that write themselves',
      lead: 'Reads what a job description asks for, finds matching portfolio work and drafts a personalised email.',
      points: [
        'Extracts the key requirements from the job description.',
        'Retrieves matching portfolio links from ChromaDB.',
        'Retrieval-augmented prompts keep each email specific and structured.'
      ],
      impact: ['80%', 'of cold-email drafting automated, with 30% better response rates'],
      code: `# simplified sketch
def draft(job_description):
    need = extract(job_description)
    links = chroma.search(need, k=3)
    return llm.write_email(need, links)`
    }
  }
];

export const skills = [
  { name: 'ai_ml_genai', title: 'AI, ML & Generative AI', items: ['Artificial Intelligence', 'Machine Learning', 'Deep Learning', 'Natural Language Processing', 'Generative AI', 'Large Language Models', 'Agentic AI', 'Multi-Agent Systems', 'Conversational AI Agents'] },
  { name: 'agentic_llm_engineering', title: 'Agentic AI & LLM Engineering', items: ['LangGraph', 'LangChain', 'Agent Workflow Orchestration', 'Tool Calling', 'Function Calling', 'Context Engineering', 'Prompt Engineering', 'LLM Application Development'] },
  { name: 'retrieval_knowledge', title: 'Retrieval & Knowledge Systems', items: ['Retrieval-Augmented Generation (RAG)', 'Knowledge Graphs', 'Neo4j', 'Semantic Layer', 'Vector Databases', 'ChromaDB', 'Historical Case Retrieval'] },
  { name: 'voice_conversational', title: 'Voice & Conversational AI', items: ['Voice AI Agents', 'Speech-to-Text (STT)', 'Text-to-Speech (TTS)', 'Real-Time Voice Interaction', 'ElevenLabs API', 'Conversational AI'] },
  { name: 'languages_frameworks', title: 'Programming Languages & Frameworks', items: ['Python', 'Kotlin', 'FastAPI', 'OpenAI API'] },
  { name: 'databases', title: 'Databases', items: ['Neo4j', 'MySQL', 'Vector Databases', 'ChromaDB'] },
  { name: 'devops_deployment', title: 'DevOps & Deployment', items: ['Docker', 'GitLab CICD', 'Production Deployment', 'Application Containerization'] },
  { name: 'integrations_practices', title: 'Integrations & Engineering Practices', items: ['Microsoft Teams Integration', 'Excel Automation', 'Email Integration', 'API Integration', 'Agent Workflow Orchestration', 'Model Evaluation', 'Cross-Functional Collaboration'] }
];

export const education = [
  { degree: 'M.Tech', field: 'Artificial Intelligence & Machine Learning', school: 'Symbiosis University, Pune', done: 'May 2026', gpa: 9.01, gpaText: '9.010' },
  { degree: 'B.Tech', field: 'Computer Science', school: 'CHARUSAT University, Anand, Gujarat', done: 'May 2024', gpa: 9.231, gpaText: '9.2310' }
];

// Short, readable version of the skills for the Background section (the full list above feeds the search).
export const stackGroups = [
  { name: 'Agents and LLMs', items: ['LangGraph', 'LangChain', 'tool and function calling', 'context and prompt engineering', 'OpenAI API'] },
  { name: 'Retrieval and knowledge', items: ['RAG', 'Neo4j knowledge graphs', 'semantic layer', 'vector databases', 'ChromaDB'] },
  { name: 'Voice', items: ['speech-to-text', 'text-to-speech', 'ElevenLabs', 'real-time conversation'] },
  { name: 'Languages and backend', items: ['Python', 'Kotlin', 'FastAPI', 'MySQL'] },
  { name: 'Shipping', items: ['Docker', 'GitLab CI/CD', 'production deployment'] },
  { name: 'Integrations', items: ['Microsoft Teams', 'Excel automation', 'email'] },
  { name: 'Foundations', items: ['machine learning', 'deep learning', 'NLP', 'model evaluation'] }
];

export const achievements = [
  { key: 'GATE CS', value: '401', note: 'Qualified GATE Computer Science with a score of 401.' },
  { key: 'MachineHack', value: '#13', note: 'Secured 13th Rank in the MachineHack Emotions Prediction Hackathon.' },
  { key: 'Deep Learning', value: 'CV', note: 'Developed a deep learning model for emotion classification from facial image data.' },
  { key: 'Enterprise AI', value: 'Prod', note: 'Gained hands-on experience developing enterprise AI applications and production-oriented Agentic AI systems.' }
];

export const strengths = [
  'End-to-end AI application development',
  'Agentic AI architecture and orchestration',
  'Problem-solving and technical troubleshooting',
  'Building practical enterprise AI solutions',
  'Integrating LLMs with external tools and enterprise systems',
  'Working with structured and unstructured knowledge',
  'Application deployment and automation',
  'Taking ownership of technical projects',
  'Cross-functional collaboration'
];
