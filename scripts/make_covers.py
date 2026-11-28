"""Generates the project cover and gallery SVGs in public/images/ (run once; edit the
data here and re-run to update)."""

from pathlib import Path
from xml.sax.saxutils import escape

OUT = Path(__file__).resolve().parent.parent / "public" / "images"
W, H = 1200, 800
INK, PAPER, MUTED = "#15130f", "#f3efe6", "#9c958a"
ACCENT = {"terracotta": "#C76A4A", "sage": "#8A9A8B", "sand": "#A9846A", "steel": "#6F8AA3"}
FONT = "font-family=\"Inter, 'Helvetica Neue', Arial, sans-serif\""
MONO = "font-family=\"'JetBrains Mono', Menlo, monospace\""


def frame(accent: str, eyebrow: str, title: str, body: str) -> str:
    c = ACCENT[accent]
    return f"""<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g" cx="80%" cy="10%" r="80%">
      <stop offset="0%" stop-color="{c}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="{c}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="{PAPER}" stroke-opacity="0.05"/>
    </pattern>
  </defs>
  <rect width="{W}" height="{H}" fill="{INK}"/>
  <rect width="{W}" height="{H}" fill="url(#grid)"/>
  <rect width="{W}" height="{H}" fill="url(#g)"/>
  <text x="80" y="110" {MONO} font-size="22" letter-spacing="4" fill="{c}">{escape(eyebrow)}</text>
  <text x="80" y="180" {FONT} font-size="58" font-weight="700" fill="{PAPER}">{escape(title)}</text>
{body}
</svg>
"""


def box(x, y, w, h, label, sub="", accent="sage", filled=False):
    c = ACCENT[accent]
    fill = c if filled else "none"
    tcol = INK if filled else PAPER
    s = (f'  <rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="{fill}" '
         f'fill-opacity="{0.9 if filled else 0}" stroke="{c}" stroke-width="2"/>\n'
         f'  <text x="{x + w / 2}" y="{y + h / 2 + (-6 if sub else 8)}" text-anchor="middle" {FONT} '
         f'font-size="24" font-weight="600" fill="{tcol}">{escape(label)}</text>\n')
    if sub:
        s += (f'  <text x="{x + w / 2}" y="{y + h / 2 + 24}" text-anchor="middle" {MONO} font-size="16" '
              f'fill="{tcol}" fill-opacity="0.7">{escape(sub)}</text>\n')
    return s


def arrow(x1, y1, x2, y2):
    return (f'  <line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{MUTED}" stroke-width="2" '
            f'marker-end="url(#a)"/>\n')


ARROW_DEF = (f'  <defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" '
             f'markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" fill="{MUTED}"/></marker></defs>\n')


def table(x, y, headers, rows, widths, accent):
    c = ACCENT[accent]
    s, cx = "", x
    for hdr, w in zip(headers, widths):
        s += f'  <text x="{cx}" y="{y}" {MONO} font-size="18" letter-spacing="2" fill="{MUTED}">{escape(hdr)}</text>\n'
        cx += w
    for i, row in enumerate(rows):
        ry = y + 60 + i * 64
        s += f'  <line x1="{x}" y1="{ry - 40}" x2="{x + sum(widths)}" y2="{ry - 40}" stroke="{PAPER}" stroke-opacity="0.12"/>\n'
        cx = x
        for j, (cell, w) in enumerate(zip(row, widths)):
            col = c if j == len(row) - 1 else PAPER
            s += f'  <text x="{cx}" y="{ry}" {FONT} font-size="26" fill="{col}">{escape(cell)}</text>\n'
            cx += w
    return s


