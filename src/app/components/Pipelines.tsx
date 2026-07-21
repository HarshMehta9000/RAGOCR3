"use client";

import { useState } from "react";
import { Cpu, Languages, Layers3, CheckCircle2 } from "lucide-react";

interface Pipeline {
  id: string;
  name: string;
  tag: string;
  icon: typeof Cpu;
  color: string;
  ocr: string;
  embeddings: string;
  llm: string;
  strength: string;
  detail: string;
  features: string[];
}

const PIPELINES: Pipeline[] = [
  {
    id: "v1",
    name: "V1 · DocTR + DeepSeek",
    tag: "Dual-OCR with visual grounding",
    icon: Cpu,
    color: "#6366f1",
    ocr: "DocTR + DeepSeek OCR",
    embeddings: "BGE-large-en-v1.5 + cross-encoder reranker",
    llm: "DeepSeek via Replicate",
    strength: "Word-level bounding boxes for on-page source highlighting; compares two OCR engines and keeps the better read per page.",
    detail:
      "Built first. DocTR returns word-level boxes so the UI can highlight exactly which words an answer came from on the original page image. DeepSeek OCR runs as a second engine via Replicate, and the system picks the higher-quality extraction per page.",
    features: [
      "Per-page dual-OCR comparison",
      "Visual source highlighting via bounding boxes",
      "BGE-large + cross-encoder reranker for precision",
      "Handles mixed digital + scanned pages",
    ],
  },
  {
    id: "v2",
    name: "V2 · Chandra OCR",
    tag: "Multilingual, benchmark-topping",
    icon: Languages,
    color: "#ec4899",
    ocr: "Chandra OCR (via Replicate)",
    embeddings: "BGE-large-en-v1.5 + cross-encoder reranker",
    llm: "Chandra via Replicate",
    strength:
      "40+ language support, 99.99% multilingual accuracy, 83.1 benchmark score, ~0.025s/page on H100. Retry + timeout logic.",
    detail:
      "Built to test a newer engine. Chandra is strong on multilingual and math-heavy mortgage docs, processing pages in ~25 ms on H100 GPUs. Same BGE + reranker retrieval stack as V1, with retry/timeout handling around the Replicate calls.",
    features: [
      "40+ languages, 99.99% multilingual accuracy",
      "83.1 OCR benchmark score",
      "~0.025s per page on H100",
      "Robust retry + timeout handling",
    ],
  },
  {
    id: "v3",
    name: "V3 · 5-Tier Cascade",
    tag: "Zero external dependency",
    icon: Layers3,
    color: "#06b6d4",
    ocr: "PyMuPDF → pdfplumber → PyPDF2 → Tesseract → EasyOCR",
    embeddings: "sentence-transformers / all-mpnet-base-v2",
    llm: "Groq Llama 3 70B",
    strength:
      "No external OCR API. Cascades through five local extractors and keeps the highest-confidence result. Best where API access is restricted.",
    detail:
      "Built for zero-cost, zero-dependency reliability. Instead of one OCR engine, it tries five in order — native text first, then progressively heavier OCR — and keeps the best reading. Uses MPNet embeddings and Groq's free-tier Llama 3 70B for generation.",
    features: [
      "Five-engine fallback cascade",
      "Keeps highest-confidence extraction",
      "MPNet embeddings (no paid API)",
      "Groq free-tier generation",
    ],
  },
];

export default function Pipelines() {
  const [active, setActive] = useState(0);
  const p = PIPELINES[active];

  return (
    <section id="pipelines" className="relative overflow-hidden py-20">
      <div className="bg-aurora absolute inset-0 -z-10 opacity-40" />
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
            The original project
          </div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Three pipelines, three OCR strategies
          </h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Mortgage packages are unpredictable — native text, 1980s scans,
            handwriting, fee tables, all in one PDF. No single OCR engine handles
            everything, so the original builds and compares three.
          </p>
        </div>

        {/* tabs */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {PIPELINES.map((pl, i) => (
            <button
              key={pl.id}
              onClick={() => setActive(i)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                active === i
                  ? "text-white shadow-lg"
                  : "border border-slate-200 bg-white/60 text-slate-600 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
              }`}
              style={
                active === i
                  ? { background: `linear-gradient(135deg, ${pl.color}, ${pl.color}cc)` }
                  : undefined
              }
            >
              <pl.icon size={16} /> {pl.name}
            </button>
          ))}
        </div>

        {/* active card */}
        <div key={p.id} className="card mt-8 grid gap-8 p-6 sm:p-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div
              className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md"
              style={{ background: `linear-gradient(135deg, ${p.color}, ${p.color}aa)` }}
            >
              <p.icon size={22} />
            </div>
            <h3 className="text-xl font-bold">{p.name}</h3>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
              {p.tag}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {p.detail}
            </p>

            <div className="mt-5 rounded-xl border border-slate-200 p-4 text-sm dark:border-white/10">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Key strength
              </p>
              <p className="mt-1 text-slate-700 dark:text-slate-200">{p.strength}</p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <dl className="space-y-3 text-sm">
              {[
                ["Primary OCR", p.ocr],
                ["Embeddings", p.embeddings],
                ["LLM", p.llm],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex flex-col rounded-lg border border-slate-200 bg-white/40 p-3 dark:border-white/10 dark:bg-white/5"
                >
                  <dt className="text-xs uppercase tracking-wider text-slate-400">{k}</dt>
                  <dd className="mt-0.5 font-medium text-slate-700 dark:text-slate-200">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>

            <ul className="mt-4 space-y-2">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0" style={{ color: p.color }} />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
