import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { Alegreya, Grenze_Gotisch } from "next/font/google";
import "./globals.css";
import "./toys.css";

const display = Grenze_Gotisch({ subsets: ["latin"], variable: "--display", display: "swap" });
const body = Alegreya({ subsets: ["latin"], style: ["normal", "italic"], variable: "--body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://me.tutla.net"),
  title: { default: "TutlaMC", template: "%s · TutlaMC" },
  description:
    "print(\"Hello World!\"); I'm TutlaMC, an indie dev with a few other skills and accolades",
  icons: { icon: "/icon.png" },
  openGraph: { title: "TutlaMC: local indie dev", url: "https://me.tutla.net", type: "website" },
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
