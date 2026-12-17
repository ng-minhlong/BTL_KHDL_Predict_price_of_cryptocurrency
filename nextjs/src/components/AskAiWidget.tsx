"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Sparkles, X, Send } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  "Giải thích vì sao mô hình tốt nhất đạt kết quả cao nhất?",
  "So sánh 10 mô hình đang dùng",
  "RMSE, MAE, MAPE, R² nghĩa là gì?",
];

export function AskAiWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Xin chào! Tôi là QuantCrypto AI. Bạn cần giải thích về mô hình ML, chỉ số đánh giá hay dữ liệu dự báo nào?",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ask-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages, pageContext: pathname }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [...prev, { role: "assistant", content: `Lỗi: ${data.error || res.statusText}` }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Không thể kết nối tới Ask AI API." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs font-semibold shadow-lg transition-colors"
        >
          <Sparkles className="w-4 h-4" /> Ask AI
        </button>
      ) : (
        <div className="w-80 sm:w-96 bg-white rounded-xl border border-[#e2e8f0] shadow-xl flex flex-col overflow-hidden max-h-[520px]">
          <div className="px-4 py-3 bg-[#1d4ed8] text-white flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles className="w-4 h-4" /> Ask QuantCrypto AI
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close Ask AI">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs bg-[#f8fafc]">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-lg whitespace-pre-wrap leading-relaxed ${
                  m.role === "user"
                    ? "bg-[#1d4ed8] text-white ml-8"
                    : "bg-white border border-[#e2e8f0] text-[#0f172a] mr-6"
                }`}
              >
                {m.content}
              </div>
            ))}
            {loading && (
              <div className="p-2.5 rounded-lg bg-white border border-[#e2e8f0] text-[#64748b] mr-6">
                Đang phân tích...
              </div>
            )}
          </div>

          <div className="px-3 py-2 border-t border-[#e2e8f0] bg-white flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="text-[10px] px-2 py-1 rounded-md bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#475569] truncate max-w-full"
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
            className="p-2.5 border-t border-[#e2e8f0] bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về mô hình, chỉ số, dự báo..."
              className="flex-1 px-3 py-1.5 text-xs border border-[#e2e8f0] rounded-lg focus:outline-none focus:border-[#1d4ed8]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-50 text-white"
              aria-label="Send"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
