
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar.tsx';
import ChatWindow from './components/ChatWindow.tsx';
import ChatInput from './components/ChatInput.tsx';
import { MenuIcon, PlusIcon } from './components/Icons.tsx';
import { ChatThread, Message } from './types.ts';
import { streamChatResponse } from './services/geminiService.ts';

const App: React.FC = () => {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userName, setUserName] = useState<string>('');
  const [showOnboarding, setShowOnboarding] = useState(true);

  useEffect(() => {
    const savedThreads = localStorage.getItem('dot_threads');
    const savedName = localStorage.getItem('dot_user_name');
    
    if (savedName) {
      setUserName(savedName);
      setShowOnboarding(false);
    }

    if (savedThreads) {
      try {
        const parsed = JSON.parse(savedThreads);
        setThreads(parsed);
        if (parsed.length > 0) setActiveThreadId(parsed[0].id);
      } catch (e) {
        console.error("Failed to parse threads", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('dot_threads', JSON.stringify(threads));
  }, [threads]);

  const activeThread = threads.find(t => t.id === activeThreadId) || null;

  const handleNewChat = useCallback(() => {
    setActiveThreadId(null);
    setIsSidebarOpen(false);
  }, []);

  const handleDeleteThread = useCallback((id: string) => {
    setThreads(prev => {
      const filtered = prev.filter(t => t.id !== id);
      if (activeThreadId === id) setActiveThreadId(null);
      return filtered;
    });
  }, [activeThreadId]);

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userName.trim()) {
      localStorage.setItem('dot_user_name', userName.trim());
      setShowOnboarding(false);
    }
  };

  const handleSendMessage = async (content: string) => {
    let currentThreadId = activeThreadId;
    
    if (!currentThreadId) {
      currentThreadId = Date.now().toString();
      const newThread: ChatThread = {
        id: currentThreadId,
        title: content.slice(0, 30) + (content.length > 30 ? '...' : ''),
        messages: [],
        createdAt: Date.now()
      };
      setThreads(prev => [newThread, ...prev]);
      setActiveThreadId(currentThreadId);
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now()
    };

    const botMsgId = (Date.now() + 1).toString();
    const botMsg: Message = {
      id: botMsgId,
      role: 'model',
      content: '',
      timestamp: Date.now()
    };

    setThreads(prev => prev.map(t => {
      if (t.id === currentThreadId) {
        const title = t.messages.length === 0 
          ? content.slice(0, 30) + (content.length > 30 ? '...' : '') 
          : t.title;
        return { ...t, title, messages: [...t.messages, userMsg, botMsg] };
      }
      return t;
    }));

    setIsLoading(true);

    const historyForAi = threads.find(t => t.id === currentThreadId)?.messages || [];
    const fullHistory = [...historyForAi, userMsg];

    await streamChatResponse(
      fullHistory,
      (chunk) => {
        setThreads(prev => prev.map(t => {
          if (t.id === currentThreadId) {
            return {
              ...t,
              messages: t.messages.map(m => 
                m.id === botMsgId ? { ...m, content: m.content + chunk } : m
              )
            };
          }
          return t;
        }));
      },
      () => setIsLoading(false),
      () => {
        setIsLoading(false);
        setThreads(prev => prev.map(t => {
          if (t.id === currentThreadId) {
            return {
              ...t,
              messages: t.messages.map(m => 
                m.id === botMsgId ? { ...m, content: "My apologies, I hit a snag. Let's try that again." } : m
              )
            };
          }
          return t;
        }));
      }
    );
  };

  if (showOnboarding) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020202]">
        <div className="w-full max-w-sm p-8 text-center">
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center mb-10 mx-auto dot-logo-glow">
            <div className="w-2.5 h-2.5 bg-black rounded-full"></div>
          </div>
          <h1 className="text-3xl font-bold mb-3 tracking-tight">Who's there?</h1>
          <p className="text-zinc-500 mb-8 text-sm">Introduce yourself to get started with dot.</p>
          <form onSubmit={handleOnboardingSubmit} className="space-y-4">
            <input 
              autoFocus
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Your name"
              className="w-full px-6 py-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl text-zinc-100 placeholder-zinc-700 transition-all focus:border-zinc-600"
            />
            <button 
              disabled={!userName.trim()}
              className="w-full py-4 bg-white text-black font-bold rounded-2xl hover:bg-zinc-200 transition-all disabled:opacity-20"
            >
              Start Chatting
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-transparent text-zinc-100 overflow-hidden relative">
      <Sidebar 
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={(id) => {
          setActiveThreadId(id);
          setIsSidebarOpen(false);
        }}
        onNewChat={handleNewChat}
        onDeleteThread={handleDeleteThread}
        isOpen={isSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <main className="flex-1 flex flex-col relative bg-transparent">
        <header className="h-16 flex items-center justify-between px-4 lg:px-6 z-20">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-zinc-500 hover:text-white"
            >
              <MenuIcon />
            </button>
            <div className="flex items-center gap-3 cursor-pointer select-none" onClick={handleNewChat}>
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg">
                <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
              </div>
              <span className="font-bold text-lg tracking-tight">dot.</span>
            </div>
          </div>
          
          <button 
            onClick={handleNewChat}
            className="p-2.5 text-zinc-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
            title="New Chat"
          >
            <PlusIcon className="w-5 h-5" />
          </button>
        </header>

        <ChatWindow 
          messages={activeThread?.messages || []} 
          isStreaming={isLoading}
          userName={userName}
        />

        <ChatInput 
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
};

export default App;
