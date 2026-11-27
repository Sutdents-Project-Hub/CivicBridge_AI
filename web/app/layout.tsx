import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
export const metadata: Metadata = {
  title: "CivicBridge AI｜把你會的，放在需要的地方",
  description:
    "從你的時間、技能與興趣出發，找到適合的志工服務。合成活動示範，資格由規則檢查，最終由人確認。",
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body className={GeistSans.variable}>{children}</body>
    </html>
  );
}
