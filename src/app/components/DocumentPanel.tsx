"use client";

import { useRef, useState } from "react";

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
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">
          2 · Document source
        </h2>
        <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 text-xs">
          <button
            type="button"
            onClick={() => setMode("pdf")}
            className={`px-3 py-1.5 ${
              mode === "pdf" ? "bg-brand text-white" : "bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            Upload PDF
          </button>
          <button
            type="button"
            onClick={() => setMode("text")}
            className={`px-3 py-1.5 ${
              mode === "text" ? "bg-brand text-white" : "bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            Paste text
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
            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 text-center transition ${
              dragging
                ? "border-brand bg-brand/5"
                : "border-slate-300 hover:border-brand/60 hover:bg-slate-50"
            }`}
          >
            <p className="text-sm text-slate-600">
              {fileName ? (
                <>
                  <span className="font-medium text-slate-800">{fileName}</span>{" "}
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
          {fileError && (
            <p className="mt-2 text-xs text-red-600">{fileError}</p>
          )}
          {pdfBase64 && (
            <button
              type="button"
              onClick={() => {
                setPdfBase64(null);
                setFileName(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="mt-2 text-xs text-slate-500 hover:underline"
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
            className="h-40 w-full resize-y rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
          />
          <p className="mt-1 text-right text-xs text-slate-400">
            {text.length.toLocaleString()} chars
          </p>
        </div>
      )}
    </section>
  );
}
