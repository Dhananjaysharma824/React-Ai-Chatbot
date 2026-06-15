import { useState, useRef, useEffect } from "react";
import { URL } from "./assets/constants";
import "./App.css";
import { Answer } from "./components/Answers";
import { Sidebar } from "./components/Sidebar";
import { generateChatTitle } from "./components/helper";

function App() {
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Initialize with a new conversation on mount
  useEffect(() => {
    createNewChat();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversations]);

  // Auto-grow textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [question]);

  const createNewChat = () => {
    const newId = Date.now().toString();
    const newConversation = {
      id: newId,
      title: "New Chat",
      messages: [],
      createdAt: new Date(),
    };
    setConversations((prev) => [newConversation, ...prev]);
    setCurrentConversationId(newId);
    setQuestion("");
  };

  const getCurrentConversation = () => {
    return conversations.find((conv) => conv.id === currentConversationId);
  };

  const updateConversation = (updatedMessages, newTitle = null) => {
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id === currentConversationId) {
          return {
            ...conv,
            messages: updatedMessages,
            title: newTitle || conv.title,
          };
        }
        return conv;
      })
    );
  };

  const askQuestion = async () => {
    if (!question.trim()) return;

    try {
      setLoading(true);
      const currentConv = getCurrentConversation();
      const newMessages = [
        ...currentConv.messages,
        {
          type: "question",
          text: question,
        },
      ];

      // Update title if this is the first message
      let newTitle = currentConv.title;
      if (currentConv.messages.length === 0) {
        newTitle = generateChatTitle(question);
      }

      updateConversation(newMessages, newTitle);
      setQuestion(""); // clear input box

      // Build conversation history for context
      const conversationHistory = [];
      for (let msg of newMessages) {
        if (msg.type === "question") {
          conversationHistory.push({
            role: "user",
            parts: [{ text: msg.text }],
          });
        } else if (msg.type === "answer") {
          const answerText = Array.isArray(msg.text) ? msg.text.join("\n") : msg.text;
          conversationHistory.push({
            role: "model",
            parts: [{ text: answerText }],
          });
        }
      }

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: conversationHistory,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("API Error:", data);
        const errorMessages = [
          ...newMessages,
          {
            type: "answer",
            text: ["❌ Error: " + (data.error?.message || "Failed to fetch response")],
          },
        ];
        updateConversation(errorMessages);
        return;
      }

      if (!data.candidates || !data.candidates[0]) {
        console.error("No candidates found", data);
        const errorMessages = [
          ...newMessages,
          {
            type: "answer",
            text: ["❌ Error: No response from AI"],
          },
        ];
        updateConversation(errorMessages);
        return;
      }

      let responseText = data.candidates[0].content.parts[0].text;

      // Parse the response into formatted items - keep code blocks together
      const formattedResponse = [];
      const lines = responseText.split("\n");
      let currentBlock = "";
      let inCodeBlock = false;

      for (let line of lines) {
        // Skip "Looking for:" and "Follow-up:" lines
        if (line.trim().startsWith("Looking for:") || line.trim().startsWith("Follow-up:")) {
          continue;
        }
        
        if (line.trim().startsWith("```")) {
          inCodeBlock = !inCodeBlock;
          currentBlock += line + "\n";
        } else if (inCodeBlock) {
          currentBlock += line + "\n";
        } else {
          if (currentBlock.trim()) {
            formattedResponse.push(currentBlock.trim());
            currentBlock = "";
          }
          if (line.trim()) {
            formattedResponse.push(line.trim());
          }
        }
      }
      if (currentBlock.trim()) {
        formattedResponse.push(currentBlock.trim());
      }

      const finalMessages = [
        ...newMessages,
        {
          type: "answer",
          text: formattedResponse,
        },
      ];

      updateConversation(finalMessages);
    } catch (error) {
      console.error("Error fetching data:", error);
      const currentConv = getCurrentConversation();
      const errorMessages = [
        ...currentConv.messages,
        {
          type: "question",
          text: question,
        },
        {
          type: "answer",
          text: [
            "❌ Error: " +
              (error.message || "An error occurred while processing your request"),
          ],
        },
      ];
      updateConversation(errorMessages);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      askQuestion();
    }
  };

  const deleteConversation = (id) => {
    setConversations((prev) => prev.filter((conv) => conv.id !== id));
    if (currentConversationId === id) {
      if (conversations.length > 1) {
        const remaining = conversations.filter((conv) => conv.id !== id);
        setCurrentConversationId(remaining[0].id);
      } else {
        createNewChat();
      }
    }
  };

  const renameConversation = (id, newTitle) => {
    setConversations((prev) =>
      prev.map((conv) => (conv.id === id ? { ...conv, title: newTitle } : conv))
    );
  };

  const clearAllConversations = () => {
    if (window.confirm("Are you sure you want to clear all conversations?")) {
      setConversations([]);
      const newId = Date.now().toString();
      const newConversation = {
        id: newId,
        title: "New Chat",
        messages: [],
        createdAt: new Date(),
      };
      setConversations([newConversation]);
      setCurrentConversationId(newId);
    }
  };

  const currentConv = getCurrentConversation();
  const messages = currentConv?.messages || [];

  return (
    <div className="grid grid-cols-5 h-screen text-center overflow-hidden bg-zinc-900 font-sans">
      {/* Sidebar */}
      <div className="col-span-1 overflow-hidden h-full">
        <Sidebar
          conversations={conversations}
          currentConversationId={currentConversationId}
          onNewChat={createNewChat}
          onSelectConversation={setCurrentConversationId}
          onDeleteConversation={deleteConversation}
          onClearConversations={clearAllConversations}
        />
      </div>

      {/* Main Chat Area */}
      <div className="col-span-4 bg-zinc-900 h-screen p-6 flex flex-col justify-between overflow-hidden">
        
        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden hide-scrollbar mb-4 pr-2">
          <div className="max-w-4xl mx-auto w-full h-full">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-zinc-400 py-10">
                <div className="text-5xl mb-4">💬</div>
                <h1 className="text-2xl font-bold text-white mb-2">
                  AI Chatbot
                </h1>
                <p className="text-sm text-zinc-400 text-center">
                  Start a conversation by typing a question below.
                </p>
              </div>
            ) : (
              <ul className="space-y-4 py-2">
                {messages.map((item, index) => (
                  <li
                    key={index}
                    className={`text-left p-4 rounded-lg border ${
                      item.type === "question"
                        ? "bg-zinc-800 border-zinc-700 ml-12"
                        : "bg-zinc-850 border-zinc-750 mr-12"
                    }`}
                  >
                    <div className="flex gap-2.5">
                      <span className="text-lg flex-shrink-0">
                        {item.type === "question" ? "👤" : "🤖"}
                      </span>
                      <div className="flex-1 overflow-hidden">
                        {item.type === "question" ? (
                          <p className="text-sm text-white whitespace-pre-wrap">{item.text}</p>
                        ) : Array.isArray(item.text) ? (
                          <div className="space-y-0.5">
                            {item.text.map((ansItem, ansIndex) => (
                              <Answer
                                key={ansIndex}
                                ans={ansItem}
                                totalResult={item.text.length}
                                index={ansIndex}
                              />
                            ))}
                          </div>
                        ) : (
                          <Answer ans={item.text} totalResult={1} index={0} />
                        )}
                      </div>
                    </div>
                  </li>
                ))}
                
                {/* Thinking Loader */}
                {loading && (
                  <li className="text-left p-4 rounded-lg bg-zinc-850 border border-zinc-750 mr-12">
                    <div className="flex gap-2.5 items-center">
                      <span className="text-lg">🤖</span>
                      <span className="text-xs text-zinc-405">Thinking...</span>
                    </div>
                  </li>
                )}
                <div ref={messagesEndRef} />
              </ul>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="max-w-4xl mx-auto w-full">
          <div className="bg-zinc-800 border border-zinc-700 rounded-xl p-3 shadow-md">
            <div className="flex gap-3 items-end">
              <textarea
                ref={textareaRef}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask me anything... (Shift+Enter for new line)"
                className="flex-1 bg-zinc-700 text-zinc-100 placeholder-zinc-400 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none max-h-[140px] min-h-[40px] leading-relaxed"
                rows="1"
                disabled={loading}
              />
              <button
                onClick={askQuestion}
                disabled={loading || !question.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-700 disabled:text-zinc-500 text-white rounded-lg px-5 py-2.5 text-sm font-medium transition-colors cursor-pointer"
              >
                Send
              </button>
            </div>
            <p className="text-[10px] text-zinc-500 text-left mt-2">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
