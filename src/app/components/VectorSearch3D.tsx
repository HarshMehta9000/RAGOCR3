"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Line, Html } from "@react-three/drei";
import * as THREE from "three";

// ---- deterministic RNG so the scene is stable across renders ----
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Pt {
  pos: [number, number, number];
  cluster: number;
  label: string;
}

const CLUSTERS = [
  {
    name: "Interest rate",
    color: "#6366f1",
    center: [-3.2, 1.4, -1.0] as [number, number, number],
    labels: [
      "7.25% APR", "30-year fixed", "monthly P&I $1,920", "rate lock 60 days",
      "no prepayment penalty", "APR includes fees", "index + margin", "adjustable cap 2/6",
      "discount points 0.875", "per diem interest",
    ],
  },
  {
    name: "Property",
    color: "#ec4899",
    center: [3.0, -1.2, -0.6] as [number, number, number],
    labels: [
      "123 Main St", "single-family", "appraised $450,000", "lot 0.31 acres",
      "year built 1998", "property taxes $6,200", "flood zone X", "HOA $0",
      "title insurance", "survey on file",
    ],
  },
  {
    name: "Borrower",
    color: "#06b6d4",
    center: [0.2, 2.6, 1.8] as [number, number, number],
    labels: [
      "FICO 768", "DTI 36%", "self-employed", "2 years tax returns",
      "reserve 6 months PITI", "primary residence", "verified assets", "VOE complete",
      "gift funds $20k", "LLPA 0.25%",
    ],
  },
];

const QUERY_TARGETS: Record<string, { pos: [number, number, number]; q: string; ans: string }> = {
  rate: {
    pos: [-2.6, 1.5, -0.6],
    q: "What's the interest rate?",
    ans: "7.25% APR, 30-year fixed (Source 1, 2).",
  },
  property: {
    pos: [2.6, -1.0, -0.2],
    q: "Where is the property and what's it worth?",
    ans: "123 Main St, appraised at $450,000 (Source 1, 3).",
  },
  borrower: {
    pos: [0.4, 2.2, 1.6],
    q: "What's the borrower's credit profile?",
    ans: "FICO 768, DTI 36%, self-employed (Source 1, 2, 3).",
  },
};

function buildPoints(): Pt[] {
  const rand = mulberry32(42);
  const pts: Pt[] = [];
  CLUSTERS.forEach((c, ci) => {
    const per = 40;
    for (let i = 0; i < per; i++) {
      const r = 0.5 + rand() * 1.7;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      pts.push({
        pos: [
          c.center[0] + r * Math.sin(phi) * Math.cos(theta),
          c.center[1] + r * Math.sin(phi) * Math.sin(theta),
          c.center[2] + r * Math.cos(phi),
        ],
        cluster: ci,
        label: c.labels[i % c.labels.length],
      });
    }
  });
  return pts;
}

const tmp = new THREE.Vector3();

function Scene({
  points,
  queryKey,
  retrieved,
}: {
  points: Pt[];
  queryKey: keyof typeof QUERY_TARGETS;
  retrieved: number[];
}) {
  const group = useRef<THREE.Group>(null);
  const query = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const target = QUERY_TARGETS[queryKey];
  const retrievedSet = useMemo(() => new Set(retrieved), [retrieved]);

  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.08;
    if (query.current) {
      tmp.set(...target.pos);
      query.current.position.lerp(tmp, Math.min(1, dt * 4));
      const s = 0.16 + Math.sin(performance.now() * 0.004) * 0.02;
      query.current.scale.setScalar(s);
    }
    if (ring.current && query.current) {
      ring.current.position.copy(query.current.position);
      ring.current.lookAt(0, 0, 0);
      const s = 1 + ((performance.now() * 0.0006) % 1) * 2;
      ring.current.scale.setScalar(s);
      (ring.current.material as THREE.MeshBasicMaterial).opacity =
        0.5 * (1 - ((performance.now() * 0.0006) % 1));
    }
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[6, 6, 6]} intensity={0.8} />
      <pointLight position={[-6, -4, 2]} intensity={0.5} color="#ec4899" />

      <OrbitControls enablePan={false} autoRotate={false} enableDamping dampingFactor={0.1} />

      <group ref={group}>
        {/* document chunks */}
        {points.map((p, i) => {
          const hit = retrievedSet.has(i);
          const color = CLUSTERS[p.cluster].color;
          return (
            <mesh key={i} position={p.pos}>
              <sphereGeometry args={[hit ? 0.11 : 0.06, 16, 16]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={hit ? 1.1 : 0.25}
                transparent
                opacity={hit ? 1 : 0.42}
              />
            </mesh>
          );
        })}

        {/* retrieval lines from query to top-k */}
        {retrieved.map((i) => (
          <Line
            key={`l-${i}`}
            points={[target.pos, points[i].pos]}
            color="#ffffff"
            lineWidth={1.5}
            transparent
            opacity={0.7}
          />
        ))}

        {/* query vector */}
        <mesh ref={query} position={target.pos}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#a855f7"
            emissiveIntensity={1.4}
          />
        </mesh>
        <mesh ref={ring}>
          <ringGeometry args={[0.22, 0.26, 48]} />
          <meshBasicMaterial color="#a855f7" transparent opacity={0.5} side={THREE.DoubleSide} />
        </mesh>

        {/* cluster labels */}
        {CLUSTERS.map((c) => (
          <Html
            key={c.name}
            position={[c.center[0], c.center[1] + 2.4, c.center[2]]}
            center
            style={{ pointerEvents: "none" }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: c.color,
                background: "rgba(0,0,0,0.45)",
                padding: "2px 8px",
                borderRadius: 999,
                whiteSpace: "nowrap",
                backdropFilter: "blur(4px)",
              }}
            >
              {c.name}
            </div>
          </Html>
        ))}
      </group>
    </>
  );
}

