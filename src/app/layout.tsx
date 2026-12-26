import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { catalog } from "@/server/catalog";
import { Providers } from "@/components/store-provider";
import { Shell } from "@/components/shell";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "FreshCart — Fresh groceries, smartly planned",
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
    <html lang="en" className={inter.variable}>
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
