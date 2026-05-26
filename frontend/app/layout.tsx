import type { Metadata } from "next";
import { Inter } from "next/font/google";
import WhatsAppButton from "@/components/WhatsAppButton";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TechStore — Tecnología que te mueve",
    template: "%s | TechStore",
  },
  description:
    "Laptops, smartphones, audio, monitores y accesorios. Envío gratis a todo el país. Garantía oficial.",
  keywords: [
    "tecnologia",
    "laptops",
    "smartphones",
    "auriculares",
    "monitores",
    "ecommerce tech",
  ],
  authors: [{ name: "TechStore" }],
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: SITE_URL,
    siteName: "TechStore",
    title: "TechStore — Tecnología que te mueve",
    description:
      "Laptops, smartphones, audio, monitores y accesorios. Envío gratis y garantía oficial.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TechStore",
    description: "Tecnología que te mueve.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark">
      <body className={`${inter.className} bg-black text-white antialiased`}>
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
