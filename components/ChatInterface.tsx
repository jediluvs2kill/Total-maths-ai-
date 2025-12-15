import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';
import { streamChat } from '../services/geminiService';
import { ChatMessage } from '../types';

interface ChatInterfaceProps {
    currentTopicTitle: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ currentTopicTitle }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const toggleChat = () => setIsOpen(!isOpen);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
        // Format history for Gemini API
        const history = messages.map(m => ({
            role: m.role,
            parts: [{ text: m.text }]
        }));

        // Add current context
        const contextMessage = `I am currently studying ${currentTopicTitle}. ${userMsg.text}`;

        const stream = streamChat(history, contextMessage);
        
        let fullResponse = "";
        setMessages(prev => [...prev, { role: 'model', text: '' }]); // Placeholder

        for await (const chunk of stream) {
            fullResponse += chunk;
            setMessages(prev => {
                const newArr = [...prev];
                newArr[newArr.length - 1].text = fullResponse;
                return newArr;
            });
        }
    } catch (error) {
        console.error(error);
        setMessages(prev => [...prev, { role: 'model', text: "I seem to have lost my connection to the divine source. Please try again." }]);
    } finally {
        setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button
          onClick={toggleChat}
          className="bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-full shadow-lg shadow-indigo-900/50 transition-all transform hover:scale-105"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {isOpen && (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-80 md:w-96 flex flex-col h-[500px] overflow-hidden">
          {/* Header */}
          <div className="bg-indigo-950 p-4 border-b border-indigo-900 flex justify-between items-center">
            <h3 className="text-white font-serif font-semibold">Theos Tutor</h3>
            <button onClick={toggleChat} className="text-indigo-300 hover:text-white">
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900">
            {messages.length === 0 && (
                <div className="text-center text-slate-500 text-sm mt-10">
                    Ask me anything about {currentTopicTitle}. <br/>
                    I am here to guide your path.
                </div>
            )}
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-lg text-sm ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
                <div className="flex justify-start">
                    <div className="bg-slate-800 p-3 rounded-lg rounded-bl-none border border-slate-700">
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Seek understanding..."
              className="flex-1 bg-slate-900 text-slate-100 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={handleSend}
              disabled={isTyping || !input.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white p-2 rounded-lg transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatInterface;