import type { Viewport } from "next";
import { Anek_Devanagari, Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Shell } from "@/components/Shell";
import { isLocale, locales } from "@/lib/routes";
import "../globals.css";

// Manrope for Latin text and figures, Anek Devanagari for Hindi and Marathi: both plain, open and variable in weight.
const latin = Manrope({ subsets: ["latin"], variable: "--font-latin" });
const devanagari = Anek_Devanagari({ subsets: ["devanagari"], variable: "--font-devanagari", preload: false });

export const viewport: Viewport = { themeColor: "#006747" };
export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export default async function RootLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} data-scroll-behavior="smooth" className={`${latin.variable} ${devanagari.variable}`}>
      <body><Shell locale={lang}>{children}</Shell></body>
    </html>
  );
}
