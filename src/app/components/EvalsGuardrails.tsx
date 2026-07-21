"use client";

import {
  ClipboardCheck, ShieldCheck, ShieldAlert, FileCheck2, Gauge,
} from "lucide-react";

const RETRIEVAL_METRICS = [
  { name: "Recall@k", formula: "relevant retrieved ÷ total relevant", note: "Did the right passage make it into context at all?" },
  { name: "Precision@k", formula: "relevant retrieved ÷ k", note: "How much of the context is actually useful?" },
  { name: "MRR", formula: "mean of 1 / rank of first hit", note: "How high does the first relevant chunk rank?" },
  { name: "NDCG", formula: "DCG ÷ iDCG, graded relevance", note: "Are the most relevant chunks ranked first?" },
];

const GENERATION_METRICS = [
  { name: "Faithfulness", formula: "grounded claims ÷ total claims", note: "The core anti-hallucination metric." },
  { name: "Context precision", formula: "relevant chunks ÷ retrieved chunks", note: "Catches noise diluting the prompt." },
  { name: "Context recall", formula: "answer covered by context", note: "Did retrieval supply what was needed?" },
  { name: "Answer relevancy", formula: "LLM-judge vs. query intent", note: "Does it actually answer the question?" },
];

const EVAL_FRAMEWORKS = ["RAGAS", "TruLens", "DeepEval", "Arize Phoenix", "LangSmith"];

const INPUT_GUARDS = [
  { t: "PII / PHI redaction", d: "Detect and mask identifiers before they reach the model — HIPAA, GDPR, financial data." },
  { t: "Prompt-injection defense", d: "Flag embedded 'ignore previous instructions' and indirect injection from document text." },
  { t: "Topic & scope boundary", d: "Refuse off-domain requests; keep the assistant inside its sanctioned scope." },
  { t: "Input validation", d: "Schema, length, language and locale checks before any retrieval or generation." },
];

const OUTPUT_GUARDS = [
  { t: "Groundedness check", d: "Every claim must trace to a retrieved span; unverifiable output is blocked or flagged." },
  { t: "Citation verification", d: "Cited sources are re-checked to actually support the claim — no phantom citations." },
  { t: "Contradiction detection", d: "Self-consistency checks stop conflicting or merged-wrong answers shipping." },
  { t: "Content & schema moderation", d: "Toxicity, policy filters, and structured-output validation on the response." },
];

const GUARD_FRAMEWORKS = ["NeMo Guardrails", "Guardrails AI", "Llama Guard", "NVIDIA Nemotron"];

function MetricCard({ m, accent }: { m: { name: string; formula: string; note: string }; accent: string }) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
        <p className="text-sm font-medium">{m.name}</p>
      </div>
      <p className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">{m.formula}</p>
      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{m.note}</p>
    </div>
  );
}

export default function EvalsGuardrails() {
  return (
    <section id="evals" className="mx-auto max-w-6xl px-4 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <div className="eyebrow"><Gauge size={12} className="text-primary" /> Trustworthy by design</div>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Evals &amp; guardrails</h2>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          A RAG system is only as good as its ability to prove it didn&apos;t lie. Evaluation
          measures quality continuously; guardrails constrain behavior in production. Both are
          first-class — not afterthoughts.
        </p>
      </div>

      {/* Evaluation */}
      <div className="mt-14">
        <h3 className="flex items-center gap-2 text-xl font-semibold">
          <ClipboardCheck size={18} className="text-primary" /> Evaluation
        </h3>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Measure retrieval and generation independently, then end-to-end. Build a golden
          set per domain (claims, policies, filings) and run it on every change.
        </p>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Retrieval metrics</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {RETRIEVAL_METRICS.map((m) => <MetricCard key={m.name} m={m} accent="#4338ca" />)}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Generation metrics</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {GENERATION_METRICS.map((m) => <MetricCard key={m.name} m={m} accent="#0ea5e9" />)}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Frameworks:</span>
          {EVAL_FRAMEWORKS.map((f) => (
            <span key={f} className="tag font-mono">{f}</span>
          ))}
        </div>
      </div>

      {/* Guardrails */}
      <div className="mt-16">
        <h3 className="flex items-center gap-2 text-xl font-semibold">
          <ShieldCheck size={18} className="text-primary" /> Guardrails
        </h3>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Guardrails sit on both sides of the model. They intercept unsafe input and
          verify every output against the retrieved evidence before it reaches the user.
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="card p-5">
            <div className="mb-3 flex items-center gap-2">
              <ShieldAlert size={16} className="text-alert" />
              <p className="font-medium">Input guardrails</p>
            </div>
            <ul className="space-y-3">
              {INPUT_GUARDS.map((g) => (
                <li key={g.t}>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{g.t}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{g.d}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5">
            <div className="mb-3 flex items-center gap-2">
              <FileCheck2 size={16} className="text-accent" />
              <p className="font-medium">Output guardrails</p>
            </div>
            <ul className="space-y-3">
              {OUTPUT_GUARDS.map((g) => (
                <li key={g.t}>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{g.t}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{g.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Frameworks:</span>
          {GUARD_FRAMEWORKS.map((f) => (
            <span key={f} className="tag font-mono">{f}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
