"use client";

// Accurate RAG flow: multimodal ingest → extract → chunk → embed (sparse+dense)
// → hybrid retrieve → rerank → grounded generation → cited answer.
const NODES = [
  { id: "src", label: "Source", sub: "PDF · image · text", x: 50, color: "#4338ca" },
  { id: "extract", label: "Extract", sub: "parse · OCR", x: 220, color: "#4f46e5" },
  { id: "chunk", label: "Chunk", sub: "semantic", x: 390, color: "#3b82f6" },
  { id: "embed", label: "Embed", sub: "sparse + dense", x: 560, color: "#0ea5e9" },
  { id: "retrieve", label: "Retrieve", sub: "hybrid search", x: 730, color: "#06b6d4" },
  { id: "rerank", label: "Rerank", sub: "cross-encoder", x: 900, color: "#0891b2" },
];

const GEN = { id: "gen", label: "Generate", sub: "LLM", x: 1070, color: "#0d9488" };
const OUT = { id: "out", label: "Answer", sub: "cited", x: 1240, color: "#d97706" };

const Y = 110;

export default function RagFlowDiagram({ compact = false }: { compact?: boolean }) {
  const all = [...NODES, GEN, OUT];
  const r = compact ? 24 : 32;
  const W = 1330;
  const H = compact ? 150 : 220;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img"
      aria-label="RAG flow: source, extract, chunk, embed, retrieve, rerank, generate, cited answer">
      <defs>
        <linearGradient id="flowline" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4338ca" />
          <stop offset="60%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
        {all.map((n) => (
          <radialGradient key={n.id} id={`g-${n.id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={n.color} stopOpacity="0.95" />
            <stop offset="100%" stopColor={n.color} stopOpacity="0.6" />
          </radialGradient>
        ))}
      </defs>

      {/* base + animated connectors */}
      <line x1={all[0].x} y1={Y} x2={all[all.length - 1].x} y2={Y}
        stroke="url(#flowline)" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
      <line x1={all[0].x} y1={Y} x2={all[all.length - 1].x} y2={Y}
        stroke="url(#flowline)" strokeWidth="2.5" strokeLinecap="round" className="flow-dash" />

      {all.map((n, i) => (
        <g key={n.id} transform={`translate(${n.x},${Y})`}>
          <circle r={r} fill={n.color} opacity="0.16">
            <animate attributeName="r" values={`${r};${r + 8};${r}`} dur="3.4s"
              begin={`${i * 0.35}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.22;0;0.22" dur="3.4s"
              begin={`${i * 0.35}s`} repeatCount="indefinite" />
          </circle>
          <circle r={r - 6} fill={`url(#g-${n.id})`} />
          <text textAnchor="middle" y={compact ? 4 : -1} fontSize={compact ? 11 : 14}
            fontWeight="700" fill="#ffffff">
            {n.label}
          </text>
          {!compact && (
            <text textAnchor="middle" y={r + 17} fontSize="10.5" fill="currentColor" opacity="0.55">
              {n.sub}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
