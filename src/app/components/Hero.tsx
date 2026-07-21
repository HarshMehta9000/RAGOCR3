"use client";

import { ArrowRight, FileSearch, Layers3, ScanText } from "lucide-react";
import RagFlowDiagram from "./RagFlowDiagram";

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="bg-aurora animate-gradient-pan absolute inset-0 -z-10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent to-slate-50 dark:to-[#0b0d12]" />

      <div className="mx-auto max-w-6xl px-4 pb-12 pt-20 sm:pt-28">
        <div className="mx-auto max-w-3xl text-center">
          <div className="eyebrow">
            <Layers3 size={12} className="text-primary" /> Multimodal · bring your own models
          </div>

          <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Retrieval-Augmented Generation,
            <br className="hidden sm:block" />{" "}
            <span className="text-gradient">explained and demystified</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-pretty text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            A mature walkthrough of how RAG actually works — the different
            architectures, hybrid search, embedding families, an accurate 3D view of
            vector retrieval, where it fails, and how evals and guardrails keep it
            trustworthy. Works across healthcare claims, insurance, mortgages,
            finance, and long-form text. Run it with your own models.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="#demo" className="btn-primary">
              Run the pipeline <ArrowRight size={16} />
            </a>
            <a href="#how" className="btn-ghost">
              <FileSearch size={16} /> Understand RAG
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ScanText size={13} className="text-primary" /> PDF · image · text
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Hybrid retrieval (BM25 + dense)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-alert" /> Cited, grounded answers
            </span>
          </div>
        </div>

        <div className="card mx-auto mt-14 max-w-5xl overflow-x-auto p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              The pipeline, end to end
            </h2>
            <span className="text-xs text-slate-400">animated flow</span>
          </div>
          <div className="h-[180px] sm:h-[220px]">
            <RagFlowDiagram />
          </div>
        </div>
      </div>
    </section>
  );
}
