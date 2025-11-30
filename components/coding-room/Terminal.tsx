import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, X, Plus, Trash2, Monitor, Maximize2, MoreHorizontal, LayoutList } from 'lucide-react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { io, Socket } from 'socket.io-client';
import 'xterm/css/xterm.css';
import { useFileStore } from '../../store/useFileStore';

interface TerminalProps {
  height: number;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDark: boolean;
  onActiveSocketChange: (socket: Socket | null) => void;
  onToggleMaximize: () => void;
  onClose: () => void;
}

interface TerminalInstanceProps {
  id: string;
  isActive: boolean;
  isDark: boolean;
  onSocketReady: (id: string, socket: Socket) => void;
}

const TerminalInstance: React.FC<TerminalInstanceProps> = ({ id, isActive, isDark, onSocketReady }) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!terminalRef.current) return;

    // Initialize XTerm
    const term = new XTerm({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'Menlo, Monaco, "Courier New", monospace',
      theme: {
        background: isDark ? '#151923' : '#ffffff',
        foreground: isDark ? '#d4d4d4' : '#333333',
        cursor: isDark ? '#ffffff' : '#000000',
        selectionBackground: isDark ? '#3e4451' : '#e5e5e5',
      },
      convertEol: true,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    fitAddon.fit();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    // Initialize Socket
    const socket = io('http://localhost:3001');
    socketRef.current = socket;
    onSocketReady(id, socket);

    // Socket Listeners
    socket.on('connect', () => {
      term.writeln('\x1b[1;32mConnected to backend server.\x1b[0m');
      term.write('\r\n$ ');
    });

    socket.on('terminal:data', (data: string) => {
      term.write(data);
    });

    // Input Handling
    let currentLine = '';
    term.onData((data) => {
      const code = data.charCodeAt(0);
      if (code === 13) { // Enter
        term.write('\r\n');
        socket.emit('terminal:write', currentLine + '\r\n');
        currentLine = '';
      } else if (code === 127) { // Backspace
        if (currentLine.length > 0) {
          currentLine = currentLine.slice(0, -1);
          term.write('\b \b');
        }
      } else if (code >= 32) {
        currentLine += data;
        term.write(data);
      }
    });

    return () => {
      term.dispose();
      socket.disconnect();
    };
  }, []); // Run once on mount

  // Update Theme
  useEffect(() => {
    if (xtermRef.current) {
      xtermRef.current.options.theme = {
        background: isDark ? '#151923' : '#ffffff',
        foreground: isDark ? '#d4d4d4' : '#333333',
        cursor: isDark ? '#ffffff' : '#000000',
        selectionBackground: isDark ? '#3e4451' : '#e5e5e5',
      };
    }
  }, [isDark]);

  // Handle Resize/Visibility
  useEffect(() => {
    if (isActive && fitAddonRef.current) {
      setTimeout(() => {
        fitAddonRef.current?.fit();
        xtermRef.current?.focus();
      }, 50);
    }
  }, [isActive]);

  return <div ref={terminalRef} className="h-full w-full absolute inset-0 pl-4 pt-2" />;
};

