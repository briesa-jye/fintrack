import type { Metadata } from "next";
import { Figtree, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], display: "swap" });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });
const jb = JetBrains_Mono({ variable: "--font-jb", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Fintrack | Your whole wealth in one place",
  description: "Track shares, property, super, cash, crypto, other assets and debt in one place. See your net worth, plan your goals and get ready for tax time.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={`${figtree.variable} ${manrope.variable} ${jb.variable}`}>
      <body>{children}</body>
    </html>
  );
}
