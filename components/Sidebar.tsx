
import React from 'react';
import { PlusIcon, ChatIcon, TrashIcon, SidebarIcon } from './Icons';
import { ChatThread } from '../types';

interface SidebarProps {
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (id: string) => void;
  onNewChat: () => void;
  onDeleteThread: (id: string) => void;
  isOpen: boolean;
  isCollapsed: boolean;
  toggleCollapse: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  threads, 
  activeThreadId, 
  onSelectThread, 
  onNewChat, 
  onDeleteThread,
  isOpen,
  isCollapsed,
  toggleCollapse
}) => {
  const widthClass = isCollapsed ? 'w-20' : 'w-72';

  return (
    <aside className={`${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static z-40 ${widthClass} h-full bg-[#0a0a0b]/80 backdrop-blur-xl border-r border-zinc-900 transition-all duration-300 ease-in-out flex flex-col`}>
      <div className="p-4 flex items-center justify-between">
        {!isCollapsed && (
          <button 
            onClick={onNewChat}
            className="flex-1 mr-2 flex items-center gap-3 px-4 py-3 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-colors text-sm font-medium"
          >
            <PlusIcon className="w-4 h-4 text-white" />
            <span className="text-zinc-200">New Chat</span>
          </button>
        )}
        
        {isCollapsed && (
           <button 
           onClick={onNewChat}
           className="w-12 h-12 flex items-center justify-center bg-zinc-900/50 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-colors mb-2"
         >
           <PlusIcon className="w-5 h-5 text-white" />
         </button>
        )}

        <button 
          onClick={toggleCollapse}
          className="p-2 text-zinc-500 hover:text-white rounded-lg hidden lg:block"
          title={isCollapsed ? "Expand" : "Collapse"}
        >
          <SidebarIcon />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-2 space-y-1">
        {!isCollapsed && (
          <div className="px-2 py-4 text-xs font-semibold text-zinc-600 uppercase tracking-wider">
            History
          </div>
        )}
        
        {threads.map((thread) => (
          <div 
            key={thread.id}
            className={`group relative flex items-center gap-3 ${isCollapsed ? 'justify-center p-3' : 'px-3 py-2.5'} rounded-lg cursor-pointer transition-all ${
              activeThreadId === thread.id 
                ? 'bg-zinc-900 text-white shadow-lg' 
                : 'text-zinc-500 hover:bg-zinc-900/50 hover:text-zinc-200'
            }`}
            onClick={() => onSelectThread(thread.id)}
            title={isCollapsed ? thread.title : undefined}
          >
            <ChatIcon className="w-4 h-4 shrink-0" />
            {!isCollapsed && (
              <>
                <span className="text-sm truncate pr-6">{thread.title}</span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteThread(thread.id);
                  }}
                  className="absolute right-2 opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        ))}
      </div>
      
      {/* Footer plan section removed as requested */}
    </aside>
  );
};

export default Sidebar;
