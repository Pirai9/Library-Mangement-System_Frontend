import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiMessageSquare, FiX, FiSend, FiCpu, FiUser, FiInfo } from 'react-icons/fi'
import { booksApi, borrowingsApi } from '@/api/axios'

const SUGGESTIONS = [
  "How do I borrow a book?",
  "Tell me about overdue fines",
  "Recommend some popular books",
  "What is the PMV Library Management System?",
]

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "Hello! I am your AI Library Assistant. How can I help you today?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const handleSend = async (text) => {
    if (!text.trim()) return

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    // Simulate typing delay
    setTimeout(async () => {
      let reply = "I'm sorry, I didn't quite get that. Could you ask something else?"
      const query = text.toLowerCase()

      if (query.includes('borrow')) {
        reply = "To borrow a book, browse the 'Books' section, click on a book card, and click 'Borrow' if it is available. If you are a student, you can borrow up to 5 books at a time. The standard borrowing duration is 14 days."
      } else if (query.includes('fine') || query.includes('overdue') || query.includes('late')) {
        reply = "Overdue books incur a fine of $5.00 per day. You can view your fines on the 'Borrowed Books' page under the 'Active Borrows' list. Fines can be paid at the main librarian desk."
      } else if (query.includes('recommend') || query.includes('popular') || query.includes('suggest')) {
        try {
          const res = await booksApi.popular()
          if (res.data?.data && res.data.data.length > 0) {
            const list = res.data.data.slice(0, 3).map(b => `"${b.title}" by ${b.author}`).join(', ')
            reply = `Here are some popular recommendations from our collection: ${list}. You can check them out in the Books tab!`
          } else {
            reply = "No popular books are registered in the library database at the moment. Explore our catalog to find your next read!"
          }
        } catch {
          reply = "No popular books are registered in the library database at the moment. Explore our catalog to find your next read!"
        }
      } else if (query.includes('hub') || query.includes('what is') || query.includes('pmv') || query.includes('smart library')) {
        reply = "PMV Library Management System is an AI-powered next-generation library system designed for students, librarians, and administrators to seamlessly manage physical and digital books, track reading progress, and view live analytics."
      } else if (query.includes('hello') || query.includes('hi') || query.includes('hey')) {
        reply = "Hello there! How is your day going? Let me know if you need help finding or borrowing books."
      } else if (query.includes('help') || query.includes('features')) {
        reply = "You can ask me about: borrowing guidelines, library fines, book recommendations, and digital library resources."
      }

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'ai',
        text: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }])
      setIsTyping(false)
    }, 1200)
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="w-80 md:w-96 h-[480px] rounded-2xl flex flex-col overflow-hidden mb-4 glass-card shadow-2xl"
            style={{
              background: 'linear-gradient(135deg, rgba(20,20,38,0.95) 0%, rgba(15,15,26,0.95) 100%)',
              border: '1px solid rgba(99,102,241,0.25)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
            }}
          >
            {/* Header */}
            <div className="px-4 py-3 flex items-center justify-between"
              style={{
                background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.15) 100%)',
                borderBottom: '1px solid rgba(255,255,255,0.08)'
              }}>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-r from-indigo-500 to-violet-500">
                  <FiCpu className="text-white text-sm" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">Library Assistant</h3>
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online
                  </span>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white/80 transition-colors">
                <FiX className="text-lg" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
              {messages.map(m => (
                <div key={m.id} className={`flex gap-2 max-w-[85%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs ${
                    m.sender === 'user'
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                      : 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                  }`}>
                    {m.sender === 'user' ? <FiUser /> : <FiCpu />}
                  </div>
                  <div>
                    <div className={`rounded-2xl p-3 text-xs leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-indigo-600 text-white rounded-tr-none'
                        : 'bg-white/5 text-white/90 border border-white/5 rounded-tl-none'
                    }`}>
                      {m.text}
                    </div>
                    <span className="text-[9px] text-white/30 mt-1 block px-1">
                      {m.time}
                    </span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-2 max-w-[85%]">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs bg-violet-500/20 text-violet-300 border border-violet-500/30">
                    <FiCpu />
                  </div>
                  <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-none p-3 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length === 1 && (
              <div className="px-4 py-2 border-t border-white/5 bg-white/[0.01]">
                <p className="text-[10px] text-white/40 font-semibold mb-1.5 flex items-center gap-1">
                  <FiInfo className="text-xs" /> Suggested Queries
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map(s => (
                    <button
                      key={s}
                      onClick={() => handleSend(s)}
                      className="text-[10px] text-indigo-300 hover:text-white bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-full px-2.5 py-1 transition-all text-left"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(input) }}
              className="p-3 flex gap-2"
              style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
            >
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask about books, borrowing, or fines..."
                className="input-dark text-xs py-2 px-3 flex-1"
                style={{ borderRadius: '10px' }}
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="w-9 h-9 rounded-xl flex items-center justify-center btn-primary p-0 shrink-0"
              >
                <FiSend className="text-xs" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="w-14 h-14 rounded-full flex items-center justify-center relative shadow-lg cursor-pointer"
        style={{
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          boxShadow: '0 8px 30px rgba(99,102,241,0.5), inset 0 2px 4px rgba(255,255,255,0.3)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <FiX className="text-white text-2xl" />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <FiMessageSquare className="text-white text-2xl" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  )
}