def bars(x, y, items, max_value, accent, width=900, height=46, fmt=lambda v: f"{v:.1f}%"):
    s = ""
    for i, (label, value, highlight) in enumerate(items):
        by = y + i * (height + 34)
        w = width * value / max_value
        col = ACCENT[accent] if highlight else MUTED
        s += f'  <text x="{x}" y="{by - 10}" {FONT} font-size="22" fill="{PAPER}">{escape(label)}</text>\n'
        s += f'  <rect x="{x}" y="{by}" width="{width}" height="{height}" rx="8" fill="{PAPER}" fill-opacity="0.06"/>\n'
        s += f'  <rect x="{x}" y="{by}" width="{w:.0f}" height="{height}" rx="8" fill="{col}"/>\n'
        s += f'  <text x="{x + w + 16:.0f}" y="{by + 32}" {FONT} font-size="26" font-weight="700" fill="{col}">{fmt(value)}</text>\n'
    return s


covers = {}

covers["mcp-evalkit-cover.svg"] = frame("terracotta", "AI ENGINEERING", "mcp-evalkit", ARROW_DEF
    + '  <text x="80" y="230" ' + FONT + ' font-size="26" fill="' + MUTED + '">Benchmark LLM agents on multi-step MCP tool-calling tasks</text>\n'
    + box(80, 320, 220, 110, "Task", "prompt + world", "sand")
    + arrow(300, 375, 370, 375)
    + box(370, 300, 260, 150, "Agent loop", "Claude · OpenAI · Ollama", "terracotta", True)
    + arrow(630, 375, 700, 375)
    + box(700, 270, 200, 60, "mail", "", "sage") + box(700, 345, 200, 60, "crm", "", "sage") + box(700, 420, 200, 60, "wiki", "", "sage")
    + '  <text x="800" y="515" text-anchor="middle" ' + MONO + ' font-size="16" fill="' + MUTED + '">MCP servers · Docker sandbox</text>\n'
    + arrow(800, 540, 800, 590)
    + box(560, 600, 480, 110, "Hybrid grader", "pytest checks + LLM-judge rubric", "terracotta")
    + box(80, 600, 420, 110, "Calibration", "reference 1.0 · no-op 0.0", "sand"))

covers["mcp-evalkit-calibration.svg"] = frame("terracotta", "CALIBRATION GATES", "Every task is provably fair",
    table(80, 280, ["TASK", "LEVEL", "REFERENCE", "NO-OP"],
          [["billing-email-update", "easy", "1.0", "0.0"],
           ["duplicate-charge-escalation", "hard", "1.0", "0.0"],
           ["loyalty-discount-request", "medium", "1.0", "0.0"],
           ["overdue-invoice-reminders", "medium", "1.0", "0.0"]],
          [470, 180, 230, 160], "terracotta")
    + '  <text x="80" y="680" ' + FONT + ' font-size="22" fill="' + MUTED + '">Same agent loop, MCP servers and graders as a real model · locally and in a network-isolated sandbox</text>\n')

covers["sql-lora-cover.svg"] = frame("sage", "FINE-TUNING", "sql-lora: 59.4% → 84.0%",
    '  <text x="80" y="230" ' + FONT + ' font-size="26" fill="' + MUTED + '">Execution accuracy on 500 held-out Text-to-SQL questions</text>\n'
    + bars(80, 330, [("Qwen2.5-0.5B-Instruct (base)", 59.4, False), ("+ LoRA, ~8 min on an M1 Pro", 84.0, True)], 100, "sage", 860, 60)
    + '  <text x="80" y="640" ' + FONT + ' font-size="24" fill="' + PAPER + '">+24.6 points · 95% CI +20.0 to +29.2 · McNemar p = 4e-24</text>\n'
    + '  <text x="80" y="690" ' + MONO + ' font-size="18" fill="' + MUTED + '">LoRA rank 8 · 2.9M trainable params (0.59%) · Apple MLX · test-suite execution accuracy</text>\n')

covers["sql-lora-breakdown.svg"] = frame("sage", "BY QUERY TYPE", "Where fine-tuning helped",
    bars(80, 300, [("Filter / select · base", 65.6, False), ("Filter / select · LoRA", 89.6, True),
                   ("Aggregate · base", 46.6, False), ("Aggregate · LoRA", 76.0, True)], 100, "sage", 860, 44)
    + '  <text x="80" y="700" ' + FONT + ' font-size="22" fill="' + MUTED + '">Case-insensitive scoring separates learned dataset conventions from real gains (71.6% → 84.8%)</text>\n')

