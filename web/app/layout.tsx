import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
export const metadata: Metadata = {
  title: "CivicBridge AI | Find your place to volunteer",
  description:
    "Find volunteer opportunities that fit your time, skills and interests. Synthetic demo with explainable eligibility checks and human oversight.",
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={GeistSans.variable}>{children}</body>
    </html>
  );
}
