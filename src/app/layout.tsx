import type { Metadata, Viewport } from "next";
import { Host_Grotesk } from "next/font/google";
import "./globals.css";

const font = Host_Grotesk({ variable: "--font", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.nirachain.com"),
  title: "Nirachain: the general-purpose blockchain for the modern era",
  description: "A general-purpose, Ethereum-compatible blockchain built to run payments, games, media, learning and trade side by side, powered by NIRA.",
  openGraph: { type: "website", siteName: "Nirachain", url: "/" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#080d0b", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={font.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
