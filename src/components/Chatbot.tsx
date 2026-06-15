import { useState, useEffect, useRef } from "react";
import { X, Send, Sparkles, Bot, User as UserIcon } from "lucide-react";
import { User } from "../types";

interface ChatbotProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
}

export default function Chatbot({ user, isOpen, onClose }: ChatbotProps) {
  const [messages, setMessages] = useState<{ sender: "user" | "bot"; text: string }[]>([
    { sender: "bot", text: `Hello ${user.name}! I am your AI Career Companion. Ask me how to optimize your resume, request custom roadmaps, prep with interactive scenario questions, or inspect missing role competencies.` }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async (customMessage?: string) => {
    const textToSend = customMessage || input.trim();
    if (!textToSend) return;

    setMessages(prev => [...prev, { sender: "user", text: textToSend }]);
    if (!customMessage) setInput("");
    setIsTyping(true);

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend })
      });

      if (resp.ok) {
        const data = await resp.json();
        setMessages(prev => [...prev, { sender: "bot", text: data.response }]);
      } else {
        throw new Error();
      }
    } catch {
      setMessages(prev => [
        ...prev,
        { sender: "bot", text: "I apologize, but I encountered a processing error. Please check your developer console or retry in a moment." }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div id="ai-chatbot-drawer" className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#090D1A] shadow-2xl border-l border-slate-800 flex flex-col justify-between animate-slide-in text-slate-300">
      
      {/* Header section */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4 bg-[#0F172A] text-white">
        <div className="flex items-center gap-2 text-left">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#a5b4fc]">AI Career Companion</h4>
            <span className="text-[9px] font-bold text-cyan-405 text-cyan-400 uppercase tracking-wider font-mono">Gemini live agent</span>
          </div>
        </div>

        <button
          id="btn-close-chatbot"
          onClick={onClose}
          className="text-slate-400 hover:text-white rounded-lg p-1 hover:bg-slate-900 transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Messages */}
      <div id="chat-messages-container" className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#050814] scrollbar-none">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 max-w-[85%] ${msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}>
            
            {/* Avatar */}
            <div className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
              msg.sender === "user" 
                ? "bg-slate-900 border border-slate-850 text-[#818cf8]" 
                : "bg-indigo-500/10 border border-indigo-500/20 text-indigo-400"
            }`}>
              {msg.sender === "user" ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>

            <div className={`rounded-xl px-3.5 py-2 text-xs font-medium leading-relaxed font-sans text-left ${
              msg.sender === "user"
                ? "bg-indigo-650 text-white rounded-tr-none shadow-lg"
                : "bg-[#0F172A] border border-slate-805 text-slate-200 rounded-tl-none shadow-lg"
            }`}>
              {msg.text}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-2 mr-auto items-center pl-1 text-[10px] text-slate-500 font-mono animate-pulse">
            <Bot className="h-4 w-4 text-indigo-400" />
            <span>Companion is streaming intelligence...</span>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Suggestion pills quick logs */}
      <div className="border-t border-slate-800/80 px-4 py-2 bg-[#050814] flex gap-1.5 overflow-x-auto scrollbar-none">
        {[
          { label: "Optimize Resume", q: "How can I improve my current CV for professional ATS standards?" },
          { label: "STAR framework tips", q: "Explain the STAR framework and draft an interview response strategy template." },
          { label: "AI Role Gaps", q: "What prioritized skills do I need to land competitive AI Engineering roles?" }
        ].map((item, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(item.q)}
            className="shrink-0 bg-[#0F172A] border border-slate-800 hover:border-indigo-500 px-3 py-1 text-[10px] font-bold text-slate-350 hover:text-white rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            🚀 {item.label}
          </button>
        ))}
      </div>

      {/* Input panel area */}
      <div className="border-t border-slate-800 px-4 py-4 bg-[#0F172A] flex gap-2">
        <input
          id="chat-user-textbox"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
          placeholder="Ask expert career coaching advice..."
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-705 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />

        <button
          id="btn-chat-send"
          onClick={() => handleSend()}
          className="bg-indigo-650 hover:bg-indigo-600 text-white rounded-xl p-3 flex items-center justify-center transition-all cursor-pointer shadow-lg shadow-indigo-500/10"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>

    </div>
  );
}
