"use client";

import { ArrowRight, FileSearch, Sparkles, Zap } from "lucide-react";
import RagFlowDiagram from "./RagFlowDiagram";

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="bg-aurora animate-gradient-pan absolute inset-0 -z-10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-transparent to-slate-50 dark:to-[#0a0a14]" />

      <div className="mx-auto max-w-6xl px-4 pb-10 pt-16 sm:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-slate-700 backdrop-blur dark:text-slate-200">
            <Sparkles size={13} className="text-accent" />
            Free-tier deployable · Bring your own Groq key
          </div>

          <h1 className="text-balance text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Mortgage document Q&amp;A with{" "}
            <span className="text-gradient">Retrieval-Augmented Generation</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            A lightweight, interactive port of the Triple-Ocr-Rag project. Upload a
            document, ask a question, and watch the RAG pipeline retrieve relevant
            passages, cite its sources, and generate a grounded answer — all running
            on Vercel/Netlify free tier.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="#demo" className="btn-primary">
              Try the live demo <ArrowRight size={16} />
            </a>
            <a href="#how" className="btn-ghost">
              <FileSearch size={16} /> How it works
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Zap size={13} className="text-accent-cyan" /> Groq Llama 3.3 70B
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent-violet" /> TF-IDF retrieval
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Citation + scores
            </span>
          </div>
        </div>

        {/* Animated flow diagram card */}
        <div className="card mx-auto mt-14 max-w-5xl p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              The RAG pipeline, end to end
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
