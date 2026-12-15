import type { Metadata, Viewport } from "next";
import "@fontsource/kanit/400.css";
import "@fontsource/kanit/500.css";
import "@fontsource/kanit/600.css";
import "@fontsource/kanit/700.css";
import "@fontsource/kanit/800.css";
import "@fontsource/mali/500.css";
import "@fontsource/mali/600.css";
import "@fontsource/mali/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "KUBprit! (คับ-ปริต! จับโป๊ะก๊วนออฟฟิศ) — AI Arcade on KUB Chain",
  description:
    "เกมตู้สืบสวนคดีป่วนออฟฟิศความเร็วสูงแนวตลกน่ารัก ซักฟอกผู้ต้องสงสัยตัวการ์ตูน SVG สุดป่วน ภายใน 90 วินาที ลุ้นรางวัลสูงสุด 0.30 tKUB บน KUB Testnet!",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#FEF6E4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="h-full antialiased">
      <body className="min-h-full bg-[#FEF6E4] text-slate-900 font-sans selection:bg-amber-300 selection:text-slate-900">
        {children}
      </body>
    </html>
  );
}
