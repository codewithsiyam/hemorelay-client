import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact Messages" };

export default function ContactMessagesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
