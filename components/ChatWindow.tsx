
import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import { UserIcon } from './Icons';

interface ChatWindowProps {
  messages: Message[];
  isStreaming: boolean;
  userName?: string;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isStreaming, userName }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 animate-in fade-in duration-1000">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-8 dot-logo-glow">
          <div className="w-2.5 h-2.5 bg-black rounded-full"></div>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight">
          Hi {userName || 'there'}, how's your day going?
        </h2>
        <p className="text-zinc-500 max-w-sm mb-12 text-lg">
          I'm dot. Let's build something, solve a problem, or just chat about what's on your mind.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
          {[
            'Help me brainstorm a creative project', 
            'Explain something complex in simple terms', 
            'Help me write something personal and warm', 
            'Think through a difficult decision with me'
          ].map((suggestion) => (
            <button 
              key={suggestion}
              className="p-5 bg-zinc-900/30 backdrop-blur-sm border border-zinc-800/40 rounded-2xl text-left text-sm text-zinc-400 hover:bg-zinc-800/60 hover:text-white hover:border-zinc-700 transition-all group relative overflow-hidden"
            >
              <div className="relative z-10 flex items-center justify-between">
                <span>{suggestion}</span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold">→</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pt-4">
      <div className="max-w-3xl mx-auto space-y-10 pb-10 pt-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-5 sm:gap-7 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              msg.role === 'user' 
                ? 'bg-zinc-800 border border-zinc-700' 
                : 'bg-white shadow-[0_0_20px_rgba(255,255,255,0.1)]'
            }`}>
              {msg.role === 'user' ? (
                <UserIcon className="w-5 h-5 text-zinc-400" />
              ) : (
                <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
              )}
            </div>
            
            <div className={`flex-1 min-w-0 flex flex-col ${msg.role === 'user' ? 'items-end' : ''}`}>
              <div className={`prose prose-invert max-w-none text-zinc-100 text-[15px] sm:text-base leading-relaxed break-words whitespace-pre-wrap ${
                msg.role === 'user' 
                  ? 'bg-zinc-900/60 p-5 rounded-3xl border border-zinc-800 shadow-sm' 
                  : 'py-2 px-1'
              }`}>
                {msg.content}
                {msg.role === 'model' && msg.content === '' && (
                  <div className="flex space-x-1.5 mt-2 h-6 items-center">
                    <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-pulse"></div>
                    <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-pulse delay-75"></div>
                    <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-pulse delay-150"></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default ChatWindow;
