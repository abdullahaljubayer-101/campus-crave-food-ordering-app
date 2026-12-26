import type { Metadata, Viewport } from "next";
import { Anek_Bangla } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

// One family for English and Bangla, so the taka sign matches the numbers.
const anek = Anek_Bangla({ subsets: ["latin", "bengali"], axes: ["wdth"], variable: "--font-anek", display: "swap" });

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Campus Crave", template: "%s | Campus Crave" },
  description: "Order food from the canteens on campus and collect it when it is ready.",
};
export const viewport: Viewport = { themeColor: "#14532d" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={anek.variable}>
      <body>{children}</body>
    </html>
  );
}
