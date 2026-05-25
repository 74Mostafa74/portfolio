import type { Metadata } from "next";
import { Instrument_Serif, Funnel_Display, Inter_Tight, JetBrains_Mono, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { MenuProvider } from "@/components/MenuContext";
import { HeroReadyProvider } from "@/components/HeroReadyContext";
import Menu from "@/components/Menu";
import Nav from "@/components/Nav";
import CursorDot from "@/components/CursorDot";

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const funnelDisplay = Funnel_Display({
  variable: "--font-funnel-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mostafa — Designer & Developer",
  description: "Portfolio of Mostafa — building bold interfaces, identities, and web experiences.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${instrumentSerif.variable} ${funnelDisplay.variable} ${interTight.variable} ${jetbrainsMono.variable} ${barlowCondensed.variable}`}
    >
      <body>
        <HeroReadyProvider>
          <MenuProvider>
            <Nav />
            <SmoothScroll>
              <div id="page-shell">{children}</div>
            </SmoothScroll>
            <Menu />
          </MenuProvider>
        </HeroReadyProvider>
        <CursorDot />
      </body>
    </html>
  );
}
