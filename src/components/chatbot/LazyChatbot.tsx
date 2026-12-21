"use client";

import dynamic from "next/dynamic";

/**
 * The chatbot is only downloaded after first paint, keeping its panel code out
 * of the critical bundle for every page.
 */
const ChatbotWidget = dynamic(
  () => import("./ChatbotWidget").then((mod) => mod.ChatbotWidget),
  { ssr: false, loading: () => null }
);

export function LazyChatbot() {
  return <ChatbotWidget />;
}
