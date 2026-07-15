import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AFICI Demo — Agent-Facilitated Inline Checkout",
  description: "A demo showcasing AI-assisted inline checkout powered by Stripe",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
