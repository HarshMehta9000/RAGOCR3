import NavBar from "./components/NavBar";
import Hero from "./components/Hero";
import RagExplainer from "./components/RagExplainer";
import VectorSearchSection from "./components/VectorSearchSection";
import Pipelines from "./components/Pipelines";
import Demo from "./components/Demo";
import { Github, Heart } from "lucide-react";

export default function Page() {
  return (
    <>
      <NavBar />
      <main>
        <Hero />
        <RagExplainer />
        <VectorSearchSection />
        <Pipelines />

        {/* Live demo */}
        <section id="demo" className="mx-auto max-w-3xl px-4 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
              Try it live
            </div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Run the pipeline yourself
            </h2>
            <p className="mt-4 text-slate-600 dark:text-slate-300">
              Upload a text-based PDF or paste a clause, enter your free Groq key,
              and ask a question. The answer comes back with cited sources and
              confidence scores — no data stored server-side.
            </p>
          </div>
          <div className="mt-10">
            <Demo />
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/60 py-10 dark:border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 dark:text-slate-400 sm:flex-row">
          <p className="flex items-center gap-1.5">
            Built with <Heart size={13} className="text-accent" /> as a free-tier port of{" "}
            <a
              href="https://github.com/HarshMehta9000/Triple-Ocr-Rag"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-brand hover:underline"
            >
              <Github size={13} /> Triple-Ocr-Rag
            </a>
          </p>
          <p>No API keys are stored server-side. Bring your own.</p>
        </div>
      </footer>
    </>
  );
}
