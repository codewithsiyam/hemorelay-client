import type { Metadata, Viewport } from "next";
import { Manrope, Montserrat } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { PreferencesProvider } from "@/features/preferences/PreferencesProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { LazyChatbot } from "@/components/chatbot/LazyChatbot";
import { CommandPalette } from "@/components/command/CommandPalette";
import { PwaRegister } from "@/components/pwa/PwaRegister";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://hemorelay.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "HEMORELAY — Connecting Donors. Delivering Hope.",
    template: "%s | HEMORELAY",
  },
  description:
    "HEMORELAY Blood Donation & Donor Management System connects voluntary donors with patients across all 64 districts of Bangladesh.",
  applicationName: "HEMORELAY",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/images/brand/favicon.svg", type: "image/svg+xml" },
      { url: "/images/brand/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/images/brand/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      {
        url: "/images/brand/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  openGraph: {
    type: "website",
    siteName: "HEMORELAY",
    title: "HEMORELAY — Connecting Donors. Delivering Hope.",
    description:
      "Find verified pending blood requests across Bangladesh and respond as a donor.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "HEMORELAY — Connecting Donors. Delivering Hope.",
    description: "Bangladesh blood donation request & donor coordination platform.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#172B4D" },
    { media: "(prefers-color-scheme: dark)", color: "#0A1424" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `(function(){try{var stored=localStorage.getItem('hemorelay_theme')||localStorage.getItem('pb_theme');var dark=stored?stored==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(dark){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${montserrat.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-rose-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <PreferencesProvider>
          <AuthProvider>
            <MotionProvider>
              {children}
              <LazyChatbot />
              <CommandPalette />
              <PwaRegister />
              <Toaster position="top-right" richColors closeButton />
            </MotionProvider>
          </AuthProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
