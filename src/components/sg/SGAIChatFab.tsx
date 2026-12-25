import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, X } from 'lucide-react';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

const SUGGESTIONS = [
  'Rekomendasi rute Suroboyo Bus seharian',
  'Kuliner rawon enak & murah dekat Ketintang',
  'Outfit nyaman untuk cuaca 38°C Surabaya',
];

export const SGAIChatFab: React.FC<{ mobileOffset?: boolean }> = ({
  mobileOffset = false,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Halo rek! Aku SuroBot, asisten AI wisata Surabaya. Mau cari destinasi, kuliner rawon, rute Suroboyo Bus, atau saran outfit hari ini?',
    },
  ]);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content,
    };

    const historyForApi = messages
      .filter((m) => !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          history: historyForApi,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error ||
            'Maaf, asisten AI sedang tidak tersedia. Coba beberapa saat lagi.'
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
        },
      ]);
    } catch (err) {
      const errText =
        err instanceof Error
          ? err.message
          : 'Gagal terhubung ke server AI. Periksa koneksi lalu coba lagi.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: errText,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating glowing green robot button matching Figma */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Buka SuroBot AI"
        className={`fixed right-5 z-40 w-[62px] h-[62px] rounded-full flex items-center justify-center text-white shadow-xl transition-transform hover:scale-105 active:scale-95 ${
          mobileOffset ? 'bottom-20' : 'bottom-6'
        }`}
        style={{
          background:
            'radial-gradient(circle at 30% 30%, #86E623 0%, #1F8A1C 62%, #0F5C17 100%)',
          boxShadow: '0 10px 26px rgba(25, 108, 21, 0.45), 0 0 0 3px rgba(255,255,255,0.65)',
        }}
      >
        {open ? <X className="w-7 h-7" /> : <Bot className="w-8 h-8" strokeWidth={2.1} />}
      </button>

      {/* AI Chat Panel */}
      {open ? (
        <div
          className={`fixed right-4 z-50 w-[calc(100vw-32px)] max-w-[380px] h-[500px] max-h-[72dvh] rounded-3xl bg-white shadow-2xl border flex flex-col overflow-hidden sg-fade-up ${
            mobileOffset ? 'bottom-[148px]' : 'bottom-[96px]'
          }`}
          style={{ borderColor: 'rgba(31,138,28,0.22)' }}
          role="dialog"
          aria-label="Obrolan SuroBot AI"
        >
          <div
            className="px-4 py-3 text-white flex items-center justify-between shrink-0"
            style={{
              background: 'linear-gradient(135deg, #196C15 0%, #2AA127 100%)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-display text-[14.5px] font-bold leading-none">
                  SuroBot AI
                </h3>
                <p className="text-[11px] text-white/85 mt-0.5">
                  Asisten wisata Surabaya · Gemini
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup chat"
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 sg-scroll-y p-3.5 space-y-2.5 bg-[#F4FBF3]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#1F8A1C] text-white rounded-br-md'
                      : msg.isError
                      ? 'bg-[#FFE1E3] text-[#991B1B] border border-red-200 rounded-bl-md'
                      : 'bg-white text-[#0F1F12] border border-black/8 rounded-bl-md shadow-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading ? (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md px-3.5 py-2.5 bg-white border border-black/8 text-[12.5px] text-[#344A37]">
                  SuroBot sedang mengetik...
                </div>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          {/* Quick prompts */}
          <div className="px-3 py-2 flex gap-1.5 sg-scroll-x bg-white border-t border-black/6 shrink-0">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => sendMessage(s)}
                disabled={loading}
                className="px-2.5 py-1.5 rounded-xl bg-[#EBF9E8] hover:bg-[#DCF4D7] text-[#176D15] text-[11px] font-semibold whitespace-nowrap shrink-0"
              >
                {s}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="p-2.5 bg-white border-t border-black/8 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya seputar wisata Surabaya..."
              className="flex-1 min-h-[40px] px-3.5 rounded-xl border border-black/15 text-[13px]"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Kirim pesan"
              className="w-10 h-10 rounded-xl bg-[#1F8A1C] disabled:opacity-45 text-white flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
};
