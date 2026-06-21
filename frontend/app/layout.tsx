import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NyayaSetu — AI Tribunal for Government Documents",
  description:
    "We built a working AI Tribunal that explains, not just rejects, government and financial claims — and we're applying it to unlock India's ₹1L Cr+ in unclaimed family wealth.",
  keywords:
    "EPF claim, estate claim, inheritance, unclaimed wealth, insurance claim, AI tribunal, NyayaSetu, India, DigiLocker, government documents, Gemini",
  openGraph: {
    title: "NyayaSetu — AI Tribunal for Government Documents",
    description:
      "Three AI agents debate your claim in real-time: Citizen Advocate, Bureaucracy Auditor, Settlement Judge. Explainable verdicts, not opaque rejections. Built for Bharat.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
