# Triple-Ocr-Rag — Free-tier Web Demo

A lightweight, deployable RAG (Retrieval-Augmented Generation) demo for mortgage-document
Q&A. This is a **web port** of the original
[Triple-Ocr-Rag](https://github.com/HarshMehta9000/Triple-Ocr-Rag) project, rebuilt to
run on the **free tiers of Vercel or Netlify**.

## Why a port?

The original is a set of Jupyter notebooks using PyTorch, FAISS, DocTR/EasyOCR/Tesseract,
and ~1.3 GB embedding models (BGE-large). None of that fits free-tier serverless limits
(50–250 MB function size, 10–60 s timeout, no GPU). This demo substitutes:

| Original | This demo | Why |
|---|---|---|
| DocTR / Tesseract / EasyOCR OCR | `unpdf` embedded-text extraction | No system binaries / multi-GB models |
| BGE / MPNet dense embeddings | TF-IDF + cosine similarity | Pure JS, no torch |
| FAISS vector index | In-memory cosine over chunks | No native deps |
| Groq / Replicate LLM | Groq free-tier API (your key) | Same generation quality |

The trade-off: scanned/image-only PDFs are **not** supported here (use the original
notebooks locally for those). Text-based PDFs and pasted text work fully.

## Verified

- `npm run test:rag` — 4 unit tests covering chunking, retrieval ranking, context
  formatting, and the empty-corpus edge case.
- `npm run build` — clean production build.
- End-to-end via the live server: PDF upload → text extraction → chunking →
  retrieval → Groq proxy all confirmed (a fake key returns Groq's `401`, proving the
  full pipeline runs).

## Security model (bring your own key)

- No API keys are stored in this repo, env vars, or the deployed function.
- The user enters their **own** Groq key in the UI.
- Stored in `sessionStorage` by default (cleared when the tab closes), or `localStorage`
  if "Remember" is checked — entirely client-side.
- Sent only to this site's `/api/ask` route over HTTPS, which forwards it to Groq and
  discards it immediately. Nothing is logged or persisted.
- Get a free key at <https://console.groq.com/keys>.

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Run the retrieval/chunking tests:

```bash
npm run test:rag
```

## Deploy

### Vercel (recommended)

1. Push this folder to a GitHub repo.
2. Import it at <https://vercel.com/new>.
3. Framework preset: **Next.js** (auto-detected). No env vars required.
4. Deploy. That's it.

Or via CLI:

```bash
npm i -g vercel
vercel        # preview
vercel --prod # production
```

### Netlify

1. Push this folder to a GitHub repo.
2. New site from Git at <https://app.netlify.com/start>.
3. Build command `npm run build`, publish `.next`, and add the
   `@netlify/plugin-nextjs` plugin (already in `netlify.toml`).
4. Deploy.

Or via CLI:

```bash
npm i -g netlify-cli
netlify deploy        # preview
netlify deploy --prod # production
```

## Project layout

```
src/
  app/
    api/ask/route.ts   # POST handler: extract → chunk → retrieve → Groq
    components/         # ApiKeyPanel, DocumentPanel
    layout.tsx, page.tsx, globals.css
  lib/
    rag.ts             # chunkText, retrieve (TF-IDF cosine), buildContext
    pdf.ts             # unpdf wrapper
    rag.test.ts        # node:test unit tests
vercel.json, netlify.toml
```

## Limits to be aware of (free tier)

- Max PDF upload: 8 MB (client-enforced) — keeps request body within platform limits.
- First 200k characters of a document are indexed per request.
- Top-5 retrieved chunks sent as context.
- Function runtime: Node.js, up to 60 s on Vercel / Netlify default.

## License

Demo code: MIT. Original project © Harsh Mehta — see the upstream repo.
