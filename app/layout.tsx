import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "FinSniper AI — IB, M&A & Private Equity Job & Lead Sniper",
  description:
    "Institutional AI radar monitoring Investment Banking, M&A, Private Equity, and Corporate Finance openings via MCP servers, multi-agent scoring, tailored outreach, and Telegram alerts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#060b14] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