export const Terminal: React.FC<TerminalProps> = ({ height, activeTab, setActiveTab, isDark, onActiveSocketChange, onToggleMaximize, onClose }) => {
  const [terminals, setTerminals] = useState<{ id: string; name: string; socket: Socket | null }[]>([
    { id: '1', name: 'bash', socket: null }
  ]);
  const [activeTerminalId, setActiveTerminalId] = useState('1');
  const [terminalsListWidth, setTerminalsListWidth] = useState(160);
  const [isResizingList, setIsResizingList] = useState(false);

  const handleSocketReady = (id: string, socket: Socket) => {
    setTerminals(prev => prev.map(t => t.id === id ? { ...t, socket } : t));
    if (id === activeTerminalId) {
      onActiveSocketChange(socket);
    }
  };

  const addTerminal = () => {
    const newId = String(Date.now());
    setTerminals(prev => [...prev, { id: newId, name: 'bash', socket: null }]);
    setActiveTerminalId(newId);
  };

  const removeTerminal = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const newTerminals = terminals.filter(t => t.id !== id);
    setTerminals(newTerminals);
    
    if (activeTerminalId === id) {
      if (newTerminals.length > 0) {
        setActiveTerminalId(newTerminals[newTerminals.length - 1].id);
      } else {
        setActiveTerminalId('');
      }
    }
  };

  // Resizing Logic for Terminals List
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isResizingList) {
        // Calculate new width (from right edge)
        // Since the list is on the right, we need to calculate based on window width or container width
        // But simpler: we are dragging the left border of the list.
        // So width = window.innerWidth - e.clientX
        const newWidth = window.innerWidth - e.clientX;
        if (newWidth > 100 && newWidth < 400) {
            setTerminalsListWidth(newWidth);
        }
      }
    };

    const handleMouseUp = () => {
      setIsResizingList(false);
    };

    if (isResizingList) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizingList]);

  return (
    <div 
      style={{ height }}
      className="bg-white dark:bg-[#151923] border-t border-gray-200 dark:border-white/5 flex flex-col shrink-0"
    >
       <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-white/5 shrink-0">
          <div className="flex gap-6">
             {['TERMINAL'].map((tab) => (
               <button 
                 key={tab}
                 onClick={() => setActiveTab(tab)}
                 className={`text-xs font-semibold transition-colors pb-2 -mb-2.5 border-b-2 ${
                   activeTab === tab 
                     ? 'text-gray-900 dark:text-white border-blue-500' 
                     : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 border-transparent'
                 }`}
               >
                 {tab}
               </button>
             ))}
          </div>
          <div className="flex items-center gap-3">
             <div className="flex items-center gap-1">
                <button className="p-1 hover:bg-gray-100 dark:hover:bg-white/10 rounded text-gray-500 dark:text-gray-400" title="New Terminal" onClick={addTerminal}>
                    <Plus size={14} />
                </button>
             </div>
             <div className="w-px h-4 bg-gray-200 dark:bg-white/10 mx-1"></div>
             <div className="flex items-center gap-1">
                <button 
                    className="p-1 hover:bg-gray-100 dark:hover:bg-white/10 rounded text-gray-500 dark:text-gray-400" 
                    title="Maximize Panel"
                    onClick={onToggleMaximize}
                >
                    <Maximize2 size={14} />
                </button>
                <button 
                    className="p-1 hover:bg-gray-100 dark:hover:bg-white/10 rounded text-gray-500 dark:text-gray-400" 
                    title="Close Panel"
                    onClick={onClose}
                >
                    <X size={14} />
                </button>
             </div>
          </div>
       </div>
       
       <div className="flex-1 bg-white dark:bg-[#151923] overflow-hidden relative flex">
          {activeTab === 'TERMINAL' ? (
             <div className="flex-1 flex h-full">
                {/* Active Terminal Area */}
                <div className="flex-1 relative bg-white dark:bg-[#151923]">
                    {terminals.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-500 dark:text-gray-400 text-sm">
                            <p>No open terminals</p>
                        </div>
                    ) : (
                        terminals.map(term => (
                            <div 
                                key={term.id} 
                                className="absolute inset-0"
                                style={{ 
                                    visibility: activeTerminalId === term.id ? 'visible' : 'hidden',
                                    zIndex: activeTerminalId === term.id ? 10 : 0
                                }}
                            >
                                <TerminalInstance 
                                    id={term.id}
                                    isActive={activeTerminalId === term.id}
                                    isDark={isDark}
                                    onSocketReady={handleSocketReady}
                                />
                            </div>
                        ))
                    )}
                </div>

                {/* Resizer Handle */}
                <div 
                    className="w-1 cursor-col-resize hover:bg-blue-500 active:bg-blue-600 transition-colors bg-gray-200 dark:bg-white/5 z-20"
                    onMouseDown={() => setIsResizingList(true)}
                />

                {/* Terminal List (Sidebar for Terminals) - Moved to Right */}
                <div 
                    style={{ width: terminalsListWidth }}
                    className="border-l border-gray-200 dark:border-white/5 flex flex-col bg-gray-50 dark:bg-[#0B0E14] shrink-0"
                >
                    <div className="flex items-center justify-between px-3 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 dark:border-white/5">
                        <span>Open Terminals</span>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {terminals.map(term => (
                            <div 
                                key={term.id}
                                onClick={() => setActiveTerminalId(term.id)}
                                className={`group flex items-center justify-between px-3 py-2 text-xs cursor-pointer border-l-2 ${
                                    activeTerminalId === term.id 
                                    ? 'bg-white dark:bg-[#151923] text-gray-900 dark:text-white font-medium border-blue-500' 
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 border-transparent'
                                }`}
                            >
                                <div className="flex items-center gap-2 truncate">
                                    <Monitor size={12} className={activeTerminalId === term.id ? 'text-blue-500' : ''} />
                                    <span>{term.name}</span>
                                </div>
                                <Trash2 
                                    size={12} 
                                    className="opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity"
                                    onClick={(e) => removeTerminal(term.id, e)}
                                />
                            </div>
                        ))}
                    </div>
                </div>
             </div>
          ) : (
             <div className="p-4 font-mono text-xs text-gray-600 dark:text-gray-400 overflow-y-auto h-full w-full">
                {activeTab === 'OUTPUT' && (
                   <div className="text-gray-500 italic animate-in fade-in duration-300">
                     [Info] Extension "ESLint" is now active.<br/>
                     [Info] Loading snippets from ./snippets<br/>
                     [Info] Extension host terminated unexpectedly.
                   </div>
                )}
                {activeTab === 'PROBLEMS' && (
                   <div className="text-gray-500 italic animate-in fade-in duration-300">
                     No problems have been detected in the workspace.
                   </div>
                )}
                {activeTab === 'DEBUG CONSOLE' && (
                   <div className="text-gray-500 italic animate-in fade-in duration-300">
                     Debug console is ready. Attach a debugger to start inspecting.
                   </div>
                )}
             </div>
          )}
       </div>
    </div>
  );
};
