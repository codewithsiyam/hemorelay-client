import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { PreferencesProvider } from "@/features/preferences/PreferencesProvider";
import { ChatbotWidget } from "@/components/chatbot/ChatbotWidget";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PulseBridge BD — Connect. Donate. Save Lives.",
  description:
    "Bangladesh-focused blood donation platform connecting voluntary donors with patients in need across all 64 districts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        <PreferencesProvider>
          <AuthProvider>
            {children}
            <ChatbotWidget />
            <Toaster position="top-right" richColors />
          </AuthProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
