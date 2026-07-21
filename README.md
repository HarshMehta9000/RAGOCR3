# TripleOCR-Rag — Interactive RAG walkthrough

**Live:** _link will appear here after deploy_ · **Demos:** `public/` GIFs

<p align="center">
  <img src="public/pipeline-flow.gif" width="100%" alt="Animated pipeline: a document flowing through ingest → extract → chunk → embed → retrieve → rerank → cited answer" />
</p>
<p align="center">
  <img src="public/vector-search.gif" width="49%" alt="Interactive 3D vector retrieval across domains" />
  <img src="public/site-tour.gif" width="49%" alt="Tour of the site" />
</p>

A mature, multimodal walkthrough of **Retrieval-Augmented Generation**, deployable on the
**free tiers of Vercel or Netlify**. It explains how RAG works (architectures, hybrid
search, embeddings), shows an accurate interactive 3D view of vector retrieval, covers
where RAG fails, and details the evals and guardrails that keep it trustworthy — then lets
you run the pipeline with your own models.

Adapted from the original
[Triple-Ocr-Rag](https://github.com/HarshMehta9000/Triple-Ocr-Rag) project.

## What it covers

- **Understanding RAG** — the four stages, families of RAG (Naive, Advanced, Modular,
  Self-RAG, Corrective, RAG-Fusion, GraphRAG), embedding families (sparse, dense,
  late-interaction, multimodal), and hybrid search with reranking.
- **Vector retrieval in 3D** — an interactive point cloud where document chunks cluster by
  domain; pick a question and watch true nearest-neighbor retrieval light up the context.
- **Where RAG fails** — chunking, embedding, retrieval, and generation failure modes.
- **Evals & guardrails** — retrieval metrics (Recall@k, MRR, NDCG), generation metrics
  (Faithfulness, context precision/recall), input/output guardrails, and frameworks.
- **Live demo** — bring your own models.

## Multimodal input

- **PDF** — embedded text extracted (`unpdf`).
- **Image** — transcribed by a vision-capable model you configure (multimodal chat).
- **Text** — pasted directly.

Scanned/image-only PDFs aren't OCR'd locally on free tier — attach them as an image so a
vision model transcribes them.

## Bring your own models (no vendor lock-in)

No provider is hard-coded. You configure up to **three** model slots, each pointing at any
**OpenAI-compatible** `/chat/completions` endpoint (OpenAI, Together, Mistral, Anyscale,
Ollama, vLLM, …). For each slot you set a label, base URL, model name, and API key, then
pick which slot to run a query with. Keys live only in your browser's `localStorage` and
are sent solely as the Authorization header for your own request over HTTPS — never logged
or persisted server-side.

## Security & privacy (actually enforced, not just claimed)

This demo implements real guardrails on both sides of the model, so the claims are honest:

- **Input masking** (`src/lib/pii.ts`): identifiers (email, SSN, phone, card, DOB, labelled
  MRN/Member/Account/Policy/Claim numbers) and **secrets** (OpenAI/Groq-style keys, AWS
  `AKIA*`, JWTs) are detected and masked *before* chunking, retrieval, and generation. The
  model only ever sees de-identified text.
- **Output scan**: the model's answer is re-scanned for any leaked identifier or secret and
  redacted in-place before it is returned to the UI. Each response reports
  `security.inputMasked` and `security.leaksBlocked`.
- **Trust boundary / vault pattern**: the live pipeline illustrates the recommended
  production shape — a reversible token vault inside your VPC that holds the mapping, while
  only masked tags traverse the network. (The reference deployment masks in-process; a
  self-hosted deployment keeps the vault fully on-prem so raw PHI never leaves the company.)
- **No key exposure**: model keys are client-side only; they are never embedded in prompts,
  documents, or responses, and the output guardrail would redact one if it ever appeared.

Pattern-based detection is intentionally conservative. Production systems layer NER
(Microsoft Presidio, spaCy, AWS Comprehend Medical) and a managed tokenization vault on top
of the same two-stage guardrail contract.

## How the demo retrieval works (and its limits)

This demo uses **Okapi BM25** sparse retrieval (pure TS, no torch/FAISS) so it fits
free-tier serverless limits. The explainer section covers how production systems fuse BM25
with dense embeddings (BGE / E5 / MPNet) via reciprocal rank fusion and a cross-encoder
reranker — the same stack the original project uses.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run test:rag   # chunking + BM25 unit tests
```

## Deploy

### Vercel
```bash
npm i -g vercel
vercel --prod
```
Or import the repo at <https://vercel.com/new> (Next.js preset, no env vars needed).

### Netlify
```bash
npm i -g netlify-cli
netlify deploy --prod
```
Build command `npm run build`, publish `.next`, with the `@netlify/plugin-nextjs` plugin
(already declared in `netlify.toml`).

## Project layout

```
src/
  app/
    api/ask/route.ts        # provider-agnostic, multimodal: extract → chunk → BM25 → generate
    components/              # Hero, RagExplainer, VectorSearch3D, FailureModes, EvalsGuardrails, Demo, …
    layout.tsx, page.tsx, globals.css
  lib/
    rag.ts                  # semantic chunking + Okapi BM25
    pdf.ts                  # unpdf wrapper
    models.ts               # 3-slot OpenAI-compatible model config
vercel.json, netlify.toml
```

## Free-tier limits to be aware of
- Max upload: 8 MB (client-enforced).
- First 200k characters indexed per request.
- Top-5 retrieved chunks sent as context.
- Node runtime, up to 60 s.

## License
Demo code: MIT. Original project © Harsh Mehta — see the upstream repo.
