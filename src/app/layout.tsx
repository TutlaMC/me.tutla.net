import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { Alegreya, Grenze_Gotisch } from "next/font/google";
import "./globals.css";
import "./toys.css";

const display = Grenze_Gotisch({ subsets: ["latin"], variable: "--display", display: "swap" });
const body = Alegreya({ subsets: ["latin"], style: ["normal", "italic"], variable: "--body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://me.tutla.net"),
  title: { default: "TutlaMC: a realm of works", template: "%s · TutlaMC" },
  description:
    "The portfolio of TutlaMC, founder of Tutla Studios, as one illuminated scroll with halls to open and games to play. Skills, awards, Minecraft mods, programming languages, Discord tools and more.",
  icons: { icon: "/icon.png" },
  openGraph: { title: "TutlaMC: a realm of works", url: "https://me.tutla.net", type: "website" },
};

export const viewport: Viewport = { themeColor: "#1d1610", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Pages must be rendered per request, or their scripts would lack the nonce that proxy.ts sets.
  await connection();
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
