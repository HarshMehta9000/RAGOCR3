"use client";

import {
  BookOpen, Boxes, Database, FileText, GitBranch, Layers3, Network,
  RefreshCw, Search, ShieldCheck, Sparkles, Workflow,
} from "lucide-react";

const STEPS = [
  { icon: FileText, title: "Ingest & extract", body: "Pull text from PDFs, transcribe images via vision models, or accept raw text. Mortgage packages, EOBs, policies, filings — all become plain text." },
  { icon: Boxes, title: "Chunk", body: "Split into ~800-char semantic chunks with overlap so context isn't severed mid-sentence. Tables and lists get structure-aware boundaries." },
  { icon: Search, title: "Retrieve", body: "Match the question against chunks. Hybrid search blends sparse (BM25) and dense (embeddings); a cross-encoder reranks for precision." },
  { icon: Sparkles, title: "Generate", body: "Top-k passages enter the prompt as evidence. The model answers strictly from them and tags each claim with its source." },
];

const ARCHITECTURES = [
  { icon: FileText, name: "Naive RAG", body: "Retrieve top-k, stuff into the prompt, generate. The baseline — simple, but retrieval quality is whatever the first pass returns." },
  { icon: Workflow, name: "Advanced RAG", body: "Adds pre-retrieval (query rewriting, HyDE, routing) and post-retrieval (reranking, context compression) to fix retrieval quality." },
  { icon: Layers3, name: "Modular RAG", body: "Retriever, reranker, memory and generator become swappable modules — enabling iterative, adaptive, and retrieve-then-verify patterns." },
  { icon: RefreshCw, name: "Self-RAG", body: "The model decides whether to retrieve at all, then self-reflects with tokens that judge relevance and faithfulness before answering." },
  { icon: ShieldCheck, name: "Corrective RAG", body: "A retrieval evaluator scores context quality; if poor, it falls back to external correction and refines before generation." },
  { icon: GitBranch, name: "RAG-Fusion", body: "Expands the query into sub-queries, retrieves for each, then fuses rankings (reciprocal rank fusion) for broader, more complete coverage." },
  { icon: Network, name: "GraphRAG", body: "Builds a knowledge graph over documents and retrieves across entity relationships — suited to multi-hop and whole-corpus questions." },
];

const EMBEDDINGS = [
  { tag: "Sparse · lexical", title: "BM25 · TF-IDF · SPLADE", body: "Exact term matching. Interpretable, no training for BM25, strong on keywords, IDs, codes and numbers. Weak on synonyms.", color: "#4338ca" },
  { tag: "Dense · semantic", title: "BGE · E5 · MPNet · GTE", body: "Continuous vectors capturing meaning and synonymy. Needs an ANN index (FAISS / HNSW). Strong on paraphrase, weak on rare exact terms.", color: "#0ea5e9" },
  { tag: "Late-interaction", title: "ColBERT", body: "Token-level vectors scored by MaxSim. Higher precision than single-vector dense, at higher storage cost.", color: "#06b6d4" },
  { tag: "Multimodal", title: "CLIP · SigLIP", body: "Embed text and images into a shared space so a question can retrieve a figure, chart, or scanned page.", color: "#0d9488" },
];

const DOMAINS = [
  { icon: Database, name: "Healthcare claims", body: "EOBs, CPT/ICD codes, clinical notes. Demands exact code matching and strict PHI guardrails.", color: "#4338ca" },
  { icon: ShieldCheck, name: "Insurance", body: "Policies, endorsements, exclusions — long, nested, condition-heavy. Precise clause retrieval with citation is non-negotiable.", color: "#3b82f6" },
  { icon: FileText, name: "Mortgage", body: "200+ page packages, mixed scanned/digital, fee tables. OCR and table-aware chunking are central.", color: "#0ea5e9" },
  { icon: Database, name: "Finance", body: "10-Ks, transcripts, filings. Numerical and tabular; recency and exact figures matter.", color: "#06b6d4" },
  { icon: BookOpen, name: "Books & long-form", body: "Novels, manuals, research. Needs narrative context and larger windows to avoid recall failures.", color: "#0d9488" },
];

export default function RagExplainer() {
  return (
    <section id="how" className="mx-auto max-w-6xl px-4 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <div className="eyebrow"><BookOpen size={12} className="text-primary" /> Foundations</div>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">How RAG works</h2>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          RAG pairs a language model with your own sources. Rather than trusting the
          model&apos;s parametric memory, it first <em>retrieves</em> relevant evidence,
          then <em>generates</em> an answer grounded in it.
        </p>
      </div>

      {/* core steps */}
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <div key={s.title} className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <s.icon size={18} />
              </div>
              <span className="text-xs font-mono text-slate-400">0{i + 1}</span>
            </div>
            <h3 className="font-medium">{s.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{s.body}</p>
          </div>
        ))}
      </div>

      {/* architectures */}
      <div className="mt-20">
        <h3 className="text-xl font-semibold">Families of RAG</h3>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Not all RAG is the same. Each architecture trades off complexity, cost, and
          reliability differently.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ARCHITECTURES.map((a) => (
            <div key={a.name} className="card p-5">
              <a.icon className="mb-3 text-primary" size={18} />
              <h4 className="font-medium">{a.name}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{a.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* embeddings + hybrid search */}
      <div className="mt-20 grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="text-xl font-semibold">Embedding families</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            How a chunk becomes a searchable vector — and the trade-offs of each.
          </p>
          <div className="mt-5 space-y-3">
            {EMBEDDINGS.map((e) => (
              <div key={e.title} className="card flex items-start gap-4 p-4">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: e.color }} />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{e.tag}</p>
                  <p className="font-medium">{e.title}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{e.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xl font-semibold">Hybrid search &amp; reranking</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            No single retriever wins everywhere. Hybrid blends two complementary signals.
          </p>

          <div className="card mt-5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                Sparse (BM25)
              </div>
              <span className="text-slate-400">+</span>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                Dense (embeddings)
              </div>
              <span className="text-slate-400">→</span>
              <div className="flex items-center gap-2 font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-alert" />
                Fused ranking
              </div>
            </div>
            <hr className="my-4 border-slate-200 dark:border-white/10" />
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              <li><b className="text-slate-800 dark:text-slate-100">Weighted alpha:</b> normalize each score, blend with α. Needs calibration.</li>
              <li><b className="text-slate-800 dark:text-slate-100">Reciprocal Rank Fusion (RRF):</b> <code className="rounded bg-slate-100 px-1 dark:bg-white/10">score = Σ 1/(k + rank)</code>. Rank-based, no tuning.</li>
              <li><b className="text-slate-800 dark:text-slate-100">Cross-encoder rerank:</b> score (query, doc) jointly — high precision, slower.</li>
            </ul>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Dense catches <em>synonyms</em> and paraphrase; sparse catches <em>exact</em>{" "}
            codes, names and numbers. For a healthcare claim, missing ICD-10 code
            <code className="mx-1 rounded bg-slate-100 px-1 dark:bg-white/10">E11.9</code>
            because the embedding thought it was &quot;close to diabetes&quot; is unacceptable —
            which is why hybrid wins.
          </p>
        </div>
      </div>

      {/* domains */}
      <div className="mt-20">
        <h3 className="text-xl font-semibold">One pipeline, many domains</h3>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          The same architecture adapts across very different document types — the
          differences are in chunking, retrieval mix, and guardrails.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {DOMAINS.map((d) => (
            <div key={d.name} className="card p-5">
              <d.icon size={18} style={{ color: d.color }} />
              <h4 className="mt-3 text-sm font-medium">{d.name}</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{d.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
