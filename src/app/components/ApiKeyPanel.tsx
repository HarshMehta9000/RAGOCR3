"use client";

import { useState } from "react";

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
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">
          1 · Groq API key{" "}
          <span className="font-normal text-slate-400">
            (required — your own free key)
          </span>
        </h2>
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="text-xs text-brand hover:underline"
        >
          {show ? "Hide details" : "How is this secured?"}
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
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
        />
        <button
          type="button"
          onClick={() => setReveal((r) => !r)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
        >
          {reveal ? "Hide" : "Reveal"}
        </button>
      </div>

      <label className="mt-3 flex items-center gap-2 text-xs text-slate-500">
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
        <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
          <p className="mb-1 font-semibold text-slate-700">Key handling</p>
          <ul className="list-disc space-y-1 pl-4">
            <li>
              Stored only in your browser ({remember ? "localStorage" : "sessionStorage"}),
              never in the deployment, env vars, or server logs.
            </li>
            <li>
              Sent exclusively to this site&apos;s own <code>/api/ask</code>{" "}
              endpoint over HTTPS, which forwards it to Groq and discards it
              immediately.
            </li>
            <li>
              No database, no cookies, no analytics. Clear it anytime with the
              button below or by clearing site data.
            </li>
            <li>
              Get a free key at{" "}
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
