import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, AlertCircle, RefreshCw } from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "user" | "zuri";
  text: string;
  timestamp: string;
}

export default function ChatbotView() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      sender: "zuri",
      text: "Jambo! I am Zuri, your intelligent AI Assistant for Nairobi Wildlife Central. I can guide you on gate ticket prices, list active job vacancies, show scheduled bulletins, or tell you fascinating details about the animals in our care. How can I help you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Suggestions for quick entry
  const suggestions = [
    "What are the ticket prices?",
    "Tell me about Chui the Leopard",
    "Show me open job vacancies",
    "What events are upcoming?"
  ];

  // Auto-scroll chats
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: "usr-" + Math.floor(1000 + Math.random() * 9000),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          chatHistory: messages.map(m => ({ sender: m.sender, text: m.text }))
        })
      });

      if (!response.ok) {
        throw new Error("Failed to reach chatbot proxy");
      }

      const data = await response.json();
      
      const zuriMsg: ChatMessage = {
        id: "zur-" + Math.floor(1000 + Math.random() * 9000),
        sender: "zuri",
        text: data.text || "Samahani, I could not synthesize a proper reply. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, zuriMsg]);
    } catch (err: any) {
      console.error(err);
      setError("Zuri is temporarily offline. Check your Gemini API secrets in Settings > Secrets or try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="chatbot-view" className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2 uppercase">
            <Sparkles className="h-5 w-5 text-blue-600 animate-pulse" />
            Zuri — AI Assistant
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Powered by Gemini • Contextualized directly with active Animals, Tickets, Vacancies, and Schedules databases.
          </p>
        </div>
        <button
          onClick={() => {
            setMessages([
              {
                id: "msg-1",
                sender: "zuri",
                text: "Jambo! I am Zuri, your intelligent AI Assistant for Nairobi Wildlife Central. I can guide you on gate ticket prices, list active job vacancies, show scheduled bulletins, or tell you fascinating details about the animals in our care. How can I help you today?",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              }
            ]);
            setError(null);
          }}
          className="text-xs font-bold text-slate-500 hover:text-blue-600 flex items-center gap-1.5 border border-slate-200 bg-white px-3 py-1.5 rounded-lg shadow-2xs transition-colors self-start sm:self-center cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Clear Chat
        </button>
      </div>

      {/* Main chat window */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[520px]">
        {/* Chat message logs */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/20">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 max-w-[85%] ${msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            >
              {/* Avatar circle */}
              <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center font-bold text-[10px] shadow-sm uppercase ${
                msg.sender === "user" ? "bg-slate-800 text-white" : "bg-blue-600 text-white"
              }`}>
                {msg.sender === "user" ? "ME" : "ZU"}
              </div>

              {/* Msg bubble */}
              <div className="space-y-1">
                <div className={`p-4 rounded-2xl text-xs leading-relaxed font-sans font-medium whitespace-pre-wrap shadow-2xs ${
                  msg.sender === "user"
                    ? "bg-slate-900 text-white rounded-tr-none"
                    : "bg-white border border-slate-150 text-slate-800 rounded-tl-none"
                }`}>
                  {msg.text}
                </div>
                <span className={`block text-[9px] text-slate-400 font-mono font-bold ${msg.sender === "user" ? "text-right" : "text-left"}`}>
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {/* Thinking loader */}
          {loading && (
            <div className="flex items-start gap-2.5 mr-auto max-w-[85%]">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white shrink-0 flex items-center justify-center font-bold text-[10px] uppercase shadow-sm">
                ZU
              </div>
              <div className="bg-white border border-slate-150 text-slate-600 rounded-2xl rounded-tl-none p-4 shadow-2xs flex items-center gap-2 text-xs font-semibold">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce duration-300" />
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:0.1s] duration-300" />
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:0.2s] duration-300" />
                </div>
                <span>Zuri is scanning database records...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl flex items-center gap-2 text-xs text-rose-800 font-semibold max-w-[90%] mx-auto">
              <AlertCircle className="h-5 w-5 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div ref={scrollRef} />
        </div>

        {/* Suggestion tags */}
        {messages.length < 3 && (
          <div className="px-5 py-3 bg-slate-50/50 border-t border-slate-100 flex flex-wrap gap-2 items-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mr-1">Suggested:</span>
            {suggestions.map((sug, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(sug)}
                className="bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-600 hover:text-blue-700 px-3 py-1 rounded-full text-xs font-semibold shadow-3xs transition-all cursor-pointer"
              >
                {sug}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-150 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask Zuri anything about Wildlife wildlife, vacancies, tickets or events..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium disabled:opacity-50 text-slate-700"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
