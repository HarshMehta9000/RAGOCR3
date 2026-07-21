"use client";

import { useRef, useState } from "react";
import { FileUp, Type } from "lucide-react";

interface Props {
  mode: "pdf" | "text";
  setMode: (m: "pdf" | "text") => void;
  fileName: string | null;
  setFileName: (n: string | null) => void;
  pdfBase64: string | null;
  setPdfBase64: (v: string | null) => void;
  text: string;
  setText: (v: string) => void;
}

const MAX_PDF_MB = 8;

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(
      null,
      bytes.subarray(i, i + chunk) as unknown as number[],
    );
  }
  return btoa(binary);
}

export default function DocumentPanel({
  mode,
  setMode,
  fileName,
  setFileName,
  pdfBase64,
  setPdfBase64,
  text,
  setText,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    setFileError(null);
    if (!file) return;
    if (file.type !== "application/pdf") {
      setFileError("Please upload a .pdf file.");
      return;
    }
    if (file.size > MAX_PDF_MB * 1024 * 1024) {
      setFileError(`PDF must be under ${MAX_PDF_MB}MB for the free-tier demo.`);
      return;
    }
    const buf = await file.arrayBuffer();
    setPdfBase64(arrayBufferToBase64(buf));
    setFileName(file.name);
  };

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">2 · Document source</h3>
        <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 text-xs dark:border-white/15">
          <button
            type="button"
            onClick={() => setMode("pdf")}
            className={`inline-flex items-center gap-1 px-3 py-1.5 transition ${
              mode === "pdf"
                ? "bg-brand text-white"
                : "bg-white/60 text-slate-600 hover:bg-white dark:bg-transparent dark:text-slate-300"
            }`}
          >
            <FileUp size={12} /> PDF
          </button>
          <button
            type="button"
            onClick={() => setMode("text")}
            className={`inline-flex items-center gap-1 px-3 py-1.5 transition ${
              mode === "text"
                ? "bg-brand text-white"
                : "bg-white/60 text-slate-600 hover:bg-white dark:bg-transparent dark:text-slate-300"
            }`}
          >
            <Type size={12} /> Text
          </button>
        </div>
      </div>

      {mode === "pdf" ? (
        <div className="mt-3">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
              dragging
                ? "border-brand bg-brand/5"
                : "border-slate-300 hover:border-brand/60 hover:bg-slate-50 dark:border-white/15 dark:hover:bg-white/5"
            }`}
          >
            <FileUp className="mb-2 text-brand" size={22} />
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {fileName ? (
                <>
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    {fileName}
                  </span>{" "}
                  ready · click to replace
                </>
              ) : (
                <>Drop a text-based PDF here, or click to browse</>
              )}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Max {MAX_PDF_MB}MB · embedded text only (not scanned images)
            </p>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>
          {fileError && <p className="mt-2 text-xs text-red-500">{fileError}</p>}
          {pdfBase64 && (
            <button
              type="button"
              onClick={() => {
                setPdfBase64(null);
                setFileName(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="mt-2 text-xs text-slate-500 hover:underline dark:text-slate-400"
            >
              Remove file
            </button>
          )}
        </div>
      ) : (
        <div className="mt-3">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste document text here (e.g. mortgage clauses, loan terms, any policy text)…"
            className="glass-input h-40 w-full resize-y"
          />
          <p className="mt-1 text-right text-xs text-slate-400">
            {text.length.toLocaleString()} chars
          </p>
        </div>
      )}
    </section>
  );
}
