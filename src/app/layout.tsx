import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Triple-Ocr-Rag · Free-tier Demo",
  description:
    "A lightweight RAG demo for mortgage document Q&A, deployable on Vercel/Netlify free tier. Bring your own Groq API key.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
