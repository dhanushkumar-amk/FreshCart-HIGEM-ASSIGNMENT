import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { catalog } from "@/server/catalog";
import { Providers } from "@/components/store-provider";
import { Shell } from "@/components/shell";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "FreshCart — Good food, thoughtfully planned",
  description:
    "Plan a meal, shop your list and keep your grocery budget in sight. A fictional student grocery store.",
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await catalog();
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <a href="#content" className="skip">
          Skip to content
        </a>
        <Providers {...data}>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
