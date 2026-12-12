/*
 * Single source of truth for every project.
 * The home page (index.html) builds the 3D staircase from this list,
 * and project.html?id=<id> renders any project with one template.
 *
 * Required fields: id, title, category, catLabel, year, stack, colorHex, desc.
 * Optional `caseStudy` adds the long-form sections; leave it out and the
 * page shows the hero, stack and GitHub link only.
 *   caseStudy.summary   – longer intro under the title
 *   caseStudy.meta      – [{ label, value }] strip under the hero
 *   caseStudy.challenge – { heading, paragraphs: [] }
 *   caseStudy.sample    – { heading, query, answer, citations: [{ source, detail }] }
 *   caseStudy.lab       – { heading, caption } shows the interactive shader sandbox
 *   caseStudy.metrics   – [{ label, value, note }]
 * repo defaults to https://github.com/Shubh07-Cs/<id>.
 */
window.GITHUB_BASE = "https://github.com/Shubh07-Cs/";

window.PROJECTS = [
  {
    id: "IndianLawAI", title: "IndianLawAI", category: "ai-ml", catLabel: "AI / ML", year: "FLAGSHIP",
    stack: "PYTHON · RAG · CHROMADB · LLMS", colorHex: "#C6BFFF",
    desc: "ChatGPT-like assistant for Indian law powered by RAG pipelines, ChromaDB embeddings, and citation-grounded statutory retrieval.",
    caseStudy: {
      summary: "A ChatGPT-style AI legal assistant for Indian law powered by Retrieval-Augmented Generation (RAG), ChromaDB vector embeddings, and citation-grounded statutory retrieval.",
      meta: [
        { label: "Role", value: "AI Engineer & Architect" },
        { label: "Pipeline", value: "ChromaDB · Sentence Transformers" },
        { label: "Grounding", value: "Citation-Verified Statutes" }
      ],
      challenge: {
        heading: "Eliminating Hallucinations in Legal Retrieval",
        paragraphs: [
          "General-purpose LLMs frequently fabricate section numbers or conflate repealed IPC/CrPC statutes with updated Bharatiya Nyaya Sanhita provisions, making raw prompting unusable for legal research.",
          "IndianLawAI chunks Indian statutory acts and landmark judgments into dense semantic embeddings inside ChromaDB, retrieving exact statutory clauses before synthesis so every response cites verifiable legal text."
        ]
      },
      sample: {
        heading: "What IndianLawAI Actually Outputs",
        query: "What is the punishment for theft under the Bharatiya Nyaya Sanhita (BNS), 2023 compared to IPC Section 379?",
        answer: "Under Section 303(2) of the Bharatiya Nyaya Sanhita, 2023, theft carries imprisonment up to three years, a fine, or both. For a first-time conviction where stolen property is valued under ₹5,000 and is restored or compensated, courts may impose community service instead of incarceration—an option absent from Section 379 of the repealed Indian Penal Code, 1860.",
        citations: [
          { source: "Bharatiya Nyaya Sanhita, 2023", detail: "Chapter XVII, Section 303(2) — Punishment for theft & community service proviso" },
          { source: "Indian Penal Code, 1860 (Repealed)", detail: "Section 379 — Baseline 3-year imprisonment / fine statutory reference" }
        ]
      },
      lab: { heading: "Interactive Embedding Topology", caption: "Vector Manifold Visualizer" },
      metrics: [
        { label: "Retrieval Engine", value: "RAG", note: "ChromaDB semantic vector store with top-k statutory context." },
        { label: "Embedding Dims", value: "768", note: "Sentence-Transformer dense vectors for legal clauses." },
        { label: "Citation Presence", value: "100%", note: "All 50 test queries included at least one retrieved statutory citation (measures citation presence, not legal accuracy)." }
      ]
    }
  },
  { id: "BajajFin", title: "BajajFin", category: "ai-ml", catLabel: "AI / ML", year: "2025", stack: "LLMS · SEMANTIC SEARCH · EMBEDDINGS", colorHex: "#8D7FFF",
    desc: "LLM semantic search system engineered for financial document retrieval and high-precision query ranking." },
  { id: "PlotLineage", title: "PlotLineage", category: "ai-ml", catLabel: "AI / ML", year: "FEATURED", stack: "PYTHON · NLP · ENTITY MATCHING", colorHex: "#7BD0FF",
    desc: "Matches old and new Bihar land plots across historical and modern survey records—solving a unique real-world problem." },
  { id: "HiverAISupportAgent", title: "HiverAISupportAgent", category: "ai-ml", catLabel: "AI / ML", year: "2025", stack: "ANTHROPIC API · MULTI-AGENT · PYTHON", colorHex: "#C6BFFF",
    desc: "AI customer support agent capable of ticket triage, context-aware drafting, and automated resolution routing." },
  { id: "AI-Dungeon-Master", title: "AI Dungeon Master", category: "ai-ml", catLabel: "AI / ML", year: "2025", stack: "LLMS · NARRATIVE STATE · PYTHON", colorHex: "#8D7FFF",
    desc: "AI-powered interactive tabletop RPG engine with dynamic world-state memory and adaptive storytelling." },
  { id: "Meeting-Assistant", title: "Meeting Assistant", category: "ai-ml", catLabel: "AI / ML", year: "2025", stack: "ASR · LLMS · REAL-TIME", colorHex: "#7BD0FF",
    desc: "Live call transcripts paired with real-time AI talking-point suggestions and action-item extraction." },
  { id: "multi-agent-debate", title: "multi-agent-debate", category: "ai-ml", catLabel: "AI / ML", year: "2025", stack: "MULTI-AGENT · LLMS · PYTHON", colorHex: "#C6BFFF",
    desc: "Multi-agent framework where specialized AI agents debate each other to synthesize higher-accuracy reasoning." },
  { id: "Zetheta", title: "Zetheta", category: "ds", catLabel: "DATA SCIENCE", year: "2025", stack: "ARIMA · PROPHET · LSTM · XGBOOST", colorHex: "#FFB876",
    desc: "Time-series forecasting system combining ARIMA, Prophet, LSTM, and XGBoost into an optimized ensemble." },
  { id: "LoanRiskSnap", title: "LoanRiskSnap", category: "ds", catLabel: "DATA SCIENCE", year: "2024", stack: "SQL · PYTHON · RISK MODELING", colorHex: "#FFB876",
    desc: "End-to-end loan risk analysis pipeline built with SQL feature extraction and Python predictive scoring." },
  { id: "Sales-Dashboard-KS-AI", title: "Sales Dashboard (KS AI)", category: "ds", catLabel: "DATA SCIENCE", year: "2024", stack: "POWER BI · SQL · ANALYTICS", colorHex: "#FFB876",
    desc: "Interactive Power BI dashboard tracking revenue cohorts, regional velocity, and executive sales KPIs." },
  { id: "Heart-Disease-Prediction", title: "Heart Disease Prediction", category: "ds", catLabel: "DATA SCIENCE", year: "2024", stack: "PYTHON · SCIKIT-LEARN · ML", colorHex: "#FFB876",
    desc: "Supervised machine learning classification model predicting cardiovascular risk from clinical indicators." },
  { id: "LiveCollaborativeEditor", title: "LiveCollaborativeEditor", category: "web-dev", catLabel: "WEB DEVELOPMENT", year: "2025", stack: "REACT · NODE.JS · SOCKET.IO", colorHex: "#7BD0FF",
    desc: "Real-time collaborative editor enabling simultaneous multi-cursor editing for two users over WebSockets." },
  { id: "FAAS", title: "FAAS", category: "web-dev", catLabel: "WEB DEVELOPMENT", year: "2025", stack: "FACE AUTH · REACT · PYTHON", colorHex: "#00A6E0",
    desc: "Face Authentication Attendance System combining real-time facial recognition with a full-stack web portal." },
  { id: "HospitalX", title: "HospitalX", category: "web-dev", catLabel: "WEB DEVELOPMENT", year: "2024", stack: "REACT · NODE.JS · REST APIS", colorHex: "#7BD0FF",
    desc: "Full-featured hospital web application for patient appointments, department directories, and care workflows." },
  { id: "TeddyPups", title: "TeddyPups", category: "web-dev", catLabel: "WEB DEVELOPMENT", year: "2024", stack: "HTML · CSS · JAVASCRIPT", colorHex: "#00A6E0",
    desc: "Responsive pet care and adoption web platform with service booking and clean editorial product showcases." },
  { id: "simpcrick8", title: "simpcrick8", category: "web-dev", catLabel: "WEB DEVELOPMENT", year: "2024", stack: "MONGODB · EXPRESS · REACT · NODE", colorHex: "#C6BFFF",
    desc: "Full-stack MERN cricket game featuring live match state, player statistics, and interactive gameplay." },
  { id: "GolfDraw", title: "GolfDraw", category: "web-dev", catLabel: "WEB DEVELOPMENT", year: "2024", stack: "REACT · NODE.JS · POSTGRESQL", colorHex: "#7BD0FF",
    desc: "Full-stack web application built for interactive tournament bracket management and live draw scheduling." },
  { id: "DocReader", title: "DocReader", category: "android", catLabel: "ANDROID", year: "2024", stack: "JAVA · ANDROID SDK", colorHex: "#8D7FFF",
    desc: "Native Android universal document reader engineered to open and render all kinds of documents cleanly." },
  { id: "TelegramJobs", title: "TelegramJobs", category: "tools", catLabel: "AUTOMATION / TOOLS", year: "2025", stack: "PYTHON · BOT API · AUTOMATION", colorHex: "#7BD0FF",
    desc: "Automated job watcher that monitors engineering openings and dispatches filtered alerts to Telegram." },
  { id: "ExcelCRM", title: "ExcelCRM", category: "tools", catLabel: "AUTOMATION / TOOLS", year: "2025", stack: "PYTHON · CRM AGENT · AUTOMATION", colorHex: "#C6BFFF",
    desc: "Intelligent CRM automation agent that structures, updates, and queries spreadsheet customer pipelines." }
];

window.PROJECTS.forEach(function (p) {
  p.color = parseInt(p.colorHex.slice(1), 16);
  p.repo = p.repo || (window.GITHUB_BASE + p.id);
  p.url = "project.html?id=" + encodeURIComponent(p.id);
});

window.escapeHtml = function (s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
};

// Loads three.js once the page has painted, then runs `done`. If it can't load, the page stays 2D.
window.loadThree = function (done) {
  requestAnimationFrame(function () {
    setTimeout(function () {
      var s = document.createElement("script");
      s.src = "assets/vendor/three-r128.min.js"; // same path as the preload link in each page
      s.onload = done;
      document.head.appendChild(s);
    }, 0);
  });
};
