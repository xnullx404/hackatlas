import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});
const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hackatlas.me"),
  title: {
    default: "HackAtlas — The Open-Source Cybersecurity Intelligence Platform",
    template: "%s · HackAtlas",
  },
  description:
    "Discover the tools. Understand the ecosystem. Master the knowledge. HackAtlas maps open-source cybersecurity tools from GitHub — track project health, explore connected technologies, and learn through interactive missions.",
  keywords: [
    "ethical hacking tools",
    "open source security tools",
    "penetration testing",
    "OSINT",
    "bug bounty tools",
    "cybersecurity intelligence",
    "cybersecurity",
  ],
  openGraph: {
    type: "website",
    siteName: "HackAtlas",
    title: "HackAtlas — The Open-Source Cybersecurity Intelligence Platform",
    description:
      "Discover the tools. Understand the ecosystem. Master the knowledge.",
    url: "https://hackatlas.me",
  },
  twitter: {
    card: "summary_large_image",
    title: "HackAtlas — The Open-Source Cybersecurity Intelligence Platform",
    description:
      "Discover the tools. Understand the ecosystem. Master the knowledge.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable} ${grotesk.variable}`}>
      <body className="relative flex min-h-screen flex-col overflow-x-clip">
        {/* Ambient atlas backdrop: coordinate grid + topographic contours */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 bg-grid-fine bg-grid-fine [mask-image:radial-gradient(ellipse_90%_70%_at_50%_0%,black,transparent)]"
        />
        <div
          aria-hidden="true"
          className="bg-topo-2 pointer-events-none fixed inset-0 -z-10 opacity-70"
        />
        <AuthProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