covers["llm-gateway-cover.svg"] = frame("steel", "BACKEND · GO", "llm-gateway", ARROW_DEF
    + '  <text x="80" y="230" ' + FONT + ' font-size="26" fill="' + MUTED + '">One endpoint for Claude, OpenAI and local models</text>\n'
    + box(80, 360, 200, 110, "Services", "any SDK", "sand")
    + arrow(280, 415, 340, 415)
    + box(340, 290, 420, 250, "", "", "steel")
    + '  <text x="550" y="330" text-anchor="middle" ' + MONO + ' font-size="18" fill="' + ACCENT["steel"] + '">GATEWAY</text>\n'
    + "".join(f'  <text x="380" y="{380 + i * 38}" {FONT} font-size="22" fill="{PAPER}">· {t}</text>\n'
              for i, t in enumerate(["virtual keys + budgets", "Redis rate limits (Lua)", "retry · fallback · breaker", "cache · streaming · metering"]))
    + arrow(760, 415, 830, 340) + arrow(760, 415, 830, 415) + arrow(760, 415, 830, 490)
    + box(830, 310, 290, 60, "Anthropic", "", "steel", True) + box(830, 385, 290, 60, "Backup key / region", "", "steel")
    + box(830, 460, 290, 60, "OpenAI · Ollama", "", "steel")
    + box(340, 600, 420, 80, "Redis", "limits · usage · cache", "sage")
    + box(830, 600, 290, 80, "Prometheus", "Grafana", "sand"))

covers["llm-gateway-latency.svg"] = frame("steel", "LOAD TEST · K6", "+0.9 ms p50 overhead at 500 rps",
    table(80, 290, ["LOAD", "PATH", "P50", "P99", "ERRORS"],
          [["500 rps", "direct", "50.8 ms", "52.0 ms", "0%"],
           ["500 rps", "gateway", "51.7 ms", "57.2 ms", "0%"],
           ["2,000 rps", "direct", "50.7 ms", "53.2 ms", "0%"],
           ["2,000 rps", "gateway", "51.8 ms", "101.9 ms", "0%"]],
          [200, 220, 200, 230, 160], "steel")
    + '  <text x="80" y="680" ' + FONT + ' font-size="22" fill="' + MUTED + '">Auth, Redis rate limit, budget check, proxying and metering per request · M1 Pro laptop</text>\n')

covers["ai-pr-reviewer-cover.svg"] = frame("sand", "AUTOMATION", "ai-pr-reviewer",
    '  <text x="80" y="230" ' + FONT + ' font-size="26" fill="' + MUTED + '">A GitHub Action that reviews every pull request with Claude</text>\n'
    + f'  <rect x="80" y="290" width="1040" height="420" rx="16" fill="{PAPER}" fill-opacity="0.04" stroke="{PAPER}" stroke-opacity="0.15"/>\n'
    + "".join(f'  <text x="110" y="{340 + i * 34}" {MONO} font-size="20" fill="{col}">{escape(t)}</text>\n' for i, (t, col) in enumerate([
        ("app/repository.py", MUTED),
        ("  16 +    def search(self, name):", PAPER),
        ('  17 +        query = f"SELECT * ... LIKE \'%{name}%\'"', "#e7a38c"),
    ]))
    + f'  <rect x="110" y="460" width="980" height="220" rx="12" fill="{INK}" stroke="{ACCENT["terracotta"]}" stroke-width="2"/>\n'
    + f'  <text x="140" y="505" {FONT} font-size="24" font-weight="700" fill="{PAPER}">🔴 Critical · security: SQL injection in search</text>\n'
    + f'  <text x="140" y="545" {FONT} font-size="20" fill="{MUTED}">name is interpolated into the SQL string. Use a parameterised query.</text>\n'
    + f'  <rect x="140" y="570" width="920" height="80" rx="8" fill="{ACCENT["sage"]}" fill-opacity="0.15"/>\n'
    + f'  <text x="160" y="620" {MONO} font-size="20" fill="{PAPER}">suggestion:  query = "SELECT * FROM users WHERE name LIKE ?"</text>\n')

