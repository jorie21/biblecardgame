import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Simple Tribe Matcher",
  description: "A simple Bible category matching game for everyone.",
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
