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
 *   caseStudy.gallery   – { heading, items: [{ src, label, caption }] } screenshots in a browser frame
 *   caseStudy.flow      – { heading, steps: [{ title, note }] } numbered pipeline
 *   caseStudy.features  – { heading, items: [{ tag, title, body }] }
 *   caseStudy.architecture – { heading, layers: [{ label, value }] }
 *   caseStudy.code      – { heading, caption, lines: [] }
 * Optional `page` is a custom page for the project, used instead of project.html.
 * gallery.address is the text in the browser frame when there is no `live` URL.
 * Optional `live` is a deployed URL; it adds "Live Demo" buttons.
 * Optional `download` is { url, label }; it adds a download button instead.
 * Optional `oldId` keeps links to a renamed project working.
 * repo defaults to https://github.com/Shubh07-Cs/<id>.
 */
window.GITHUB_BASE = "https://github.com/Shubh07-Cs/";

window.PROJECTS = [
  {
    id: "Hospital-Information-Management-System", title: "Mercy Care HIMS", category: "web-dev", catLabel: "FULL-STACK", year: "LIVE · 2026",
    stack: "NEXT.JS 16 · REACT 19 · POSTGRESQL · TYPESCRIPT", colorHex: "#7BD0FF",
    live: "https://hims-cyan.vercel.app/login",
    desc: "Role-aware hospital information system covering the full patient journey: registration, OPD booking, consultation, IPD beds, billing and discharge.",
    page: "hims.html"
  },
  {
    id: "simpcrick8", title: "SimpCrick8", category: "web-dev", catLabel: "WEB GAME", year: "LIVE · 2026",
    stack: "REACT · VITE · CANVAS · JAVASCRIPT", colorHex: "#FFB876",
    live: "https://simpcrick8.onrender.com/",
    desc: "One-tap arcade cricket in the browser: read the delivery, time the tap, clear the rope. Quick Match, Tournament, Endless, Daily Challenge and duels with friends.",
    page: "simpcrick8.html"
  },
  {
    id: "LiveCollaborativeEditor", title: "Live Collaborative Editor", category: "web-dev", catLabel: "REAL-TIME WEB", year: "2025",
    stack: "REACT 19 · YJS · SOCKET.IO · MONACO", colorHex: "#FFB876",
    repo: "https://github.com/Shubh07-Cs/LiveColaborativeEditor", // the repo name has one "l"
    desc: "Shared code editor in the browser: open a room, send the link, and write the same file together. Conflicting edits merge on their own.",
    page: "collaborative-editor.html"
  },
  {
    id: "DocReader", title: "DocReader", category: "android", catLabel: "ANDROID", year: "V1.0 · 2026",
    stack: "KOTLIN · MUPDF · APACHE POI · ML KIT", colorHex: "#8D7FFF",
    download: { url: "https://github.com/Shubh07-Cs/DocReader/releases/latest", label: "Download APK" },
    desc: "One Android app for every document: PDF, Word, Excel, PowerPoint, e-books, comics and text, opened on the phone with no account and no upload.",
    page: "docreader.html"
  },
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
  { id: "PlotLineage", title: "PlotLineage", category: "ai-ml", catLabel: "AI / ML", year: "FEATURED", stack: "PYTHON · NLP · ENTITY MATCHING", colorHex: "#7BD0FF",
    desc: "Matches old and new Bihar land plots across historical and modern survey records—solving a unique real-world problem." },
  {
    id: "DocuLens", oldId: "BajajFin", title: "DocuLens", repo: "https://github.com/Shubh07-Cs/BajajFin", category: "ai-ml", catLabel: "AI / ML", year: "2025",
    stack: "PYTHON · FASTAPI · GEMINI · FAISS", colorHex: "#8D7FFF",
    desc: "Question-answering API for insurance policies: send a PDF or Word link with your questions, and get answers with the clauses behind them.",
    page: "doculens.html"
  },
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
  { id: "FAAS", title: "FAAS", category: "web-dev", catLabel: "WEB DEVELOPMENT", year: "2025", stack: "FACE AUTH · REACT · PYTHON", colorHex: "#00A6E0",
    desc: "Face Authentication Attendance System combining real-time facial recognition with a full-stack web portal." },
  { id: "HospitalX", title: "HospitalX", category: "web-dev", catLabel: "WEB DEVELOPMENT", year: "2024", stack: "REACT · NODE.JS · REST APIS", colorHex: "#7BD0FF",
    desc: "Full-featured hospital web application for patient appointments, department directories, and care workflows." },
  { id: "TeddyPups", title: "TeddyPups", category: "web-dev", catLabel: "WEB DEVELOPMENT", year: "2024", stack: "HTML · CSS · JAVASCRIPT", colorHex: "#00A6E0",
    desc: "Responsive pet care and adoption web platform with service booking and clean editorial product showcases." },
  { id: "GolfDraw", title: "GolfDraw", category: "web-dev", catLabel: "WEB DEVELOPMENT", year: "2024", stack: "REACT · NODE.JS · POSTGRESQL", colorHex: "#7BD0FF",
    desc: "Full-stack web application built for interactive tournament bracket management and live draw scheduling." },
  { id: "TelegramJobs", title: "TelegramJobs", category: "tools", catLabel: "AUTOMATION / TOOLS", year: "2025", stack: "PYTHON · BOT API · AUTOMATION", colorHex: "#7BD0FF",
    desc: "Automated job watcher that monitors engineering openings and dispatches filtered alerts to Telegram." },
  { id: "ExcelCRM", title: "ExcelCRM", category: "tools", catLabel: "AUTOMATION / TOOLS", year: "2025", stack: "PYTHON · CRM AGENT · AUTOMATION", colorHex: "#C6BFFF",
    desc: "Intelligent CRM automation agent that structures, updates, and queries spreadsheet customer pipelines." }
];

window.PROJECTS.forEach(function (p) {
  p.color = parseInt(p.colorHex.slice(1), 16);
  p.repo = p.repo || (window.GITHUB_BASE + p.id);
  p.cta = p.live ? { url: p.live, label: "Live Demo", live: true } : p.download ? { url: p.download.url, label: p.download.label, live: false } : null;
  p.url = p.page || "project.html?id=" + encodeURIComponent(p.id);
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