covers["ai-pr-reviewer-flow.svg"] = frame("sand", "HOW IT WORKS", "Diff-anchored, incremental reviews", ARROW_DEF
    + box(80, 300, 230, 100, "PR event", "or /ai-review", "sand")
    + arrow(310, 350, 360, 350)
    + box(360, 300, 230, 100, "Filter + budget", "skip lockfiles", "sage")
    + arrow(590, 350, 640, 350)
    + box(640, 300, 230, 100, "Claude", "Zod schema", "sand", True)
    + arrow(870, 350, 920, 350)
    + box(920, 300, 200, 100, "Anchor", "lines in hunks", "sage")
    + arrow(1020, 400, 1020, 470)
    + box(780, 470, 340, 100, "Inline comments", "+ suggestions", "sand")
    + box(380, 470, 340, 100, "Summary + label", "risk · merge gate", "sage")
    + '  <text x="80" y="680" ' + FONT + ' font-size="22" fill="' + MUTED + '">52 tests incl. end-to-end runs of the bundled action · seeded-bug benchmark for recall and precision</text>\n')

covers["research-agent-cover.svg"] = frame("terracotta", "AGENTS · RAG", "Multi-Agent Research Agent", ARROW_DEF
    + box(80, 330, 240, 110, "Question", "", "sand")
    + arrow(320, 385, 400, 385)
    + box(400, 280, 300, 80, "Agents", "", "terracotta", True)
    + box(400, 400, 300, 80, "RAG pipeline", "retrieve + ground", "sage")
    + arrow(700, 385, 780, 385)
    + box(780, 330, 340, 110, "Grounded answer", "", "sand"))

covers["precision-crop-cover.svg"] = frame("sage", "MACHINE LEARNING", "Precision Crop Recommender",
    bars(80, 330, [("Crop recommendation accuracy", 97.5, True), ("Fertilizer prediction accuracy", 95.8, True)], 100, "sage", 860, 56)
    + '  <text x="80" y="640" ' + MONO + ' font-size="20" fill="' + MUTED + '">soil N · P · K · temperature · humidity · pH · rainfall → KNN → FastAPI</text>\n')

covers["agentic-rag-cover.svg"] = frame("terracotta", "AI ENGINEERING · RAG", "agentic-rag", ARROW_DEF
    + '  <text x="80" y="230" ' + FONT + ' font-size="26" fill="' + MUTED + '">Hybrid retrieval + Claude agent with sentence-level citations</text>\n'
    + box(80, 330, 200, 100, "Question", "", "sand")
    + arrow(280, 380, 340, 380)
    + box(340, 300, 260, 160, "Claude agent", "search → cite", "terracotta", True)
    + arrow(600, 340, 680, 300) + arrow(600, 420, 680, 470)
    + box(680, 260, 200, 80, "BM25", "stemmed", "sage") + box(680, 430, 200, 80, "Dense", "bge-small", "sage")
    + arrow(880, 300, 940, 370) + arrow(880, 470, 940, 400)
    + box(940, 340, 180, 90, "RRF", "fusion", "sand")
    + box(80, 590, 1040, 110, "Answer with [1][2] citations", "each cites the exact supporting sentence", "terracotta"))

