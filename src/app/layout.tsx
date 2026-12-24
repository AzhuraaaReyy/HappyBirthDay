import type { Metadata, Viewport } from "next";
import { Lakki_Reddy, Pacifico, Palanquin } from "next/font/google";
import "./globals.css";

const lakkiReddy = Lakki_Reddy({
  variable: "--font-lakki-reddy",
  weight: "400",
  subsets: ["latin"],
});

const palanquin = Palanquin({
  variable: "--font-palanquin",
  weight: ["400", "600"],
  subsets: ["latin"],
});

const pacifico = Pacifico({
  variable: "--font-pacifico",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ada Yang Ultah Nihh",
  description: "Sebuah hadiah ulang tahun kecil untukmu.",
  // Halaman pribadi: jangan muncul di mesin pencari.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f7d3dc",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${lakkiReddy.variable} ${palanquin.variable} ${pacifico.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
