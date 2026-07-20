// Core RAG utilities: chunking + TF-IDF retrieval.
// Intentionally dependency-free (pure TS) so it fits Vercel/Netlify free-tier
// function size limits and stays fast on cold starts.
// This is a lightweight lexical-retrieval variant of the original Triple-Ocr-Rag
// project, which uses dense BGE/MPNet embeddings + FAISS. Dense embedding models
// (torch-based) cannot run on free-tier serverless due to size/timeout limits.

export interface Chunk {
  id: number;
  text: string;
  page: number;
  charStart: number;
}

const SENTENCE_SPLIT = /(?<=[.!?])\s+/;

export function chunkText(
  raw: string,
  targetSize = 800,
  overlap = 150,
  page = 1,
): Chunk[] {
  const text = raw.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!text) return [];

  const sentences = text
    .split(SENTENCE_SPLIT)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: Chunk[] = [];
  let current = "";
  let charStart = 0;
  let id = 0;

  const push = () => {
    const t = current.trim();
    if (t.length > 0) {
      chunks.push({ id: id++, text: t, page, charStart });
    }
    current = "";
  };

  for (const sentence of sentences) {
    if ((current + " " + sentence).trim().length > targetSize && current) {
      push();
      charStart += current.length;
      // carry overlap from the tail of the previous chunk
      const tail = chunks[chunks.length - 1]?.text.slice(-overlap) ?? "";
      current = tail + " " + sentence;
    } else {
      current = current ? current + " " + sentence : sentence;
    }
  }
  push();
  return chunks;
}

// Tokenize for TF-IDF: lowercase, pull word-like tokens, drop very short ones.
function tokenize(s: string): string[] {
  const matches = s.toLowerCase().match(/[a-z0-9]{2,}/g) ?? [];
  const STOP = new Set([
    "the", "and", "for", "are", "but", "not", "you", "all", "any", "can",
    "her", "was", "one", "our", "out", "has", "have", "from", "this", "that",
    "with", "will", "your", "they", "them", "their", "what", "when", "which",
    "who", "whom", "whose", "where", "why", "how", "into", "such", "than",
    "then", "there", "these", "those", "been", "were", "more", "most", "some",
    "may", "each", "other", "its", "it", "is", "in", "to", "of", "a", "an",
    "on", "or", "as", "at", "by", "be", "if", "so", "no", "we", "he", "she",
    "do", "did", "had", "having", "should", "would", "could", "shall",
  ]);
  return matches.filter((t) => !STOP.has(t));
}

export interface ScoredChunk extends Chunk {
  score: number;
}

// Simple, robust TF-IDF with cosine similarity. Pure JS, no deps.
export function retrieve(query: string, chunks: Chunk[], k = 5): ScoredChunk[] {
  if (chunks.length === 0) return [];
  const N = chunks.length;
  const df = new Map<string, number>();
  const docTokens: string[][] = chunks.map((c) => tokenize(c.text));

  for (const toks of docTokens) {
    const seen = new Set(toks);
    for (const t of seen) df.set(t, (df.get(t) ?? 0) + 1);
  }

  const idf = (term: string) => {
    const d = df.get(term) ?? 0;
    return Math.log((N + 1) / (d + 1)) + 1;
  };

  const vec = (tokens: string[]): Map<string, number> => {
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    const v = new Map<string, number>();
    let norm = 0;
    for (const [t, f] of tf) {
      const w = (f / tokens.length) * idf(t);
      v.set(t, w);
      norm += w * w;
    }
    norm = Math.sqrt(norm) || 1;
    for (const [t, w] of v) v.set(t, w / norm);
    return v;
  };

  const docVecs = docTokens.map(vec);
  const qVec = vec(tokenize(query));

  const scored = chunks.map((c, i) => {
    const dv = docVecs[i];
    let dot = 0;
    for (const [t, w] of qVec) {
      const dw = dv.get(t);
      if (dw) dot += w * dw;
    }
    return { ...c, score: dot };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k);
}

export function buildContext(scored: ScoredChunk[]): string {
  return scored
    .map(
      (c, i) =>
        `[Source ${i + 1} | page ${c.page} | score ${c.score.toFixed(3)}]\n${c.text}`,
    )
    .join("\n\n");
}