covers["agentic-rag-results.svg"] = frame("terracotta", "BEIR SCIFACT · NDCG@10", "Measure every stage",
    bars(80, 290, [("BM25", 0.685, False), ("Dense (bge-small)", 0.721, False),
                   ("Hybrid (RRF)", 0.728, True), ("Hybrid + MS MARCO reranker", 0.704, False)],
         1.0, "terracotta", 860, 40, fmt=lambda v: f"{v:.3f}")
    + '  <text x="80" y="720" ' + FONT + ' font-size="22" fill="' + MUTED + '">The reranker lowered nDCG and was ~220× slower, so it is off by default</text>\n')

covers["docchat-flow.svg"] = frame("sand", "FULL STACK · RAG", "DocChat: chat with your PDFs", ARROW_DEF
    + box(80, 290, 220, 100, "React UI", "TypeScript · Tailwind", "sand", True)
    + arrow(300, 340, 360, 340)
    + box(360, 290, 220, 100, "FastAPI", "SSE streaming", "sage")
    + arrow(580, 340, 640, 340)
    + box(640, 290, 220, 100, "Hybrid search", "BM25 + bge-small", "sage")
    + arrow(860, 340, 920, 340)
    + box(920, 290, 200, 100, "SQLite", "docs · vectors · chats", "sand")
    + arrow(470, 390, 470, 450)
    + box(160, 460, 280, 90, "Claude", "search_result citations", "terracotta", True)
    + box(460, 460, 280, 90, "Ollama", "free local LLM", "sage")
    + box(760, 460, 280, 90, "Demo", "no model needed", "sand")
    + '  <text x="80" y="640" ' + FONT + ' font-size="22" fill="' + PAPER + '">Every [n] opens the cited page with the exact sentences highlighted</text>\n'
    + '  <text x="80" y="680" ' + MONO + ' font-size="18" fill="' + MUTED + '">18 backend tests · Vitest · Docker · verified end to end in the browser</text>\n')

covers["jobpilot-cover.svg"] = frame("terracotta", "AUTOMATION", "jobpilot", ARROW_DEF
    + '  <text x="80" y="230" ' + FONT + ' font-size="26" fill="' + MUTED + '">Finds jobs that match your resume and applies for you</text>\n'
    + box(80, 300, 240, 110, "9 job sources", "Naukri · LinkedIn · ATS", "sand")
    + arrow(320, 355, 380, 355)
    + box(380, 300, 240, 110, "Score 0-100", "skills · title · exp", "sage")
    + arrow(620, 355, 680, 355)
    + box(680, 300, 200, 110, "Top-tier?", "ask you first", "terracotta", True)
    + arrow(880, 355, 940, 355)
    + box(940, 300, 180, 110, "Apply", "your Chrome", "sage")
    + box(80, 520, 330, 110, "6,171 jobs", "found in one run", "sand")
    + box(435, 520, 330, 110, "270 matches", "scored against the resume", "sage")
    + box(790, 520, 330, 110, "74 tests", "incl. fake job sites", "terracotta"))

covers["jobpilot-flow.svg"] = frame("sage", "HOW IT APPLIES", "Polite, safe, never guesses", ARROW_DEF
    + box(80, 290, 250, 100, "Open the job", "saved login", "sand")
    + arrow(330, 340, 390, 340)
    + box(390, 290, 250, 100, "Screening bot", "answers from profile", "sage")
    + arrow(640, 340, 700, 340)
    + box(700, 290, 200, 100, "Unknown?", "never guess", "terracotta", True)
    + arrow(900, 340, 960, 340)
    + box(960, 290, 160, 100, "Needs you", "", "sand")
    + box(80, 470, 330, 100, "45 a day max", "15-40 s pauses", "sage")
    + box(435, 470, 330, 100, "Never twice", "SQLite tracker", "sand")
    + box(790, 470, 330, 100, "FAANG waits", "for your OK", "terracotta")
    + '  <text x="80" y="660" ' + FONT + ' font-size="22" fill="' + MUTED + '">Accounts with Google sign-in · a private workspace per person · daily autopilot</text>\n')

for name, svg in covers.items():
    (OUT / name).write_text(svg)
print(f"wrote {len(covers)} SVGs to {OUT}")
