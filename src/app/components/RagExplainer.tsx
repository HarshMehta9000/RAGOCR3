"use client";

import { BookOpen, FileText, Boxes, Search, Brain, Quote } from "lucide-react";

const STEPS = [
  {
    icon: FileText,
    title: "1 · Ingest & extract",
    body: "A mortgage PDF (often 200+ pages of mixed digital + scanned pages) is parsed into raw text. The original project cascades through DocTR, DeepSeek, Chandra and a 5-tier local fallback; this demo extracts embedded text directly.",
    color: "#6366f1",
  },
  {
    icon: Boxes,
    title: "2 · Chunk",
    body: "Text is split into ~800-character semantic chunks with overlap so context isn't sliced mid-sentence. Each chunk is a unit the system can retrieve and cite independently.",
    color: "#a855f7",
  },
  {
    icon: Search,
    title: "3 · Retrieve",
    body: "The question is matched against every chunk. The original uses dense BGE/MPNet embeddings + a cross-encoder reranker in FAISS; this demo uses TF-IDF + cosine similarity to stay lightweight and free-tier friendly.",
    color: "#ec4899",
  },
  {
    icon: Brain,
    title: "4 · Generate",
    body: "Top-k passages are injected into the prompt as context. The LLM (Groq Llama 3.3 70B) answers strictly from that evidence, tagging each claim with its [Source N].",
    color: "#06b6d4",
  },
];

const BENEFITS = [
  {
    icon: Quote,
    title: "Grounded, cited answers",
    body: "Every claim points back to a specific passage and page, so a reviewer can verify it in seconds — critical for regulated documents like loans.",
  },
  {
    icon: Brain,
    title: "No model hallucination guard",
    body: "By constraining the LLM to retrieved context and asking it to refuse when evidence is missing, RAG sharply reduces fabricated numbers, dates, and clauses.",
  },
  {
    icon: Search,
    title: "Cheap to update",
    body: "Add a new document to the index instead of retraining. The model stays the same; only the knowledge base changes.",
  },
];

export default function RagExplainer() {
  return (
    <section id="how" className="mx-auto max-w-6xl px-4 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
          <BookOpen size={13} /> Foundations
        </div>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          What is RAG, and why does it help?
        </h2>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          Retrieval-Augmented Generation pairs a language model with your own
          documents. Instead of trusting the model&apos;s memory, it first{" "}
          <em>retrieves</em> the relevant evidence, then <em>generates</em> an answer
          grounded in it.
        </p>
      </div>

      {/* Steps */}
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s) => (
          <div key={s.title} className="card group p-5">
            <div
              className="mb-4 grid h-11 w-11 place-items-center rounded-xl text-white shadow-md"
              style={{ background: `linear-gradient(135deg, ${s.color}, ${s.color}aa)` }}
            >
              <s.icon size={20} />
            </div>
            <h3 className="font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {s.body}
            </p>
          </div>
        ))}
      </div>

      {/* Why it helps */}
      <div className="mt-16">
        <h3 className="text-center text-xl font-semibold">Why it matters for mortgages</h3>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {BENEFITS.map((b) => (
            <div key={b.title} className="card p-5">
              <b.icon className="mb-3 text-brand" size={20} />
              <h4 className="font-semibold">{b.title}</h4>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                {b.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
