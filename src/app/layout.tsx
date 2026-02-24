import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Typr — Multiplayer Type Racing",
  description:
    "Challenge your friends to a real-time type race. Compete head-to-head in peer-to-peer multiplayer, practice solo, or race against bots. No sign-up required.",
  keywords: [
    "typing game",
    "type racer",
    "multiplayer typing",
    "typing speed test",
    "WPM test",
    "keyboard racing",
    "typing practice",
  ],
  authors: [{ name: "Henry Tolenaar" }],
  creator: "Henry Tolenaar",
  metadataBase: new URL("https://typr.vercel.app"),
  openGraph: {
    title: "Typr — Multiplayer Type Racing",
    description:
      "Challenge your friends to a real-time type race. Compete head-to-head, practice solo, or race against bots.",
    siteName: "Typr",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Typr — Multiplayer Type Racing",
    description:
      "Challenge your friends to a real-time type race. Compete head-to-head, practice solo, or race against bots.",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Typr",
              description:
                "A real-time multiplayer type racing game. Compete head-to-head via peer-to-peer connections, practice solo, or race against bots.",
              applicationCategory: "Game",
              operatingSystem: "Web",
              author: {
                "@type": "Person",
                name: "Henry Tolenaar",
              },
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
              genre: "Typing Game",
              gamePlatform: "Web Browser",
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "VideoGame",
              name: "Typr",
              description:
                "Multiplayer type racing game with peer-to-peer connectivity",
              numberOfPlayers: {
                "@type": "QuantitativeValue",
                minValue: 1,
                maxValue: 8,
              },
              gameItem: {
                "@type": "Thing",
                name: "Typing Speed Test",
              },
              author: {
                "@type": "Person",
                name: "Henry Tolenaar",
              },
            }),
          }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
        <footer className="footer">
          Developed by{" "}
          <a
            href="https://github.com/henrytolenaar"
            target="_blank"
            rel="noopener noreferrer"
          >
            Henry Tolenaar
          </a>
        </footer>
      </body>
    </html>
  );
}
