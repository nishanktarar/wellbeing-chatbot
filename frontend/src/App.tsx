
import { useState, useEffect, useRef } from 'react';
import './App.css';


type Message = {
  text: string;
  role: 'user' | 'model'; // Use 'model' to match Gemini
};

function App() {
 
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isChatOver, setIsChatOver] = useState(false);
  const [finalSentiment, setFinalSentiment] = useState<string | null>(null);

  // Ref to auto-scroll the message list
  const messageListRef = useRef<HTMLDivElement>(null);

  // --- CONNECTIVITY CHECK ---
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // --- AUTO-SCROLL ---
  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [messages]);

  // CALL THE BACKEND --->
  const callChatApi = async (history: Message[]) => {
    setIsLoading(true);
    try {
     
      const response = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: history.map(msg => ({
            role: msg.role,
            parts: msg.text
          }))
        }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json(); 

      if (data.sentiment) {
        setFinalSentiment(data.sentiment);
        setIsChatOver(true);
      } else if (data.reply === '[CHAT_ENDED]') {
        setIsChatOver(true);
      } else {
        setMessages((prev) => [...prev, { text: data.reply, role: 'model' }]);
      }

    } catch (error) {
      console.error('Fetch error:', error);
      setMessages((prev) => [...prev, { text: 'Sorry, I ran into an error. Please try again.', role: 'model' }]);
    } finally {
      setIsLoading(false);
    }
  };
  // INITIAL BOT MESSAGE ON LOAD ---
  useEffect(() => {
    if (messages.length === 0 && !isLoading) {
      callChatApi([]);
    }
  }, []); 

  // ---  SUBMIT FUNCTION ---
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !isOnline || isLoading || isChatOver) return;

    const userMessage: Message = {
      text: input,
      role: 'user',
    };
    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInput('');
    callChatApi(newHistory);
  };

  return (
    //  main app container
    <div className="chat-app-container">
      {/* This is the centered chat column */}
      <div className="chat-widget">
        
        {/* --- HEADER --- */}
        <div className="chat-header">
          <h3>Wellby</h3>
        </div>
        
        <div className="message-list" ref={messageListRef}>
          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.role === 'model' ? 'bot' : 'user'}`}>
              {msg.text}
            </div>
          ))}
          {isLoading && <div className="message bot typing">...</div>}
        </div>

        <div className="chat-input-area">
          {finalSentiment && (
            <div className="status-message sentiment">
              <p>Chat Concluded. Final Sentiment: <strong>{finalSentiment}</strong></p>
            </div>
          )}

          <div className="status-message">
            {!isOnline && <p>Please check your internet connection.</p>}
          </div>

          <form className="message-form" onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isChatOver ? "Chat has ended" :
                isLoading ? "Bot is typing..." :
                isOnline ? "Type your message..." : "Connecting..."
              }
              disabled={!isOnline || isLoading || isChatOver}
            />
          
            <button
              type="submit"
              disabled={!isOnline || isLoading || isChatOver}
            >
              <span>&uarr;</span> 
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default App;