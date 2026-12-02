import type { Metadata } from "next";
import { Anton, Archivo } from "next/font/google";
import "./globals.css";
import BackgroundMusic from "@/components/BackgroundMusic";
import ClickSound from "@/components/ClickSound";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackgroundEffects from "@/components/BackgroundEffects";
import Providers from "@/components/Providers";

// Animation-page fonts (see README "Restyle"): Anton for headings,
// Archivo for body. Loaded via next/font/google, self-hosted at build time.
const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
});

const archivo = Archivo({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "PRAY FOR PLAGUES",
  description: "THE PLAGUE HAS ARRIVED ON ROBINHOOD CHAIN.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${anton.variable} ${archivo.variable} font-sans antialiased min-h-screen flex flex-col relative bg-black text-ink`}
      >
        <Providers>
          <BackgroundEffects />
          <Navbar />
          <main className="flex-grow z-10 relative pt-24 pb-20">
            {children}
            <BackgroundMusic />
            <ClickSound />
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
