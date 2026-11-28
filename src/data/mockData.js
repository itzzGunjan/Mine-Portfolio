export const personalInfo = {
  name: "Gunjan Kumar",
  roleTitle: "Software Engineer · AI",
  tagline: "Building and evaluating AI systems that hold up in production.",
  contact: {
    email: "kumargunjan14062004@gmail.com",
    github: "github.com/itzzGunjan",
    linkedin: "linkedin.com/in/gunjan-kumar-020128258",
  },
  location: "Gurugram, India",
};

export const skills = {
  Languages: ["Python", "Go", "TypeScript", "Java", "JavaScript", "SQL", "Bash"],
  "AI & LLMs": ["LLM Evaluation", "LLM-as-a-Judge", "AI Agents", "Tool Calling", "MCP", "RAG", "Hybrid Search", "LoRA Fine-tuning", "Prompt Engineering"],
  "Backend & Infra": ["FastAPI", "REST APIs", "Redis", "Docker", "Docker Compose", "AWS EC2", "Prometheus", "Linux"],
  "ML & Data": ["Apple MLX", "LangChain", "ChromaDB", "Scikit-learn", "Pandas"],
  Testing: ["pytest", "Vitest", "Go testing", "k6", "CI/CD"],
};

export const experience = [
  {
    role: "Software Engineer",
    company: "Ethara AI",
    type: "Full-time",
    period: "May 2026 - Present",
    current: true,
    location: "Gurugram, Haryana, India",
    mode: "On-site",
    summary: "Building evaluation infrastructure for frontier LLM agents: an MCP task harness, simulated business systems, a model bridge and automated quality control, used to create and grade hard, verifiable benchmark tasks.",
    stats: [
      { value: "30+", label: "Multi-step agent tasks authored" },
      { value: "7", label: "Simulated MCP services" },
      { value: "~30", label: "Automated QC checks" },
      { value: "1.0 / 0.0", label: "Calibration gates per task" }
    ],
    highlights: [
      {
        title: "Built an end-to-end MCP evaluation harness",
        detail: "Builds each task as a Docker Compose stack (agent plus simulated MCP servers), runs model trials and grades them with a hybrid pytest + LLM-as-a-judge scorer, packaging deliverables with content checksums for reproducibility."
      },
      {
        title: "Added calibration gates and trial classification",
        detail: "A reference solution must score 1.0 and an empty run 0.0 on a fresh build before any model run; errored, guard-tripped and clean trials are separated so only valid runs ship. Moved grading to a new benchmark runner with a weighted-rubric compiler and validator."
      },
      {
        title: "Built a model bridge for sandboxed agents",
        detail: "A Messages-API-compatible service with OAuth token refresh, health checks, request logging and automatic restart-and-retry on auth or rate-limit failures, so agents in containers never handle raw credentials."
      },
      {
        title: "Built and extended simulated MCP services",
        detail: "Mail, chat, wiki, spreadsheets, CRM, accounting and HR, each with seeded data, stage-triggered changes, pagination and realistic failure behaviour; fixed server bugs that caused agent tool-call failures."
      },
      {
        title: "Authored 30+ hard, verifiable agent tasks",
        detail: "Multi-step tasks built around fair traps (conflicting sources, look-alike entities, rules inside documents), graded by deterministic end-state tests plus rubric criteria, with negative-weight guards for unsafe actions."
      },
      {
        title: "Built a unified QC tool and probed graders adversarially",
        detail: "About 30 automated checks for structure, grader integrity, scoring consistency and stale checksums; adversarial probing removed false passes and false fails. Ran the pipeline on AWS EC2 and macOS with automated environment checks."
      }
    ],
    stack: ["Python", "Docker Compose", "MCP", "pytest", "LLM-as-a-Judge", "OAuth", "AWS EC2", "Bash"]
  }
];

const gh = (repo) => `https://github.com/itzzGunjan/${repo}`;

