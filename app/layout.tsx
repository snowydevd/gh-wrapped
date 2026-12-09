import type { Metadata, Viewport } from "next";
import { Archivo, Barlow_Condensed, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "./ConvexClientProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Wide, heavy grotesk for headlines and big numbers. */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
});

/** Condensed heavy italic for the "2026WRAPPED" logotype. */
const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["500", "800", "900"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  // Makes the share image URLs absolute, which social previews require.
  metadataBase: new URL("https://wrapped-github.lautarochini.dev"),
  title: "GitHub Wrapped 2026",
  description: "Your year on GitHub, wrapped.",
  // Share images come from app/opengraph-image.jpg and app/twitter-image.jpg.
  openGraph: {
    type: "website",
    siteName: "GitHub Wrapped",
    title: "GitHub Wrapped 2026",
    description: "Your year on GitHub, wrapped.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "GitHub Wrapped 2026",
    description: "Your year on GitHub, wrapped.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${archivo.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </body>
    </html>
  );
}
