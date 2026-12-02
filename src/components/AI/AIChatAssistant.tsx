import React, { useState, useRef, useEffect } from "react";
import { Bot, Send, User, Sparkles, Shield, Terminal, Copy, Check, RefreshCw } from "lucide-react";
import { Challenge } from "../../types/cyber";
import { useToast } from "../../context/ToastContext";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

interface AIChatProps {
  currentChallenge?: Challenge | null;
}

export const AIChatAssistant: React.FC<AIChatProps> = ({ currentChallenge }) => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `Xin chào! Tôi là **CyberLab AI Advisor** – trợ lý an toàn thông tin chuyên sâu. 

Tôi có thể hỗ trợ bạn:
- Phân tích chi tiết bất kỳ thử thách an toàn thông tin nào trong danh sách
- Giải mã mã độc, reverse engineering shellcode, ransomware
- Hướng dẫn điều tra số (Forensics), phân tích gói tin PCAP, trích xuất bộ nhớ RAM Volatility
- Viết kịch bản khai thác Red Team (Python / Bash) và quy tắc phòng thủ Blue Team (YARA, Sigma, Snort, Splunk SPL)

${
  currentChallenge
    ? `🎯 **Thử thách hiện tại:** [Bài ${currentChallenge.id}] **${currentChallenge.title}** (${currentChallenge.category})`
    : "Hãy chọn một câu hỏi mẫu bên dưới hoặc nhập yêu cầu của bạn!"
}`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const quickPrompts = currentChallenge
    ? [
        `Phân tích chi tiết giải pháp cho Bài ${currentChallenge.id}: ${currentChallenge.title}`,
        `Tạo mã khai thác Python solver script cho bài ${currentChallenge.title}`,
        `Viết quy tắc phát hiện YARA & Sigma cho kỹ thuật ${currentChallenge.mitreTechnique?.name || currentChallenge.title}`
      ]
    : [
        "Phân tích cách bóc tách ICMP Data Tunneling trong Wireshark (Bài 1)",
        "Hướng dẫn khôi phục sự kiện bị xóa Event ID 1102 trong Windows (Bài 2)",
        "Giải thích toàn bộ chuỗi 7 cờ Red Team vs 7 cờ Blue Team",
        "Cách phát hiện mã độc Telegram Stealer qua bộ nhớ RAM (Bài 20)"
      ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: Message = {
      role: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      const payload: any = {
        message: query,
        challengeId: currentChallenge?.id,
        context: currentChallenge
          ? `Challenge Title: ${currentChallenge.title}, Category: ${currentChallenge.category}, Difficulty: ${currentChallenge.difficulty}, MITRE: ${currentChallenge.mitreTechnique?.id} - ${currentChallenge.mitreTechnique?.name}`
          : undefined
      };

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      const aiReply = data.reply || "Không nhận được phản hồi từ AI server.";

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: aiReply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ Có lỗi kết nối tới AI API: ${err.message}. Đang chạy ở chế độ dự phòng.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]);
      toast.error("Lỗi Kết Nối AI", err.message || "Không thể kết nối đến máy chủ trợ lý AI.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
    toast.info("Đã Sao Chép Phản Hồi AI", "Nội dung phân tích đã được lưu vào bộ nhớ tạm.");
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-[650px] shadow-2xl overflow-hidden text-slate-200">
      {/* Header */}
      <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-white text-sm sm:text-base">CyberLab AI Expert Advisor</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-mono font-medium border border-emerald-500/30">
                Gemini 2.5 Flash
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {currentChallenge ? `Đang tập trung phân tích Bài ${currentChallenge.id}: ${currentChallenge.title}` : "Cố vấn An toàn thông tin, Phân tích mã độc & Điều tra số"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950/60 text-xs sm:text-sm">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-1">
                <Shield className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-xl p-3.5 ${
                msg.role === "user"
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-slate-900 border border-slate-800 text-slate-200"
              }`}
            >
              <div className="flex items-center justify-between gap-4 mb-1.5 pb-1 border-b border-slate-800/60 text-[10px] opacity-70">
                <span className="font-semibold">{msg.role === "user" ? "Bạn" : "CyberLab AI"}</span>
                <span>{msg.timestamp}</span>
              </div>
              <div className="whitespace-pre-wrap leading-relaxed space-y-2 select-text font-sans">
                {msg.content}
              </div>

              {msg.role === "assistant" && (
                <div className="mt-2.5 pt-2 border-t border-slate-800 flex justify-end">
                  <button
                    onClick={() => copyToClipboard(msg.content, idx)}
                    className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1 transition-colors"
                  >
                    {copiedIdx === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedIdx === idx ? "Đã chép" : "Sao chép"}
                  </button>
                </div>
              )}
            </div>

            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0 mt-1">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 items-center text-xs text-slate-400">
            <div className="w-7 h-7 rounded-lg bg-emerald-600/20 flex items-center justify-center text-emerald-400 animate-pulse">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900 border border-slate-800">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
              <span>CyberLab AI đang suy luận và phân tích sâu dữ liệu an toàn thông tin...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts */}
      <div className="px-4 py-2 bg-slate-900/90 border-t border-slate-800 flex items-center gap-2 overflow-x-auto">
        <span className="text-[11px] text-slate-400 font-semibold shrink-0">Gợi ý:</span>
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(prompt)}
            disabled={loading}
            className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white shrink-0 transition-colors border border-slate-700/60"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input area */}
      <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
        <input
          id="chat-input"
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSendMessage()}
          placeholder="Hỏi về kỹ thuật giải bài, phân tích file log, viết script Python solver..."
          className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          disabled={loading}
        />
        <button
          id="send-chat-btn"
          onClick={() => handleSendMessage()}
          disabled={!input.trim() || loading}
          className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
