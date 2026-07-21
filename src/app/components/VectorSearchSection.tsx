"use client";

import dynamic from "next/dynamic";
import ErrorBoundary from "./ErrorBoundary";
import RagFlowDiagram from "./RagFlowDiagram";
import { Boxes, AlertTriangle } from "lucide-react";

const VectorSearch3D = dynamic(() => import("./VectorSearch3D"), {
  ssr: false,
  loading: () => (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Vector search, in 3D
        </h2>
      </div>
      <div className="card mt-10 grid h-[520px] place-items-center">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <Boxes className="animate-pulse" size={32} />
          <p className="text-sm">Loading 3D scene…</p>
        </div>
      </div>
    </section>
  ),
});

function WebGLFallback() {
  return (
    <section id="vector" className="mx-auto max-w-6xl px-4 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-xs font-medium text-amber-600 dark:text-amber-300">
          <AlertTriangle size={13} /> WebGL unavailable on this device
        </div>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Vector search, in 3D
        </h2>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          Your browser couldn&apos;t initialize a WebGL context, so the interactive
          3D view is disabled. Here&apos;s the static pipeline instead — on a
          WebGL-capable device you&apos;d see an orbitable point cloud.
        </p>
      </div>
      <div className="card mt-10 h-[260px] p-6">
        <RagFlowDiagram />
      </div>
    </section>
  );
}

export default function VectorSearchSection() {
  return (
    <ErrorBoundary fallback={<WebGLFallback />}>
      <VectorSearch3D />
    </ErrorBoundary>
  );
}
