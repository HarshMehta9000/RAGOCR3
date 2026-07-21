"use client";

import { useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";

interface Props {
  apiKey: string;
  setApiKey: (v: string) => void;
  remember: boolean;
  setRemember: (v: boolean) => void;
}

export default function ApiKeyPanel({
  apiKey,
  setApiKey,
  remember,
  setRemember,
}: Props) {
  const [show, setShow] = useState(false);
  const [reveal, setReveal] = useState(false);

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <KeyRound size={15} className="text-brand" /> 1 · Groq API key
          <span className="font-normal text-slate-400">(your own free key)</span>
        </h3>
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="inline-flex items-center gap-1 text-xs text-brand hover:underline"
        >
          <ShieldCheck size={12} /> {show ? "Hide" : "Secured how?"}
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type={reveal ? "text" : "password"}
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="gsk_..."
          autoComplete="off"
          spellCheck={false}
          className="glass-input flex-1 font-mono"
        />
        <button
          type="button"
          onClick={() => setReveal((r) => !r)}
          className="btn-ghost"
        >
          {reveal ? "Hide" : "Reveal"}
        </button>
      </div>

      <label className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="h-3.5 w-3.5 accent-brand"
        />
        Remember on this device (localStorage). Off = cleared when the tab closes
        (sessionStorage).
      </label>

      {show && (
        <div className="mt-4 rounded-lg bg-slate-100 p-3 text-xs leading-relaxed text-slate-600 dark:bg-white/5 dark:text-slate-300">
          <p className="mb-1 font-semibold text-slate-700 dark:text-slate-200">Key handling</p>
          <ul className="list-disc space-y-1 pl-4">
            <li>
              Stored only in your browser ({remember ? "localStorage" : "sessionStorage"}) —
              never in the deployment, env vars, or server logs.
            </li>
            <li>
              Sent only to this site&apos;s <code>/api/ask</code> endpoint over HTTPS,
              which forwards it to Groq and discards it immediately.
            </li>
            <li>
              No database, no cookies, no analytics. Get a free key at{" "}
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noreferrer"
                className="text-brand hover:underline"
              >
                console.groq.com/keys
              </a>
              .
            </li>
          </ul>
        </div>
      )}
    </section>
  );
}
