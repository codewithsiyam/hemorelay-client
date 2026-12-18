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
  title: "HEMORELAY — Connecting Donors. Delivering Hope.",
  description:
    "HEMORELAY Blood Donation & Donor Management System connecting voluntary donors with patients across all 64 districts of Bangladesh.",
  icons: {
    icon: "/favicon.svg",
    apple: "/brand/icon-192.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="min-h-screen bg-[#F7F9FC] font-sans text-[#14243A] antialiased">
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
