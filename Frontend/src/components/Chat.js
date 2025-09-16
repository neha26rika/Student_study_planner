import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, BookOpen, Trash2, Bot, User } from 'lucide-react';
import axios from 'axios';

const Chat = ({ currentSyllabus, user }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Load chat history
    if (user && currentSyllabus) {
      loadChatHistory();
    }
    
    // Add welcome message
    if (messages.length === 0) {
      setMessages([{
        id: 'welcome',
        type: 'bot',
        message: currentSyllabus 
          ? `Hello! I'm your AI study assistant. I'm ready to help you with questions about "${currentSyllabus.fileName}". What would you like to know?`
          : "Hello! I'm your AI study assistant. Upload a syllabus first, and I'll be able to provide more specific help with your studies!",
        timestamp: new Date().toISOString()
      }]);
    }
  }, [currentSyllabus, user]);

  const loadChatHistory = async () => {
    try {
      const response = await axios.get(
        `/api/chat/history/${user.id}/${currentSyllabus?.syllabusId || ''}`
      );
      setChatHistory(response.data);
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now() + '-user',
      type: 'user',
      message: inputMessage.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await axios.post('/api/chat/message', {
        message: userMessage.message,
        syllabusId: currentSyllabus?.syllabusId,
        userId: user?.id
      });

      const botMessage = {
        id: Date.now() + '-bot',
        type: 'bot',
        message: response.data.response,
        timestamp: response.data.timestamp
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        id: Date.now() + '-error',
        type: 'bot',
        message: "Sorry, I'm having trouble responding right now. Please try again later.",
        timestamp: new Date().toISOString(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    if (window.confirm('Are you sure you want to clear the chat history?')) {
      try {
        if (user && currentSyllabus) {
          await axios.delete(`/api/chat/history/${user.id}/${currentSyllabus.syllabusId}`);
        }
        setMessages([{
          id: 'welcome-new',
          type: 'bot',
          message: "Chat cleared! How can I help you with your studies?",
          timestamp: new Date().toISOString()
        }]);
      } catch (error) {
        console.error('Failed to clear chat:', error);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suggestedQuestions = [
    "What are the main topics I should focus on?",
    "Can you explain this concept in simple terms?",
    "What's the best way to study for this subject?",
    "Can you create a quiz question for me?",
    "How should I prioritize my study time?",
    "What are some good study techniques for this material?"
  ];

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Study Assistant</h1>
          <p className="text-gray-600">Ask questions and get personalized help</p>
        </div>
        <button
          onClick={clearChat}
          className="btn-secondary flex items-center space-x-2"
        >
          <Trash2 className="h-4 w-4" />
          <span>Clear Chat</span>
        </button>
      </div>

      {/* Current Syllabus Info */}
      {currentSyllabus && (
        <div className="card bg-blue-50 border-blue-200 mb-4">
          <div className="flex items-center space-x-3">
            <BookOpen className="h-5 w-5 text-blue-600" />
            <div>
              <p className="font-medium text-blue-900">Discussing:</p>
              <p className="text-blue-700 text-sm">{currentSyllabus.fileName}</p>
            </div>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 bg-white rounded-lg border border-gray-200 flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          
          {loading && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Bot className="h-4 w-4 text-blue-600" />
              </div>
              <div className="bg-gray-100 rounded-lg p-3 max-w-md">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        {messages.length <= 1 && (
          <div className="p-4 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-3">Try asking:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => setInputMessage(question)}
                  className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full hover:bg-gray-200 transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex space-x-3">
            <div className="flex-1">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={
                  currentSyllabus 
                    ? "Ask me anything about your syllabus..." 
                    : "Upload a syllabus first for more specific help..."
                }
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={2}
                disabled={loading}
              />
            </div>
            <button
              onClick={sendMessage}
              disabled={!inputMessage.trim() || loading}
              className="btn-primary px-4 py-2 h-fit self-end"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
};

// Message Bubble Component
const MessageBubble = ({ message }) => {
  const isBot = message.type === 'bot';
  const isUser = message.type === 'user';

  return (
    <div className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
        isBot ? 'bg-blue-100' : 'bg-green-100'
      }`}>
        {isBot ? (
          <Bot className="h-4 w-4 text-blue-600" />
        ) : (
          <User className="h-4 w-4 text-green-600" />
        )}
      </div>

      {/* Message Content */}
      <div className={`max-w-md ${isUser ? 'ml-auto' : ''}`}>
        <div className={`rounded-lg p-3 ${
          isBot 
            ? message.isError 
              ? 'bg-red-50 text-red-800' 
              : 'bg-gray-100 text-gray-900'
            : 'bg-blue-600 text-white'
        }`}>
          <p className="text-sm whitespace-pre-wrap">{message.message}</p>
        </div>
        
        {/* Timestamp */}
        <p className={`text-xs text-gray-500 mt-1 ${isUser ? 'text-right' : ''}`}>
          {new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </p>
      </div>
    </div>
  );
};

export default Chat;