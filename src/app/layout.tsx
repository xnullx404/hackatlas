import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hackatlas.me"),
  title: {
    default: "HackAtlas — Open-Source Ethical Hacking Tools Directory",
    template: "%s · HackAtlas",
  },
  description:
    "HackAtlas maps the best open-source ethical hacking tools from GitHub — recon, web testing, network, password auditing, forensics, and blue-team defense — with install commands and usage examples.",
  keywords: [
    "ethical hacking tools",
    "open source security tools",
    "penetration testing",
    "OSINT",
    "bug bounty tools",
    "cybersecurity",
  ],
  openGraph: {
    type: "website",
    siteName: "HackAtlas",
    title: "HackAtlas — Open-Source Ethical Hacking Tools Directory",
    description:
      "A curated atlas of open-source ethical hacking tools from GitHub, mapped by category and difficulty.",
    url: "https://hackatlas.me",
  },
  twitter: {
    card: "summary_large_image",
    title: "HackAtlas — Open-Source Ethical Hacking Tools Directory",
    description:
      "A curated atlas of open-source ethical hacking tools from GitHub, mapped by category and difficulty.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="flex min-h-screen flex-col">
        <AuthProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
