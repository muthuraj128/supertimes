import type { Metadata } from "next";
import { Orbitron, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { BagDrawer } from "@/components/BagDrawer";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { StoreProvider } from "@/context/StoreContext";
import { getStoreSettings } from "@/lib/store";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SUPERTIMES | Titan, Sonata & Fastrack Watch Boutique",
  description:
    "Time defines your style. Explore authentic Titan, Sonata, and Fastrack watches at SuperTimes and order directly via WhatsApp.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getStoreSettings();

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${spaceGrotesk.variable} ${orbitron.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        <StoreProvider initialSettings={settings}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <BagDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
