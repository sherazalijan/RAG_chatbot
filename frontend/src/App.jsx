import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./App.css";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("No file uploaded");
  const messagesEndRef = useRef(null);

  // Auto-scroll to the bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Handle PDF Upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadStatus("Uploading...");
    const formData = new FormData();
    formData.append("file", file);

    try {
      await axios.post("http://127.0.0.1:8000/upload", formData);
      setUploadStatus("✅ PDF Uploaded: " + file.name);
    } catch (error) {
      console.error("Upload error:", error);
      setUploadStatus("❌ Upload failed");
    }
  };

  // Handle Sending Messages
  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post(
        `http://127.0.0.1:8000/chat?query=${encodeURIComponent(userMsg)}`
      );
      setMessages((prev) => [...prev, { role: "bot", text: res.data.answer }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "⚠️ Error connecting to the server. Is FastAPI running?" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Allow pressing "Enter" to send
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="app-container">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <button className="new-chat-btn" onClick={() => setMessages([])}>
            <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            New Chat
          </button>
        </div>

        <div className="sidebar-middle">
          <div className="upload-section">
            <label className="upload-box">
              <input type="file" accept=".pdf" hidden onChange={handleFileUpload} />
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.5em" width="1.5em" xmlns="http://www.w3.org/2000/svg"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              <span>Upload PDF Document</span>
            </label>
            <span className="upload-status">{uploadStatus}</span>
          </div>
        </div>

        <div className="sidebar-footer">
          <span>RAG AI Studio</span>
        </div>
      </aside>

      {/* MAIN CHAT AREA */}
      <main className="main-content">
        <div className="chat-container">
          {messages.length === 0 ? (
            <div className="empty-state">
              <h1>RAG Assistant</h1>
              <p>Upload a PDF document and ask me anything about it.</p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} className={`message-row ${msg.role}`}>
                <div className="message-content">
                  <div className={`avatar ${msg.role}`}>
                    {msg.role === "user" ? "U" : (
                      <svg viewBox="0 0 41 41" fill="none" xmlns="http://www.w3.org/2000/svg" width="24" height="24"><path d="M37.532 16.87a9.963 9.963 0 0 0-.856-8.184 10.078 10.078 0 0 0-10.855-4.835A9.964 9.964 0 0 0 18.306.5a10.079 10.079 0 0 0-9.614 6.977 9.967 9.967 0 0 0-6.664 4.834 10.08 10.08 0 0 0 1.24 11.817 9.965 9.965 0 0 0 .856 8.185 10.079 10.079 0 0 0 10.855 4.835 9.965 9.965 0 0 0 7.516 3.35 10.078 10.078 0 0 0 9.617-6.981 9.967 9.967 0 0 0 6.663-4.834 10.079 10.079 0 0 0-1.243-11.813zM22.476 37.04c-2.88 0-5.46-1.57-6.84-4.08l.26-.14c.05 0 .14-.08.19-.11l9.16-5.28a1.594 1.594 0 0 0 .8-1.39v-10.7l3.65 2.11a1.644 1.644 0 0 1 .83 1.42v8.28c0 3.73-2.58 6.94-6.32 8.07l-1.73.82zM7.27 28.52c-1.44-2.49-1.44-5.59 0-8.08l.26.15c.05.03.11.06.16.09l9.16 5.28a1.6 1.6 0 0 0 1.6 0l9.26-5.35v4.22a1.636 1.636 0 0 1-.82 1.42l-7.18 4.14c-3.23 1.86-7.3 1.86-10.53 0l-1.91-1.87zM5.53 15.65c1.44-2.49 4.02-4.06 6.9-4.06l-.13.25c-.03.05-.06.11-.08.16l-4.58 7.93a1.594 1.594 0 0 0 0 1.6l4.63 8.02-3.65-2.11a1.644 1.644 0 0 1-.83-1.42V17.75c0-3.73 2.58-6.94 6.32-8.07l-2.58 5.97zM28.04 8.71c2.88 0 5.46 1.57 6.84 4.08l-.26.14c-.05 0-.14.08-.19.11l-9.16 5.28a1.594 1.594 0 0 0-.8 1.39v10.7l-3.65-2.11a1.644 1.644 0 0 1-.83-1.42v-8.28c0-3.73 2.58-6.94 6.32-8.07l1.73-.82zM33.73 25.86c1.44 2.49 1.44 5.59 0 8.08l-.26-.15c-.05-.03-.11-.06-.16-.09l-9.16-5.28a1.6 1.6 0 0 0-1.6 0l-9.26 5.35v-4.22a1.636 1.636 0 0 1 .82-1.42l7.18-4.14c3.23-1.86 7.3-1.86 10.53 0l1.91 1.87zM35.47 28.73c-1.44 2.49-4.02 4.06-6.9 4.06l.13-.25c.03-.05.06-.11.08-.16l4.58-7.93a1.594 1.594 0 0 0 0-1.6l-4.63-8.02 3.65 2.11c.51.3.83.85.83 1.42v8.28c0 3.73-2.58 6.94-6.32 8.07l2.58-5.98zM18.45 13.56l5.31-3.07a1.636 1.636 0 0 0 .82-1.42V4.85c0-3.73-2.58-6.94-6.32-8.07l-1.73.82c-2.88 0-5.46 1.57-6.84 4.08l.26.14c.05 0 .14.08.19.11l9.16 5.28c.5.29.8.84.8 1.42v4.93z" fill="currentColor"></path></svg>
                    )}
                  </div>
                  <div className="text">{msg.text}</div>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="message-row bot">
              <div className="message-content">
                <div className="avatar bot">
                   <svg viewBox="0 0 41 41" fill="none" xmlns="http://www.w3.org/2000/svg" width="24" height="24"><path d="M37.532 16.87a9.963 9.963 0 0 0-.856-8.184 10.078 10.078 0 0 0-10.855-4.835A9.964 9.964 0 0 0 18.306.5a10.079 10.079 0 0 0-9.614 6.977 9.967 9.967 0 0 0-6.664 4.834 10.08 10.08 0 0 0 1.24 11.817 9.965 9.965 0 0 0 .856 8.185 10.079 10.079 0 0 0 10.855 4.835 9.965 9.965 0 0 0 7.516 3.35 10.078 10.078 0 0 0 9.617-6.981 9.967 9.967 0 0 0 6.663-4.834 10.079 10.079 0 0 0-1.243-11.813zM22.476 37.04c-2.88 0-5.46-1.57-6.84-4.08l.26-.14c.05 0 .14-.08.19-.11l9.16-5.28a1.594 1.594 0 0 0 .8-1.39v-10.7l3.65 2.11a1.644 1.644 0 0 1 .83 1.42v8.28c0 3.73-2.58 6.94-6.32 8.07l-1.73.82zM7.27 28.52c-1.44-2.49-1.44-5.59 0-8.08l.26.15c.05.03.11.06.16.09l9.16 5.28a1.6 1.6 0 0 0 1.6 0l9.26-5.35v4.22a1.636 1.636 0 0 1-.82 1.42l-7.18 4.14c-3.23 1.86-7.3 1.86-10.53 0l-1.91-1.87zM5.53 15.65c1.44-2.49 4.02-4.06 6.9-4.06l-.13.25c-.03.05-.06.11-.08.16l-4.58 7.93a1.594 1.594 0 0 0 0 1.6l4.63 8.02-3.65-2.11a1.644 1.644 0 0 1-.83-1.42V17.75c0-3.73 2.58-6.94 6.32-8.07l-2.58 5.97zM28.04 8.71c2.88 0 5.46 1.57 6.84 4.08l-.26.14c-.05 0-.14.08-.19.11l-9.16 5.28a1.594 1.594 0 0 0-.8 1.39v10.7l-3.65-2.11a1.644 1.644 0 0 1-.83-1.42v-8.28c0-3.73 2.58-6.94 6.32-8.07l1.73-.82zM33.73 25.86c1.44 2.49 1.44 5.59 0 8.08l-.26-.15c-.05-.03-.11-.06-.16-.09l-9.16-5.28a1.6 1.6 0 0 0-1.6 0l-9.26 5.35v-4.22a1.636 1.636 0 0 1 .82-1.42l7.18-4.14c3.23-1.86 7.3-1.86 10.53 0l1.91 1.87zM35.47 28.73c-1.44 2.49-4.02 4.06-6.9 4.06l.13-.25c.03-.05.06-.11.08-.16l4.58-7.93a1.594 1.594 0 0 0 0-1.6l-4.63-8.02 3.65 2.11c.51.3.83.85.83 1.42v8.28c0 3.73-2.58 6.94-6.32 8.07l2.58-5.98zM18.45 13.56l5.31-3.07a1.636 1.636 0 0 0 .82-1.42V4.85c0-3.73-2.58-6.94-6.32-8.07l-1.73.82c-2.88 0-5.46 1.57-6.84 4.08l.26.14c.05 0 .14.08.19.11l9.16 5.28c.5.29.8.84.8 1.42v4.93z" fill="currentColor"></path></svg>
                </div>
                <div className="text typing-dots">
                  <span>.</span><span>.</span><span>.</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* INPUT BOX */}
        <div className="input-area">
          <div className="input-wrapper">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your document..."
              rows={1}
            />
            <button 
              onClick={sendMessage} 
              disabled={!input.trim() || loading}
            >
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" xmlns="http://www.w3.org/2000/svg"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </button>
          </div>
          <div className="footer-text">
            AI can make mistakes. Verify important information.
          </div>
        </div>
      </main>
    </div>
  );
}