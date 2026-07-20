"use client";

import { useEffect, useState } from "react";
import ApiKeyPanel from "./components/ApiKeyPanel";
import DocumentPanel from "./components/DocumentPanel";

interface Source {
  id: number;
  page: number;
  score: number;
  snippet: string;
}
interface AskResponse {
  answer: string;
  sources: Source[];
  model?: string;
  pageCount?: number;
  chunkCount?: number;
}
interface Turn {
  q: string;
  a: string;
  sources: Source[];
  model?: string;
  error?: boolean;
}

const SESSION_KEY = "groq_api_key";
const LOCAL_KEY = "groq_api_key_remember";

export default function Page() {
  const [apiKey, setApiKeyState] = useState("");
  const [remember, setRemember] = useState(false);
  const [mode, setMode] = useState<"pdf" | "text">("pdf");
  const [fileName, setFileName] = useState<string | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate key from storage (session unless remember is on).
  useEffect(() => {
    setHydrated(true);
    try {
      const remembered = localStorage.getItem(LOCAL_KEY);
      if (remembered) {
        setApiKeyState(remembered);
        setRemember(true);
      } else {
        const s = sessionStorage.getItem(SESSION_KEY);
        if (s) setApiKeyState(s);
      }
    } catch {
      /* storage may be blocked */
    }
  }, []);

  // Persist key per the chosen strategy.
  const setApiKey = (v: string) => {
    setApiKeyState(v);
    try {
      if (remember) localStorage.setItem(LOCAL_KEY, v);
      else sessionStorage.setItem(SESSION_KEY, v);
    } catch {
      /* ignore */
    }
  };
  const setRememberAndStore = (v: boolean) => {
    setRemember(v);
    try {
      if (v) {
        localStorage.setItem(LOCAL_KEY, apiKey);
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.setItem(SESSION_KEY, apiKey);
        localStorage.removeItem(LOCAL_KEY);
      }
    } catch {
      /* ignore */
    }
  };

  const clearKey = () => {
    setApiKeyState("");
    try {
      localStorage.removeItem(LOCAL_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  };

  const canAsk =
    !!apiKey &&
    question.trim().length >= 3 &&
    (mode === "pdf" ? !!pdfBase64 : text.trim().length >= 20) &&
    !loading;

  async function ask() {
    setErr(null);
    if (!canAsk) return;
    setLoading(true);
    const currentQ = question.trim();
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey,
          question: currentQ,
          text: mode === "text" ? text : undefined,
          pdfBase64: mode === "pdf" ? pdfBase64 : undefined,
          fileName: mode === "pdf" ? fileName : undefined,
        }),
      });
      const data: AskResponse & { error?: string } = await res.json();
      if (!res.ok) {
        setErr(data.error || `Request failed (${res.status}).`);
        setTurns((t) => [
          ...t,
          { q: currentQ, a: data.error || "Request failed.", sources: [], error: true },
        ]);
      } else {
        setTurns((t) => [
          ...t,
          {
            q: currentQ,
            a: data.answer,
            sources: data.sources,
            model: data.model,
          },
        ]);
      }
      setQuestion("");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Network error.";
      setErr(msg);
    } finally {
      setLoading(false);
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      ask();
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-8">
      <header className="mb-6">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-brand">
          <span className="inline-block h-2 w-2 rounded-full bg-brand" />
          Free-tier RAG demo
        </div>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          Triple-Ocr-Rag
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Ask questions over a mortgage document. Lightweight port of the{" "}
          <a
            href="https://github.com/HarshMehta9000/Triple-Ocr-Rag"
            target="_blank"
            rel="noreferrer"
            className="text-brand hover:underline"
          >
            original project
          </a>{" "}
          — PDF text extraction + TF-IDF retrieval + Groq LLM. Runs on
          Vercel/Netlify free tier. Bring your own key.
        </p>
      </header>

      <div className="space-y-4">
        <ApiKeyPanel
          apiKey={apiKey}
          setApiKey={setApiKey}
          remember={remember}
          setRemember={setRememberAndStore}
        />
        {hydrated && apiKey && (
          <div className="flex justify-end -mt-2">
            <button
              onClick={clearKey}
              className="text-xs text-slate-400 hover:text-red-600"
            >
              Clear stored key
            </button>
          </div>
        )}

        <DocumentPanel
          mode={mode}
          setMode={setMode}
          fileName={fileName}
          setFileName={setFileName}
          pdfBase64={pdfBase64}
          setPdfBase64={setPdfBase64}
          text={text}
          setText={setText}
        />

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-700">3 · Ask</h2>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="e.g. What is the interest rate? When is the first payment due?"
            className="mt-3 h-20 w-full resize-y rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
          />
          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-slate-400">
              {loading ? "Working…" : "⌘/Ctrl + Enter to send"}
            </p>
            <button
              onClick={ask}
              disabled={!canAsk}
              className="rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "Asking…" : "Ask"}
            </button>
          </div>
          {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
        </section>

        {turns.length > 0 && (
          <section className="space-y-4">
            {turns.map((t, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Question
                </p>
                <p className="mt-1 text-sm font-medium text-slate-800">{t.q}</p>

                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Answer
                </p>
                <p
                  className={`mt-1 whitespace-pre-wrap text-sm leading-relaxed ${
                    t.error ? "text-red-600" : "text-slate-700"
                  }`}
                >
                  {t.a}
                </p>

                {t.sources.length > 0 && (
                  <>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Sources
                    </p>
                    <ul className="mt-2 space-y-2">
                      {t.sources.map((s) => (
                        <li
                          key={s.id}
                          className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
                        >
                          <div className="mb-1 flex items-center justify-between">
                            <span className="font-semibold text-slate-600">
                              [Source {s.id}] · page {s.page}
                            </span>
                            <span className="text-slate-400">
                              score {s.score.toFixed(3)}
                            </span>
                          </div>
                          <p className="text-slate-600">{s.snippet}</p>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ))}
          </section>
        )}

        <footer className="pt-2 pb-8 text-center text-xs text-slate-400">
          No data is stored server-side. Your API key lives only in your browser.
        </footer>
      </div>
    </main>
  );
}