export default function VectorSearch3D() {
  const points = useMemo(buildPoints, []);
  const [queryKey, setQueryKey] = useState<keyof typeof QUERY_TARGETS>("rate");
  const [retrieved, setRetrieved] = useState<number[]>([]);
  const [searching, setSearching] = useState(false);

  function runSearch(key: keyof typeof QUERY_TARGETS) {
    setQueryKey(key);
    setSearching(true);
    const target = QUERY_TARGETS[key].pos;
    const ranked = points
      .map((p, i) => ({
        i,
        d:
          (p.pos[0] - target[0]) ** 2 +
          (p.pos[1] - target[1]) ** 2 +
          (p.pos[2] - target[2]) ** 2,
      }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 5)
      .map((x) => x.i);
    setTimeout(() => {
      setRetrieved(ranked);
      setSearching(false);
    }, 350);
  }

  const target = QUERY_TARGETS[queryKey];
  const retrievedPoints = retrieved
    .map((i) => ({ ...points[i], cluster: points[i].cluster }))
    .sort((a, b) => a.cluster - b.cluster);

  return (
    <section id="vector" className="mx-auto max-w-6xl px-4 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
          Interactive · drag to orbit
        </div>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Vector search, in 3D
        </h2>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          Each dot is a document chunk embedded into vector space. Nearby dots are
          semantically similar — they cluster by topic. Pick a question and the
          retriever lights up the closest passages it would feed to the LLM.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-5">
        {/* canvas */}
        <div className="card relative overflow-hidden p-0 lg:col-span-3">
          <div className="h-[360px] w-full sm:h-[460px]">
            <Canvas
              camera={{ position: [0, 1.5, 11], fov: 45 }}
              dpr={[1, 2]}
              fallback={null}
            >
              <color attach="background" args={["#070710"]} />
              <Scene points={points} queryKey={queryKey} retrieved={retrieved} />
            </Canvas>
          </div>
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            {(Object.keys(QUERY_TARGETS) as (keyof typeof QUERY_TARGETS)[]).map((k) => (
              <button
                key={k}
                onClick={() => runSearch(k)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  queryKey === k
                    ? "bg-gradient-to-r from-brand to-accent-violet text-white shadow"
                    : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {QUERY_TARGETS[k].q}
              </button>
            ))}
          </div>
        </div>

        {/* side panel: results */}
        <div className="card flex flex-col gap-4 p-5 lg:col-span-2">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Query vector</p>
            <p className="font-semibold">{target.q}</p>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Retrieved context (top-5)
              </p>
              {searching && (
                <span className="text-xs text-accent-cyan">searching…</span>
              )}
            </div>
            {retrievedPoints.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-400 dark:border-white/10">
                Pick a question to run the retrieval.
              </p>
            ) : (
              <ul className="space-y-2">
                {retrievedPoints.map((p, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white/50 p-2 text-sm dark:border-white/10 dark:bg-white/5"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ background: CLUSTERS[p.cluster].color }}
                    />
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      [Source {i + 1}]
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">{p.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-auto rounded-xl bg-gradient-to-r from-brand/10 via-accent-violet/10 to-accent-cyan/10 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Generated answer
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-100">
              {retrieved.length ? target.ans : "—"}
            </p>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-400">
            Illustrative. Positions are synthetic; a real system uses dense
            embeddings (BGE-large / MPNet) and FAISS L2 search, as in the original
            project.
          </p>
        </div>
      </div>
    </section>
  );
}
