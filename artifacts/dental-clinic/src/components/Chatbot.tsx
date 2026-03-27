import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, User, Bot, Sparkles } from "lucide-react";
import { TREATMENTS, CLINIC_INFO, DOCTOR_INFO } from "@/data/constants";

type Message = {
  id: string;
  text: string;
  isBot: boolean;
};

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", text: "Hello! 👋 I'm the SmileCare Assistant. How can I help you today?", isBot: true }
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const generateResponse = (query: string): string => {
    const q = query.toLowerCase();

    const isClinicOpenNow = (): boolean => {
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      const totalMins = h * 60 + m;
      return totalMins >= 18 * 60 + 30 && totalMins < 22 * 60;
    };

    if (q.includes("open now") || q.includes("are you open") || q.includes("currently open")) {
      return isClinicOpenNow()
        ? "Yes, we are currently open! 🟢 Feel free to come in or book an appointment."
        : "We are currently closed. 🔴 Our timing is 6:30 PM to 10:00 PM (Mon – Sat). We'd love to see you during those hours!";
    }

    if (q.includes("time") || q.includes("hour") || q.includes("timing") || q.includes("when") || q.includes("open") || q.includes("close") || q.includes("schedule")) {
      return "Our clinic is open from 6:30 PM to 10:00 PM, Monday to Saturday. We are closed on Sundays.";
    }
    if (q.includes("treat") || q.includes("service") || q.includes("do you do")) {
      const topTreatments = TREATMENTS.slice(0, 5).map(t => t.name).join(", ");
      return `We offer various services including ${topTreatments}, and more! Visit our Treatments page for the full list.`;
    }
    if (q.includes("price") || q.includes("cost") || q.includes("fee") || q.includes("charge")) {
      return "Our consultation starts at ₹100. We believe in transparent and affordable pricing. You can check our exact prices on the Treatments page.";
    }
    if (q.includes("book") || q.includes("appoint") || q.includes("visit")) {
      return "You can easily book an appointment by clicking the 'Book Now' button in the menu, or just message us on WhatsApp!";
    }
    if (q.includes("locat") || q.includes("address") || q.includes("where")) {
      return `You can find us at: ${CLINIC_INFO.address}`;
    }
    if (q.includes("doctor") || q.includes("dentist") || q.includes("who")) {
      return `Our lead dentist is ${DOCTOR_INFO.name}, a highly experienced specialist with ${DOCTOR_INFO.experience}.`;
    }
    if (q.includes("hello") || q.includes("hi ") || q.includes("hey")) {
      return "Hello there! How can I assist you with your dental needs today?";
    }
    
    return "I'm a simple assistant. I can help you with our timings, location, prices, treatments, or how to book an appointment!";
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), text: input, isBot: false };
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    // Simulate typing delay
    setTimeout(() => {
      const botResponse = generateResponse(userMsg.text);
      const botMsg: Message = { id: (Date.now() + 1).toString(), text: botResponse, isBot: true };
      setMessages(prev => [...prev, botMsg]);
    }, 600);
  };

  const presetQuestions = [
    "Are you open now?",
    "What are your timings?",
    "Show me treatments",
    "How much does it cost?",
  ];

  return (
    <>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full bg-primary text-white shadow-xl shadow-primary/30 hover:bg-primary/90 transition-colors ${isOpen ? 'hidden' : 'flex'}`}
      >
        <MessageSquare className="w-6 h-6" />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-[350px] max-w-[calc(100vw-3rem)] bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col"
            style={{ maxHeight: 'calc(100vh - 6rem)', height: '500px' }}
          >
            {/* Header */}
            <div className="bg-primary p-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">SmileCare Assistant</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                    <span className="text-xs text-primary-foreground/80">Online</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-4">
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'} gap-2`}
                >
                  {msg.isBot && (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                  )}
                  <div 
                    className={`px-4 py-2.5 rounded-2xl max-w-[80%] text-sm leading-relaxed ${
                      msg.isBot 
                        ? 'bg-white border border-slate-100 text-slate-700 rounded-tl-none shadow-sm' 
                        : 'bg-primary text-white rounded-tr-none shadow-md shadow-primary/10'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {!msg.isBot && (
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-slate-500" />
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Preset Questions if short history */}
            {messages.length < 3 && (
              <div className="px-4 pb-2 bg-slate-50 flex gap-2 overflow-x-auto no-scrollbar">
                {presetQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(q); handleSend(); }}
                    className="whitespace-nowrap px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-medium text-primary hover:bg-primary hover:text-white transition-colors shadow-sm"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-slate-100">
              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your question..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <button 
                  type="submit"
                  disabled={!input.trim()}
                  className="p-2.5 bg-primary text-white rounded-full hover:bg-primary/90 disabled:opacity-50 transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
