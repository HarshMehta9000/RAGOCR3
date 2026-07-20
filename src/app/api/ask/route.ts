import { NextResponse } from "next/server";
import { chunkText, retrieve, buildContext } from "@/lib/rag";
import { extractPdfText } from "@/lib/pdf";

export const runtime = "nodejs";
export const maxDuration = 60; // works on Vercel; Netlify respects via config

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

interface AskBody {
  apiKey: string;
  question: string;
  text?: string;
  pdfBase64?: string; // base64-encoded PDF bytes
  fileName?: string;
  model?: string;
  k?: number;
}

export async function POST(req: Request) {
  let body: AskBody;
  try {
    body = (await req.json()) as AskBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { apiKey, question, text, pdfBase64, model, k } = body;

  if (!apiKey || !/^gsk_[A-Za-z0-9_]{20,}$/.test(apiKey)) {
    return NextResponse.json(
      { error: "Missing or malformed Groq API key." },
      { status: 400 },
    );
  }
  if (!question || question.trim().length < 3) {
    return NextResponse.json(
      { error: "Please provide a question." },
      { status: 400 },
    );
  }

  // 1. Get raw text from paste or PDF.
  let raw = text?.trim() ?? "";
  let pageCount = 1;
  if (!raw && pdfBase64) {
    try {
      const bytes = Buffer.from(pdfBase64, "base64");
      const out = await extractPdfText(bytes);
      raw = out.text;
      pageCount = out.pages;
    } catch (e) {
      return NextResponse.json(
        {
          error:
            "Could not read PDF. It may be a scanned/image-only document. This demo extracts embedded text only — for scanned PDFs, run the original notebooks locally with DocTR/Tesseract.",
          detail: e instanceof Error ? e.message : String(e),
        },
        { status: 422 },
      );
    }
  }
  if (!raw || raw.length < 20) {
    return NextResponse.json(
      {
        error:
          "No readable text found. Paste text or upload a text-based PDF (not a scanned image).",
      },
      { status: 400 },
    );
  }

  // Cap input size to stay within function memory/time limits.
  const MAX_CHARS = 200_000;
  if (raw.length > MAX_CHARS) raw = raw.slice(0, MAX_CHARS);

  // 2. Chunk + retrieve.
  const chunks = chunkText(raw, 800, 150, pageCount);
  const topK = retrieve(question, chunks, k ?? 5);
  if (topK.length === 0 || topK[0].score === 0) {
    return NextResponse.json({
      answer:
        "I couldn't find any relevant passages for that question in the provided document.",
      sources: [],
      pageCount,
    });
  }
  const context = buildContext(topK);

  // 3. Generate with Groq (user-supplied key, proxied so it never touches logs).
  const usedModel = model || DEFAULT_MODEL;
  const messages = [
    {
      role: "system",
      content:
        "You are a precise mortgage-document analyst. Answer the user's question using ONLY the provided sources. " +
        "If the answer is not present, say so. Cite sources by their [Source N] tag. " +
        "Be concise and factual. Do not invent numbers, dates, names, or clause references.",
    },
    {
      role: "user",
      content: `Sources:\n${context}\n\nQuestion: ${question}\n\nAnswer (cite [Source N]):`,
    },
  ];

  let groqResp: Response;
  try {
    groqResp = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: usedModel,
        messages,
        temperature: 0.2,
        max_tokens: 700,
      }),
    });
  } catch {
    return NextResponse.json(
      { error: "Network error reaching Groq. Try again." },
      { status: 502 },
    );
  }

  if (!groqResp.ok) {
    const errText = await groqResp.text();
    let message = `Groq error (${groqResp.status}).`;
    try {
      const j = JSON.parse(errText);
      if (j?.error?.message) message = j.error.message;
    } catch {
      /* keep default */
    }
    return NextResponse.json({ error: message }, { status: groqResp.status });
  }

  const data = await groqResp.json();
  const answer: string =
    data?.choices?.[0]?.message?.content?.trim() ??
    "(No answer returned by the model.)";

  return NextResponse.json({
    answer,
    sources: topK.map((c) => ({
      id: c.id + 1,
      page: c.page,
      score: Number(c.score.toFixed(4)),
      snippet: c.text.slice(0, 220) + (c.text.length > 220 ? "…" : ""),
    })),
    model: usedModel,
    pageCount,
    chunkCount: chunks.length,
  });
}

export function GET() {
  return NextResponse.json({
    ok: true,
    service: "triple-ocr-rag",
    endpoint: "POST /api/ask",
  });
}
