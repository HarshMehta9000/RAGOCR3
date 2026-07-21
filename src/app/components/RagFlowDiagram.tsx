"use client";

const NODES = [
  { id: "pdf", label: "PDF", sub: "200+ pages", x: 60, color: "#6366f1" },
  { id: "ocr", label: "Extract", sub: "OCR / parse", x: 230, color: "#8b5cf6" },
  { id: "chunk", label: "Chunk", sub: "semantic", x: 400, color: "#a855f7" },
  { id: "embed", label: "Embed", sub: "→ vectors", x: 570, color: "#ec4899" },
  { id: "search", label: "Search", sub: "top-k", x: 740, color: "#06b6d4" },
  { id: "llm", label: "LLM", sub: "Groq", x: 910, color: "#10b981" },
];

const Y = 110;

export default function RagFlowDiagram({ compact = false }: { compact?: boolean }) {
  const h = compact ? 150 : 220;
  return (
    <svg
      viewBox={`0 0 980 ${h}`}
      className="h-full w-full"
      role="img"
      aria-label="RAG pipeline flow: PDF, extract, chunk, embed, vector search, LLM answer"
    >
      <defs>
        <linearGradient id="flowline" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="50%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        {NODES.map((n) => (
          <radialGradient key={n.id} id={`g-${n.id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={n.color} stopOpacity="0.9" />
            <stop offset="100%" stopColor={n.color} stopOpacity="0.55" />
          </radialGradient>
        ))}
      </defs>

      {/* base line */}
      <line
        x1={NODES[0].x}
        y1={Y}
        x2={NODES[NODES.length - 1].x}
        y2={Y}
        stroke="url(#flowline)"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.35"
      />
      {/* animated dashed overlay (moving particles) */}
      <line
        x1={NODES[0].x}
        y1={Y}
        x2={NODES[NODES.length - 1].x}
        y2={Y}
        stroke="url(#flowline)"
        strokeWidth="3"
        strokeLinecap="round"
        className="flow-dash"
      />

      {NODES.map((n, i) => {
        const r = compact ? 26 : 34;
        return (
          <g key={n.id} transform={`translate(${n.x},${Y})`}>
            {/* pulse ring */}
            <circle r={r} fill={n.color} opacity="0.18">
              <animate
                attributeName="r"
                values={`${r};${r + 10};${r}`}
                dur="3s"
                begin={`${i * 0.4}s`}
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.25;0;0.25"
                dur="3s"
                begin={`${i * 0.4}s`}
                repeatCount="indefinite"
              />
            </circle>
            <circle r={r - 6} fill={`url(#g-${n.id})`} />
            <text
              textAnchor="middle"
              y={compact ? 4 : -2}
              className="font-sans"
              fontSize={compact ? 12 : 15}
              fontWeight="700"
              fill="#ffffff"
            >
              {n.label}
            </text>
            {!compact && (
              <text
                textAnchor="middle"
                y={r + 18}
                fontSize="11"
                fill="currentColor"
                opacity="0.6"
              >
                {n.sub}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
