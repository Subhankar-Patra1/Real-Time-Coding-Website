import React from 'react';
import { Code2, Play, Share2, Sun, Moon, Copy, Check, Eye } from 'lucide-react';

interface HeaderProps {
  isDark: boolean;
  toggleTheme: () => void;
  userName: string;
  roomId: string;
  onLeave: () => void;
  onCopyRoomCode: () => void;
  isCopied: boolean;
  onRun?: () => void;
  onPreview?: () => void;
  isPreviewOpen?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  isDark, toggleTheme, userName, roomId, onLeave, onCopyRoomCode, isCopied, onRun, onPreview, isPreviewOpen 
}) => {
  return (
    <header className="h-14 bg-white dark:bg-[#151923] border-b border-gray-200 dark:border-white/5 flex items-center justify-between px-4 z-20 shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 cursor-pointer" onClick={onLeave}>
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
            <Code2 size={18} />
          </div>
          <span className="font-bold tracking-tight hidden sm:block">CodeFlow</span>
        </div>
        <div className="h-6 w-px bg-gray-300 dark:bg-white/10 mx-2 hidden sm:block"></div>
        
        <button 
          onClick={onCopyRoomCode}
          className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-[#0B0E14] px-3 py-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-[#1E2433] transition-colors group relative"
          title="Copy Room ID"
        >
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span className="font-mono font-medium">{roomId}</span>
          <div className="relative w-3 h-3">
            <Copy size={12} className={`absolute inset-0 transition-opacity ${isCopied ? 'opacity-0' : 'opacity-50 group-hover:opacity-100'}`} />
            <Check size={12} className={`absolute inset-0 text-green-500 transition-opacity ${isCopied ? 'opacity-100' : 'opacity-0'}`} />
          </div>
        </button>
      </div>

      <div className="flex items-center gap-3">
         <button 
            onClick={onRun}
            className="flex items-center gap-2 px-4 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-md text-sm font-medium transition-colors"
         >
            <Play size={14} fill="currentColor" /> Run
         </button>

         {onPreview && (
         <button 
            onClick={onPreview}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors border ${
                isPreviewOpen 
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800' 
                : 'bg-white dark:bg-[#151923] text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-[#1E2433]'
            }`}
         >
            <Eye size={14} /> Preview
         </button>
         )}
         
         <button className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-md text-sm font-medium transition-colors shadow-lg shadow-blue-500/20">
            <Share2 size={14} /> <span className="hidden sm:inline">Invite</span>
         </button>

         <div className="w-px h-6 bg-gray-300 dark:bg-white/10 mx-1"></div>

         <button 
            onClick={toggleTheme}
            className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5 transition-colors"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
         </button>
         
         <div className="flex items-center gap-2 pl-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-xs font-bold text-white ring-2 ring-white dark:ring-[#151923]">
              {userName.charAt(0).toUpperCase()}
            </div>
         </div>
      </div>
    </header>
  );
};
