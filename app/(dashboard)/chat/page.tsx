"use client";
// app/(dashboard)/chat/page.tsx - AI Analyst Assistant

import { useState, useRef, useEffect } from "react";
import Header from "@/components/Header";
import { Send, Bot, User, Loader2, MessageSquare, Zap, ExternalLink } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { timeAgo, cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: { id: string; title: string; source: string; severity: string; publishedAt: string }[];
  followUpQuestions?: string[];
  createdAt: Date;
}

const SAMPLE_QUESTIONS = [
  "Show today's critical CVEs",
  "What ransomware groups are active this month?",
  "Summarize phishing campaigns targeting Microsoft users",
  "What MITRE techniques are most common?",
  "Show me recent data breach articles",
  "What are the top threat actors tracked?",
];

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: "text-red-400 border-red-500/30 bg-red-500/10",
  HIGH:     "text-orange-400 border-orange-500/30 bg-orange-500/10",
  MEDIUM:   "text-yellow-400 border-yellow-500/30 bg-yellow-500/10",
  LOW:      "text-green-400 border-green-500/30 bg-green-500/10",
  UNKNOWN:  "text-slate-400 border-slate-500/30 bg-slate-500/10",
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => uuidv4());
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || loading) return;

    const userMsg: Message = {
      id: uuidv4(),
      role: "user",
      content: content.trim(),
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content.trim(), sessionId }),
      });
      const data = await res.json();

      const assistantMsg: Message = {
        id: uuidv4(),
        role: "assistant",
        content: data.answer || "I couldn't generate a response.",
        sources: data.sources,
        followUpQuestions: data.followUpQuestions,
        createdAt: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: uuidv4(),
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
          createdAt: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const parseMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    return (
      <div className="space-y-1">
        {lines.map((line, idx) => {
          const isBullet = line.trim().startsWith("- ") || line.trim().startsWith("* ");
          const numMatch = line.trim().match(/^(\d+)\.\s+(.*)/);
          
          let content = line;
          let listType: 'bullet' | 'number' | null = null;
          
          if (isBullet) {
            content = line.trim().replace(/^[-*]\s+/, "");
            listType = 'bullet';
          } else if (numMatch) {
            content = numMatch[2];
            listType = 'number';
          }
          
          const formatInline = (str: string) => {
            const codeParts = str.split(/(`[^`]+`)/g);
            return codeParts.map((cp, cpIdx) => {
              if (cp.startsWith("`") && cp.endsWith("`")) {
                return (
                  <code key={cpIdx} className="bg-slate-100 border border-slate-200 text-rose-600 px-1 py-0.5 rounded font-mono text-xs font-semibold">
                    {cp.slice(1, -1)}
                  </code>
                );
              }
              const boldParts = cp.split(/(\*\*[^*]+\*\*)/g);
              return boldParts.map((bp, bpIdx) => {
                if (bp.startsWith("**") && bp.endsWith("**")) {
                  return (
                    <strong key={bpIdx} className="font-extrabold text-[#111827]">
                      {bp.slice(2, -2)}
                    </strong>
                  );
                }
                return bp;
              });
            });
          };

          const parsedContent = formatInline(content);

          if (listType === 'bullet') {
            return (
              <div key={idx} className="flex items-start gap-2 ml-4 mt-0.5">
                <span className="text-blue-500 flex-shrink-0 mt-1.5">•</span>
                <span className="text-sm text-slate-700 leading-relaxed">{parsedContent}</span>
              </div>
            );
          } else if (listType === 'number') {
            return (
              <div key={idx} className="flex items-start gap-2 ml-4 mt-0.5">
                <span className="text-blue-500 font-mono text-xs font-bold flex-shrink-0 mt-0.5">{numMatch ? numMatch[1] : ""}.</span>
                <span className="text-sm text-slate-700 leading-relaxed">{parsedContent}</span>
              </div>
            );
          } else {
            if (!line.trim()) return <div key={idx} className="h-1.5" />;
            return (
              <p key={idx} className="text-sm text-slate-700 leading-relaxed">
                {parsedContent}
              </p>
            );
          }
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-full bg-[#F8F9FA]">
      <Header title="AI Analyst Assistant" subtitle="RAG-powered threat intelligence queries" />
      
      <div className="flex-1 flex flex-col p-6 gap-4">
        {/* Chat container */}
        <div className="flex-1 flex flex-col gap-4 max-w-4xl w-full mx-auto">
          {messages.length === 0 ? (
            // Welcome screen
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <div className="w-20 h-20 rounded-2xl bg-[#C1121F]/10 border border-[#C1121F]/20 flex items-center justify-center mb-4">
                <Bot className="w-10 h-10 text-[#C1121F]" />
              </div>
              <h2 className="text-2xl font-black text-[#111827] mb-2">Sigmoid Analytics AI Assistant</h2>
              <p className="text-[#4B5563] text-sm max-w-md mb-8">
                Ask me anything about threats, CVEs, actors, or campaigns. I search the threat database and generate precise intelligence answers.
              </p>
              
              {/* Sample questions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                {SAMPLE_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="glass-card p-3.5 text-left text-sm text-[#4B5563] hover:text-[#C1121F] hover:border-[#C1121F]/20 hover:bg-[#C1121F]/5 transition-all group font-medium"
                  >
                    <span className="text-[#C1121F] mr-2 group-hover:translate-x-0.5 inline-block transition-transform">→</span>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            // Messages
            <div className="flex-1 space-y-4 overflow-auto pb-4 max-h-[calc(100vh-280px)] pr-2">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-lg bg-[#C1121F]/10 border border-[#C1121F]/20 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-[#C1121F]" />
                    </div>
                  )}
                  
                  <div className={`max-w-2xl ${msg.role === "user" ? "order-first" : ""}`}>
                    <div className={`rounded-xl px-4 py-3 shadow-sm ${
                      msg.role === "user"
                        ? "bg-blue-50 border border-blue-200 text-[#1E3A8A]"
                        : "bg-white border border-[#E5E7EB] text-[#1F2937]"
                    }`}>
                      {msg.role === "user" ? (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">{msg.content}</p>
                      ) : (
                        parseMarkdown(msg.content)
                      )}
                    </div>
                    
                    {/* Sources */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2 space-y-1.5 pl-1">
                        <p className="text-[9px] text-[#6B7280] font-black uppercase tracking-wider">Sources</p>
                        {msg.sources.map((s) => (
                          <div key={s.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#E5E7EB] shadow-xs">
                            <span className={cn(
                              "text-[8px] font-black uppercase px-1 rounded border",
                              s.severity === "CRITICAL" && "bg-red-50 text-red-700 border-red-200",
                              s.severity === "HIGH" && "bg-orange-50 text-orange-700 border-orange-200",
                              s.severity === "MEDIUM" && "bg-yellow-50 text-yellow-700 border-yellow-200",
                              s.severity === "LOW" && "bg-green-50 text-green-700 border-green-200",
                              s.severity === "UNKNOWN" && "bg-gray-50 text-gray-700 border-gray-200"
                            )}>
                              {s.severity}
                            </span>
                            <span className="text-xs text-[#374151] flex-1 truncate font-semibold">{s.title}</span>
                            <span className="text-[10px] text-[#9CA3AF]">{timeAgo(s.publishedAt)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Follow-up questions */}
                    {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2 pl-1">
                        {msg.followUpQuestions.map((q, i) => (
                          <button
                            key={i}
                            onClick={() => sendMessage(q)}
                            className="text-xs text-[#C1121F] hover:text-[#A00E18] px-2.5 py-1.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C1121F]/20 hover:bg-[#C1121F]/5 shadow-xs transition-all font-semibold"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                    
                    <p className="text-[10px] text-[#9CA3AF] mt-1 px-1">{timeAgo(msg.createdAt.toISOString())}</p>
                  </div>
                  
                  {msg.role === "user" && (
                    <div className="w-8 h-8 rounded-lg bg-[#E5E7EB] border border-[#D1D5DB] flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-[#4B5563]" />
                    </div>
                  )}
                </div>
              ))}
              
              {loading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#C1121F]/10 border border-[#C1121F]/20 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-[#C1121F]" />
                  </div>
                  <div className="bg-white border border-[#E5E7EB] rounded-lg shadow-sm px-4 py-3 flex items-center gap-2.5">
                    <Loader2 className="w-4 h-4 text-[#C1121F] animate-spin" />
                    <span className="text-sm text-[#4B5563] font-medium">Searching threat database...</span>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
 
          {/* Input */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-md p-3 flex items-center gap-3">
            <div className="w-6 h-6 flex-shrink-0 flex items-center justify-center">
              <Zap className="w-5 h-5 text-[#C1121F]" />
            </div>
            <form
              className="flex-1 flex items-center gap-3"
              onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about threats, CVEs, actors, campaigns..."
                disabled={loading}
                className="flex-1 bg-transparent outline-none text-sm text-[#111827] placeholder-[#9CA3AF] disabled:opacity-50 font-medium"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="bg-[#C1121F] hover:bg-[#A00E18] text-white rounded-lg transition-colors p-2 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </div>
          <p className="text-center text-[10px] text-[#6B7280] font-medium mt-2">
            Sigmoid Analytics AI uses RAG to search your threat database. Ensure Ollama is running to enable AI responses.
          </p>
        </div>
      </div>
    </div>
  );
}