// "Latest commits" section: public repositories fetched live from GitHub, most
// recently committed first. Anything pushed to GitHub shows up automatically.
export const githubFeed = {
  username: "itzzGunjan",
  max: 6,
  // Never show these (case-insensitive repo names), e.g. work or practice repos.
  exclude: ["Ethara-ti", "ETHARA-", "trial"],
  // Set to a topic such as "portfolio" to show only repos tagged with it on GitHub.
  topic: null,
  // Every public repository becomes a project card automatically (newest first);
  // projects described below keep their full case study. false = only the ones below.
  autoProjects: true,
};

export const projects = [
  {
    id: "jobpilot",
    category: "Automation",
    year: "2026",
    title: "jobpilot",
    subtitle: "Job-Application Automation, No AI Subscription",
    description: "Finds jobs that match your resume across Naukri, LinkedIn, Glassdoor, big-tech career sites and company career pages, scores each one, and applies for you in your own browser. It answers screening questions from your profile, never guesses the rest, and always asks before applying to top-tier companies.",
    problem: "Applying on job sites is slow and repetitive: the same searches, the same Apply clicks and the same questions about notice period, CTC and years of experience. Most auto-apply tools spray applications or need paid AI subscriptions.",
    solution: "A rule-based matcher reads skills from the resume and scores every job on skills, title, experience and location. Playwright drives the user's own Chrome with a saved login to apply at a polite pace. A web app adds accounts, a private workspace per person, approvals for top-tier companies and a daily autopilot.",
    highlights: [
      "Searches 9 sources: Naukri (the site's own JSON), LinkedIn, Glassdoor, Google, Amazon and Microsoft careers, and Greenhouse, Lever, Ashby and SmartRecruiters job-board APIs",
      "One run found 6,171 jobs and scored 270 as strong matches; jobs abroad, senior roles and far-off experience ranges are rejected with a reason",
      "Applies on Naukri by answering the screening chatbot from the profile; unknown questions are never guessed but marked \"needs you\"",
      "Top-tier companies (FAANG and more) are never applied to without the user's OK, enforced on every apply path and on unattended daily runs",
      "Multi-user web app with Google or email sign-in, a private workspace per account, onboarding with resume upload and per-account daily scheduling",
      "74 tests, including headless-Chrome runs of the apply flows against simulated Naukri and Greenhouse pages; works on macOS and Windows"
    ],
    features: [
      "Rule-based resume matching, no paid AI",
      "Naukri auto-apply with screening answers",
      "ATS form filling (Greenhouse, Lever, Ashby)",
      "Ask-first safeguard for top-tier companies",
      "Google OAuth and email accounts",
      "Private workspace per person",
      "Daily autopilot (Task Scheduler / launchd)",
      "Read-only public demo with sample data"
    ],
    workflow: [
      "Read skills from the resume PDF with a vocabulary of about 90 skills and aliases",
      "Search every source for jobs posted in the last 7 days",
      "Score each job out of 100 and reject the ones that clearly don't fit",
      "Ask the user before any top-tier company",
      "Apply in the user's own Chrome, answering what it can and flagging the rest"
    ],
    techStack: ["Python", "Playwright", "FastAPI", "SQLite", "OAuth 2.0", "pydantic", "Docker"],
    deployment: { runtime: "local app + read-only demo", platforms: "macOS · Windows" },
    github: gh("jobpilot"),
    image: "/images/jobpilot-cover.svg",
    gallery: ["/images/jobpilot-cover.svg", "/images/jobpilot-dashboard.png", "/images/jobpilot-jobs.png", "/images/jobpilot-flow.svg", "/images/jobpilot-login.png"]
  },
  {
    id: "agentic-rag",
    category: "AI Engineering",
    year: "2026",
    title: "agentic-rag",
    subtitle: "Agentic RAG with Verified Citations",
    description: "A retrieval-augmented generation system in which Claude decides what to search, retrieves with hybrid BM25 + embedding search, and answers with citations that point at the exact supporting sentence. Every retrieval stage is measured on the BEIR SciFact benchmark.",
    problem: "Most RAG systems stack techniques (embeddings, rerankers, chunking tricks) without measuring them, then answer without showing where each claim came from.",
    solution: "Build the pipeline stage by stage and benchmark each one: BM25 and dense retrieval fused with Reciprocal Rank Fusion, an optional cross-encoder, contextual chunk enrichment, and an agent that returns search results as citable blocks, one sentence per block.",
    highlights: [
      "Hybrid retrieval scored 0.728 nDCG@10 on BEIR SciFact (300 queries, 5,183 papers), ahead of BM25 (0.685) and dense alone (0.721); Recall@100 96.8%",
      "Baselines match published numbers (BM25 ~0.665 in BEIR, bge-small ~0.72 on MTEB), so the evaluation can be trusted",
      "Found that an MS MARCO cross-encoder lowered nDCG@10 by 2.4 points and was ~220× slower, so reranking ships opt-in instead of by default",
      "Sentence-level citations via Claude search_result blocks; contextual retrieval with prompt caching for multi-chunk documents",
      "Retrieval runs fully offline with local ONNX models; 22 tests with a scripted Claude client and no model downloads"
    ],
    features: [
      "Hybrid search: BM25 + dense embeddings with RRF",
      "Optional cross-encoder reranking",
      "Contextual retrieval with prompt caching",
      "Agentic multi-search with a search cap",
      "Sentence-level citations",
      "BEIR retrieval benchmark (nDCG, recall, MRR)",
      "LLM-judged faithfulness and citation precision",
      "FastAPI service and CLI for your own documents"
    ],
    workflow: [
      "Documents are split into sentence-aware, overlapping chunks",
      "Optionally, Claude writes context that situates each chunk in its document",
      "BM25 and embedding search run in parallel and are fused with RRF",
      "Claude searches as many times as it needs, up to a cap",
      "The answer cites the exact sentences it relied on"
    ],
    techStack: ["Python", "Anthropic API", "BM25", "bge-small (ONNX)", "fastembed", "FastAPI", "BEIR"],
    deployment: { runtime: "FastAPI + CLI", retrieval: "local ONNX" },
    github: gh("agentic-rag"),
    image: "/images/agentic-rag-cover.svg",
    gallery: ["/images/agentic-rag-cover.svg", "/images/agentic-rag-results.svg"]
  },
  {
    id: "docchat",
    category: "Full Stack",
    year: "2026",
    title: "DocChat",
    subtitle: "Chat with your PDFs, full-stack RAG",
    description: "A full-stack RAG web app: upload PDFs, ask questions, and get answers that stream in live, where every [n] opens the exact page and highlighted sentence it came from. It runs on Claude, a free local Ollama model, or a no-model demo mode.",
    problem: "Chat-with-PDF tools often give fluent answers with no way to check them, and most demos stop at a notebook instead of a usable product.",
    solution: "A FastAPI backend with page-aware ingestion, hybrid BM25 + embedding search and SQLite storage, streaming answers over server-sent events to a React frontend whose citation chips open the cited page with the supporting sentences highlighted.",
    highlights: [
      "Clickable citations: highlighted cited sentences plus an embedded PDF viewer opened at the cited page",
      "Three interchangeable answer engines behind one event stream: Claude (search_result citations), Ollama (free, local) and an extractive demo mode",
      "Follow-up questions rewritten into standalone search queries from the conversation history",
      "Embeddings stored in SQLite, so restarts never re-embed; chats persist with shareable ?c= links",
      "18 backend tests (generated multi-page PDFs, full SSE flow, scripted Claude stream, mocked Ollama), Vitest SSE parser tests, Docker build"
    ],
    features: [
      "Drag-and-drop PDF, Markdown and text upload",
      "Page-aware, sentence-aware chunking",
      "Hybrid search with RRF",
      "Streaming answers with stop button",
      "Citation chips and source panel",
      "Search scoped to selected documents",
      "Chat history and shareable links",
      "Responsive, light and dark UI"
    ],
    workflow: [
      "Upload: pypdf extracts each page; text is chunked by sentence within the page",
      "Chunks are embedded locally and stored in SQLite with their vectors",
      "A question (or rewritten follow-up) runs BM25 and embedding search, fused with RRF",
      "The answer engine streams text and citations over server-sent events",
      "Clicking [n] shows the passage with cited sentences highlighted and the PDF page"
    ],
    techStack: ["React", "TypeScript", "Tailwind CSS", "FastAPI", "SQLite", "Anthropic API", "Ollama", "Docker"],
    deployment: { app: "Docker", stack: "FastAPI + React" },
    github: gh("docchat"),
    image: "/images/docchat-ui.png",
    gallery: ["/images/docchat-ui.png", "/images/docchat-flow.svg"]
  },
  {
    id: "mcp-evalkit",
    category: "AI Engineering",
    year: "2026",
    title: "mcp-evalkit",
    subtitle: "LLM Agent Evaluation Harness",
    description: "An open-source harness that benchmarks LLM agents on realistic, multi-step tool-calling tasks over the Model Context Protocol and grades what they actually did to a simulated company.",
    problem: "Single-turn benchmarks miss how agents really fail: acting on the wrong customer, following an outdated policy, stopping after the first page of results or taking an unsafe action.",
    solution: "Drop the agent into a small simulated company (mailbox, CRM and wiki MCP servers), then grade the final world state with pytest checks and an LLM-as-a-judge rubric. Negative-weight guards penalise unsafe actions.",
    highlights: [
      "4 benchmark tasks with fair traps: look-alike accounts, a superseded policy on page 2 of the inbox, an exactly-30-days boundary and a customer claim that contradicts the CRM",
      "Calibration gates: every task's reference solution scores 1.0 and doing nothing scores 0.0, through the same loop, servers and graders a model uses",
      "Model-agnostic: Claude, OpenAI and local models via Ollama",
      "MCP servers can run in Docker with no network, a read-only filesystem and dropped capabilities",
      "43 tests, including calibration of every task, plus reports with pass@k, pass^k, guard-trip rate and cost"
    ],
    features: [
      "Simulated mail, CRM and wiki MCP servers",
      "Hybrid pytest + LLM-judge grading",
      "Guard checks for unsafe actions",
      "Reference / no-op calibration",
      "Docker sandbox for tool servers",
      "Errored vs guard-tripped vs clean trial classification",
      "Checksummed, reproducible run manifests",
      "HTML and Markdown leaderboard reports"
    ],
    workflow: [
      "A fresh copy of the task's world is seeded for every trial",
      "MCP servers start locally or in a network-isolated container",
      "The model works through namespaced tools until it finishes",
      "pytest checks grade the end state; the judge grades the rubric",
      "Scores, transcripts and a checksummed manifest are written per run"
    ],
    techStack: ["Python", "MCP", "Anthropic API", "OpenAI API", "pytest", "Docker", "Pydantic"],
    deployment: { runtime: "Python CLI", sandbox: "Docker" },
    github: gh("mcp-evalkit"),
    image: "/images/mcp-evalkit-cover.svg",
    gallery: ["/images/mcp-evalkit-cover.svg", "/images/mcp-evalkit-calibration.svg"]
  },
  {
    id: "sql-lora",
    category: "Machine Learning",
    year: "2026",
    title: "sql-lora",
    subtitle: "LoRA Fine-tuning for Text-to-SQL",
    description: "Fine-tuned a 0.5B open model for Text-to-SQL on a laptop with LoRA, raising execution accuracy on 500 held-out questions from 59.4% to 84.0%.",
    problem: "Small open models are cheap enough to run anywhere but make mistakes on structured tasks, and string-match metrics hide whether generated SQL is actually right.",
    solution: "LoRA-tune Qwen2.5-0.5B with Apple MLX and score with test-suite execution accuracy: every prediction must return the same results as the gold query on three randomly populated SQLite databases.",
    highlights: [
      "Execution accuracy 59.4% → 84.0% (+24.6 points, 95% CI +20.0 to +29.2, McNemar p = 4e-24)",
      "About 8 minutes of training on an M1 Pro; 2.9M trainable parameters (0.59% of the model)",
      "Evaluator validated first: catches 477/478 queries with the WHERE clause removed and 51/51 COUNT→SUM swaps",
      "Case-insensitive scoring separates learned dataset conventions from real gains (71.6% → 84.8%)",
      "Honest error analysis of the remaining 80 failures; the test set was never used to pick a checkpoint"
    ],
    features: [
      "Deduplicated, validated data splits",
      "Test-suite execution accuracy with literal-seeded databases",
      "Strict and case-insensitive scoring",
      "Paired significance tests and bootstrap CIs",
      "Per-query-type breakdown",
      "MLX batch decoding"
    ],
    techStack: ["Python", "Apple MLX", "LoRA", "Qwen2.5", "SQLite", "sqlglot", "Hugging Face Datasets"],
    deployment: { runtime: "Apple Silicon", framework: "MLX" },
    github: gh("sql-lora"),
    image: "/images/sql-lora-cover.svg",
    gallery: ["/images/sql-lora-cover.svg", "/images/sql-lora-breakdown.svg"]
  },
  {
    id: "llm-gateway",
    category: "Backend",
    year: "2026",
    title: "llm-gateway",
    subtitle: "High-performance LLM Gateway in Go",
    description: "One endpoint in front of Claude, OpenAI and local models, with per-team keys, Redis-backed rate limits and budgets, retries, fallback, circuit breaking, caching, streaming and Prometheus metrics.",
    problem: "Teams adopting LLMs end up with provider keys scattered across services, no per-team limits or spend tracking, outages that take features down and no visibility into latency or cost.",
    solution: "A Go gateway that existing Anthropic and OpenAI SDKs use unchanged (just a new base URL), enforcing limits and budgets in Redis, failing over between upstreams and metering every token, including streamed ones.",
    highlights: [
      "+0.9 ms p50 / +5.2 ms p99 overhead at 500 rps, measured with k6 against a direct baseline",
      "0 errors across 55,000 requests at up to 2,000 rps on a laptop",
      "With the primary upstream failing 100%, 10/10 requests succeeded via the backup and the circuit breaker opened",
      "Atomic token buckets in Redis (Lua) so limits hold across replicas; tokens-per-minute debited after each response",
      "42 tests with the race detector, including proxy integration tests against fake upstreams"
    ],
    features: [
      "Anthropic and OpenAI-compatible endpoints",
      "Hashed virtual keys with model allow-lists",
      "Requests/min and tokens/min limits",
      "Monthly USD budgets",
      "Retries, fallback and circuit breaker",
      "Exact-match response cache",
      "SSE streaming with usage metering",
      "Prometheus metrics and Grafana dashboard"
    ],
    workflow: [
      "Authenticate the gateway key and check its monthly budget",
      "Apply request and token rate limits in Redis",
      "Serve deterministic requests from cache when possible",
      "Forward with retries, backoff, fallback and circuit breaking",
      "Relay the (streamed) response and meter tokens and cost"
    ],
    techStack: ["Go", "Redis", "Prometheus", "Grafana", "Docker Compose", "k6"],
    deployment: { runtime: "Docker", state: "Redis" },
    github: gh("llm-gateway"),
    image: "/images/llm-gateway-cover.svg",
    gallery: ["/images/llm-gateway-cover.svg", "/images/llm-gateway-latency.svg"]
  },
  {
    id: "ai-pr-reviewer",
    category: "Automation",
    year: "2026",
    title: "ai-pr-reviewer",
    subtitle: "AI Code Review GitHub Action",
    description: "A GitHub Action that reviews every pull request with Claude and posts line-anchored comments with one-click fix suggestions, a risk summary, a risk label and an optional merge gate.",
    problem: "AI review bots often post one long comment, flag style nits or attach comments to the wrong line, so teams learn to ignore them.",
    solution: "Show the model an annotated diff with exact line numbers, ask for structured findings, then verify every finding against the diff hunks before posting. Later pushes are reviewed incrementally.",
    highlights: [
      "Every inline comment is verified to sit inside a diff hunk; anything else moves to the summary",
      "Incremental reviews of new commits, with a full review after a force-push",
      "Seeded-bug benchmark (SQL injection, disabled JWT checks, a Go lock leak and more) measures recall and precision",
      "52 tests, including end-to-end runs of the bundled action against a mock GitHub and Anthropic API",
      "Treats PR content as untrusted input; /ai-review re-runs accepted only from collaborators"
    ],
    features: [
      "Diff-anchored inline comments",
      "GitHub suggestion blocks",
      "Risk summary and label",
      "Severity threshold and merge gate",
      "Incremental reviews",
      "Local CLI for reviewing a branch"
    ],
    techStack: ["TypeScript", "GitHub Actions", "Anthropic API", "Zod", "Octokit", "Vitest", "esbuild"],
    deployment: { runtime: "GitHub Actions" },
    github: gh("ai-pr-reviewer"),
    image: "/images/ai-pr-reviewer-cover.svg",
    gallery: ["/images/ai-pr-reviewer-cover.svg", "/images/ai-pr-reviewer-flow.svg"]
  },
  {
    id: "multiagent-research-agent",
    category: "AI Engineering",
    title: "Multi-Agent Research Agent",
    subtitle: "Agents + Retrieval-Augmented Generation",
    description: "A research assistant that combines multiple LLM agents with a retrieval-augmented generation pipeline to answer questions grounded in source documents.",
    features: [
      "Multi-agent orchestration",
      "RAG pipeline for grounded answers",
      "Web front end"
    ],
    techStack: ["Python", "LLM Agents", "RAG", "Flask"],
    github: gh("MultiAgent-Research-Agent"),
    image: "/images/research-agent-cover.svg"
  },
  {
    id: "precision-crop",
    category: "Machine Learning",
    title: "Precision Crop Recommender",
    subtitle: "ML for Smart Farming",
    description: "A smart-farming web app that recommends crops and fertilizers from soil nutrients and weather conditions.",
    problem: "Farmers often choose crops and fertilizers without accounting for soil composition and local conditions.",
    solution: "K-nearest-neighbour models trained on nitrogen, phosphorus, potassium, temperature, humidity, pH and rainfall, served through a FastAPI app with a web interface.",
    highlights: [
      "97.5% accuracy for crop recommendation",
      "95.8% accuracy for fertilizer prediction (MinMax-scaled features)"
    ],
    features: [
      "Crop recommendation",
      "Fertilizer prediction",
      "FastAPI backend with web UI"
    ],
    techStack: ["Python", "FastAPI", "Scikit-learn", "Pandas", "NumPy"],
    github: gh("Machine-Learning-System-for-Precision-Crop"),
    image: "/images/precision-crop-cover.svg"
  }
];

export const hackathons = [
  {
    year: "",
    title: "Smart India Hackathon",
    tag: "Intra-college finalist",
    description: "Reached the intra-college finals with a machine-learning solution built in Python."
  }
];

export const education = [
  {
    institution: "Galgotias College of Engineering and Technology, Greater Noida",
    degree: "B.Tech, Computer Science and Design",
    score: "CGPA: 7.29",
    period: "2022 - 2026"
  },
  {
    institution: "CBSE",
    degree: "Class XII",
    score: "70%",
    period: "2021"
  },
  {
    institution: "CBSE",
    degree: "Class X",
    score: "79.2%",
    period: "2019"
  }
];
