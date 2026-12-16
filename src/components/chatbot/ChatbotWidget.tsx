"use client";

import React, { useState } from "react";
import { MessageCircleHeart, Send, X } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  disclaimer?: string;
  mode?: "live_ai" | "curated_fallback";
  source?: string;
}

const SUGGESTIONS = [
  "Who is eligible to donate blood?",
  "How should I prepare before donating?",
  "What happens during blood donation?",
  "What aftercare should I follow?",
];

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hello! I am the PulseBridge BD Blood Donation Assistant. Ask me about donor eligibility, preparation, the donation process, or aftercare.",
      disclaimer:
        "General educational information only — consult a qualified healthcare professional for personal medical advice.",
    },
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setSending(true);
    try {
      const data = await apiFetch<{
        reply: string;
        disclaimer: string;
        mode: "live_ai" | "curated_fallback";
        source: string;
      }>("/api/chatbot/messages", {
        method: "POST",
        body: JSON.stringify({ message: trimmed }),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply,
          disclaimer: data.disclaimer,
          mode: data.mode,
          source: data.source,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            err instanceof Error
              ? err.message
              : "Unable to reach the assistant right now. Please try again shortly.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="flex h-[480px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <MessageCircleHeart className="h-5 w-5 text-rose-400" />
              <div>
                <p className="text-sm font-semibold">Blood Donation Assistant</p>
                <p className="text-[11px] text-slate-300">Educational Guide</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
              className="rounded-lg p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={
                  m.role === "user"
                    ? "ml-8 rounded-2xl rounded-br-sm bg-rose-700 px-3.5 py-2.5 text-white"
                    : "mr-6 rounded-2xl rounded-bl-sm bg-slate-100 px-3.5 py-2.5 text-slate-800"
                }
              >
                <p className="leading-relaxed">{m.text}</p>
                {m.mode && (
                  <p className="mt-1.5 text-[10px] font-medium text-slate-500">
                    {m.mode === "live_ai" ? "Live AI" : "Curated FAQ Fallback"} · {m.source}
                  </p>
                )}
                {m.disclaimer && (
                  <p className="mt-1.5 border-t border-slate-200 pt-1 text-[10px] text-slate-500">
                    {m.disclaimer}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 px-3 py-2">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {SUGGESTIONS.slice(0, 2).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-700 hover:bg-slate-100"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about eligibility, aftercare..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-rose-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-700 text-white hover:bg-rose-800 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-rose-800"
        >
          <MessageCircleHeart className="h-5 w-5" />
          <span className="hidden sm:inline">Blood Donation Help</span>
        </button>
      )}
    </div>
  );
}
