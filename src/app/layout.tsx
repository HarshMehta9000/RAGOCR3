import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "./components/ThemeProvider";

export const metadata: Metadata = {
  title: "Triple-Ocr-Rag · Interactive RAG Demo",
  description:
    "An interactive showcase of Retrieval-Augmented Generation for mortgage documents — 3D vector search, the RAG pipeline explained, the 3 OCR pipelines compared, and a live demo. Deployable on Vercel/Netlify free tier.",
};

// Prevent flash of wrong theme: set the `dark` class before hydration.
const themeScript = `(function(){try{var t=localStorage.getItem('ocr-theme');if(!t){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
