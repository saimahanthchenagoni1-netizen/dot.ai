
import React, { useState, useRef, useEffect } from 'react';
import { SendIcon, MicIcon, AttachIcon } from './Icons';

interface ChatInputProps {
  onSendMessage: (content: string) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [content, setContent] = useState('');
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dynamic height adjustment without scroll leakage
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '44px'; // Base height
      const scrollHeight = textareaRef.current.scrollHeight;
      if (scrollHeight > 44) {
        textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`;
      }
    }
  }, [content]);

  const handleSend = () => {
    if (content.trim() && !isLoading) {
      onSendMessage(content.trim());
      setContent('');
      if (textareaRef.current) textareaRef.current.style.height = '44px';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setContent(prev => prev + (prev.endsWith(' ') ? '' : ' ') + `[File: ${files[0].name}] `);
    }
  };

  const toggleVoiceTyping = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice typing is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setContent(prev => prev + (prev ? ' ' : '') + transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.start();
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-4 pb-8 pt-2">
      <div className="relative flex flex-col items-center">
        
        {/* Hidden File Input */}
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={handleFileChange}
          multiple
        />

        <div className="w-full relative group">
          {/* Subtle Outer Glow */}
          <div className="absolute -inset-[1px] bg-white/5 rounded-[28px] opacity-0 group-focus-within:opacity-100 transition duration-500"></div>
          
          <div className="relative bg-zinc-900/60 backdrop-blur-3xl border border-zinc-800/80 rounded-[26px] flex items-end p-1.5 transition-all group-focus-within:border-zinc-700/50">
            
            {/* Action Group: Left */}
            <div className="flex items-center pl-1 h-[44px]">
              <button 
                onClick={handleAttachClick}
                className="p-2.5 text-zinc-500 hover:text-white transition-colors rounded-xl hover:bg-zinc-800/50"
                title="Attach file"
              >
                <AttachIcon className="w-[22px] h-[22px]" />
              </button>

              <button 
                onClick={toggleVoiceTyping}
                className={`p-2.5 rounded-xl transition-all ${
                  isListening 
                    ? 'text-red-500 bg-red-500/10 animate-pulse' 
                    : 'text-zinc-500 hover:text-white hover:bg-zinc-800/50'
                }`}
                title="Voice Typing"
              >
                <MicIcon className="w-[20px] h-[20px]" />
              </button>
            </div>
            
            {/* Main Input Area */}
            <textarea
              ref={textareaRef}
              rows={1}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message dot."
              className="flex-1 bg-transparent border-none focus:ring-0 text-zinc-100 py-[11px] px-3 resize-none text-[16px] placeholder-zinc-500 min-h-[44px] max-h-[200px] leading-snug overflow-hidden"
            />

            {/* Send Button */}
            <div className="pr-1 h-[44px] flex items-center">
              <button 
                onClick={handleSend}
                disabled={!content.trim() || isLoading}
                className={`p-2.5 rounded-xl transition-all duration-300 ${
                  content.trim() && !isLoading 
                    ? 'bg-white text-black scale-100 shadow-[0_4px_12px_rgba(255,255,255,0.1)]' 
                    : 'bg-zinc-800/50 text-zinc-600 scale-95 opacity-50 cursor-not-allowed'
                }`}
              >
                <SendIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
        
        <p className="mt-4 text-[10px] text-zinc-700 font-semibold uppercase tracking-widest opacity-30 select-none">
          minimalist intelligence
        </p>
      </div>
    </div>
  );
};

export default ChatInput;
