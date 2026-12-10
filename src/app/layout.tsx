import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

// Variable fonts: self-hosted by next/font, no render-blocking Google request.
// The CSS variables exposed to Tailwind are mapped in globals.css.
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "TITIKWARGA — Aspirasi & Pantauan Fasilitas Kampung RT 03",
  description:
    "Laporkan dan pantau perbaikan jalan, lampu, saluran air, kebersihan, dan keamanan lingkungan kampung RT 03 / RW 05.",
  openGraph: {
    locale: "id_ID",
    title: "TITIKWARGA — Aspirasi & Pantauan Fasilitas Kampung RT 03",
    description:
      "Satu titik untuk menyuarakan dan memantau perbaikan fasilitas lingkungan kampung.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
