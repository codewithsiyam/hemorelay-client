"use client";

import React, { useEffect, useRef, useState } from "react";
import { MessageCircleHeart, Send, ShieldAlert, X } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  disclaimer?: string;
}

const SUGGESTIONS = [
  "Who is eligible to donate blood?",
  "How should I prepare before donating?",
  "What happens during blood donation?",
  "What aftercare should I follow?",
];

const WELCOME: ChatMessage = {
  role: "assistant",
  text: "Hello! I am the HEMORELAY Blood Donation Assistant. Ask me about donor eligibility, preparation, the donation process, or aftercare.",
  disclaimer:
    "General educational information only — consult a qualified healthcare professional for personal medical advice.",
};

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);

  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view whenever the thread grows.
  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, sending, open]);

  // Move focus into the input when opened; Escape closes and restores focus.
  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 0);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim().slice(0, 500);
    if (!trimmed || sending) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setSending(true);
    try {
      const data = await apiFetch<{
        reply: string;
        disclaimer: string;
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
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            err instanceof Error && err.message
              ? err.message
              : "Unable to reach the assistant right now. Please try again shortly.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-5 sm:right-5" data-chatbot>
      {open ? (
        <div
          role="dialog"
          aria-label="Blood Donation Assistant"
          className="flex h-[min(540px,calc(100vh-6rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-slate-900 to-slate-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600/90 text-white">
                <MessageCircleHeart className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight">Blood Donation Assistant</p>
                <p className="text-[11px] text-slate-300">Eligibility · Preparation · Aftercare</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close chatbot"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-700 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label="Chat conversation"
            className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-3.5 text-sm thin-scrollbar"
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={
                  m.role === "user"
                    ? "ml-10 rounded-2xl rounded-br-sm bg-rose-700 px-3.5 py-2.5 text-white shadow-sm"
                    : "mr-6 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 shadow-sm"
                }
              >
                <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                {m.disclaimer && (
                  <p className="mt-2 flex items-start gap-1.5 border-t border-slate-100 pt-2 text-[10px] leading-relaxed text-slate-500">
                    <ShieldAlert className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                    {m.disclaimer}
                  </p>
                )}
              </div>
            ))}
            {sending && (
              <div
                className="mr-6 inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm"
                role="status"
                aria-label="Assistant is typing"
              >
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
                <span className="ml-1 text-[11px] text-slate-500">Thinking…</span>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 bg-white px-3 py-2.5">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => void sendMessage(q)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10.5px] font-medium text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-800 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <label htmlFor="chatbot-input" className="sr-only">
                Ask the blood donation assistant
              </label>
              <input
                ref={inputRef}
                id="chatbot-input"
                type="text"
                maxLength={500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about eligibility, aftercare…"
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 transition placeholder:text-slate-400 focus:border-rose-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-700 text-white transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open blood donation assistant"
          className="flex items-center gap-2 rounded-full bg-rose-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-950/20 transition hover:bg-rose-800"
        >
          <MessageCircleHeart className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">Blood Donation Help</span>
        </button>
      )}
    </div>
  );
}
