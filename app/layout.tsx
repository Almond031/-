import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "漫游笺 · 旅行盖章档案与小红书内容工坊",
  description:
    "把每一段路盖成一张章：旅行记录、攻略与随感双写、作家笔调文案生成。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
