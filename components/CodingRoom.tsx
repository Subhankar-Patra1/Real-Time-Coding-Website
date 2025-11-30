import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { Header } from './coding-room/Header';
import { Sidebar } from './coding-room/Sidebar';
import { Terminal } from './coding-room/Terminal';
import { Editor } from './coding-room/Editor';
import { Preview } from './coding-room/Preview';
import { useFileStore } from '../store/useFileStore';
import { FileNode, User } from '../types';
import { findNodeParent, getNodePath } from '../utils/fileSystem';

interface CodingRoomProps {
  isDark: boolean;
  toggleTheme: () => void;
  userName: string;
  roomId: string;
  isAdmin: boolean;
  onLeave: () => void;
}

export const CodingRoom: React.FC<CodingRoomProps> = ({ isDark, toggleTheme, userName, roomId, isAdmin, onLeave }) => {
  // Store
  const { 
    files, 
    activeFileId, 
    fileContents, 
    openFile, 
    updateFileContent,
    toggleFolder,
    deleteItem,
    renameItem,
    createItem,
    fetchFiles,
    saveFile
  } = useFileStore();

  // Socket for File Watching & Run Command
  const [socket, setSocket] = useState<Socket | null>(null);

  // Awareness State
  const [users, setUsers] = useState<User[]>([]);
  const [awareness, setAwareness] = useState<any>(null);

  // Initial Fetch & Socket Setup
  useEffect(() => {
    fetchFiles();

    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);

    newSocket.on('file:refresh', () => {
      fetchFiles();
      setPreviewRefreshTrigger(prev => prev + 1);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [fetchFiles]);

  // Room Awareness Setup
  useEffect(() => {
    if (!roomId) return;

    const doc = new Y.Doc();
    // Connect to a room-specific channel for presence
    // The server expects connections at /collaboration/room-name
    const wsProvider = new WebsocketProvider('ws://localhost:3001/collaboration', `room-${roomId}`, doc);
    
    setAwareness(wsProvider.awareness);

    // Set local user info
    const randomColor = '#' + Math.floor(Math.random()*16777215).toString(16);
    const initialUser = {
      name: userName,
      color: randomColor,
      currentFile: null,
      isAdmin: isAdmin
    };

    wsProvider.awareness.setLocalStateField('user', initialUser);

    // Listen for changes
    const handleAwarenessChange = () => {
      const states = Array.from(wsProvider.awareness.getStates().values());
      const activeUsers = states.map((s: any) => s.user).filter((u: any) => u && u.name);
      setUsers(activeUsers);
    };

    wsProvider.awareness.on('change', handleAwarenessChange);
    
    // Ensure we broadcast when connected
    const handleStatus = (event: any) => {
        console.log('Yjs Connection Status:', event.status);
        if (event.status === 'connected') {
            // Re-apply local state to ensure broadcast if needed
            const currentState = wsProvider.awareness.getLocalState();
            if (!currentState || !currentState.user) {
                wsProvider.awareness.setLocalStateField('user', initialUser);
            }
        }
    };
    wsProvider.on('status', handleStatus);
    
    // Initial sync to ensure local user is visible immediately
    handleAwarenessChange();

    return () => {
      wsProvider.off('status', handleStatus);
      wsProvider.awareness.off('change', handleAwarenessChange);
      wsProvider.destroy();
      doc.destroy();
    };
  }, [roomId, userName, isAdmin]);

  // Derived state
  const activeFileNode = useMemo(() => {
    const findNode = (nodes: FileNode[], id: string): FileNode | null => {
      for (const node of nodes) {
        if (node.id === id) return node;
        if (node.children) {
          const found = findNode(node.children, id);
          if (found) return found;
        }
      }
      return null;
    };
    return activeFileId ? findNode(files, activeFileId) : null;
  }, [files, activeFileId]);

  const activeFileName = activeFileNode?.name || 'No File Selected';
  const activeRelativePath = useMemo(() => {
      if (!activeFileId) return null;
      const pathParts = getNodePath(files, activeFileId);
      return pathParts ? pathParts.join('/') : null;
  }, [files, activeFileId]);

  // Update current file in awareness
  useEffect(() => {
    if (awareness) {
      const currentState = awareness.getLocalState();
      if (currentState && currentState.user) {
        awareness.setLocalStateField('user', {
            ...currentState.user,
            currentFile: activeFileId ? activeFileName : null
        });
      }
    }
  }, [activeFileName, activeFileId, awareness]);

  const code = activeFileId ? (fileContents[activeFileId] || '') : '';

  const [activeTerminalTab, setActiveTerminalTab] = useState('TERMINAL');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewRefreshTrigger, setPreviewRefreshTrigger] = useState(0);
  const [activeTerminalSocket, setActiveTerminalSocket] = useState<Socket | null>(null);
  
  // Layout State for Resizing
  const [sidebarWidth, setSidebarWidth] = useState(256); // Default 256px
  const [terminalHeight, setTerminalHeight] = useState(192); // Default 192px
  const [isDraggingSidebar, setIsDraggingSidebar] = useState(false);
  const [isDraggingTerminal, setIsDraggingTerminal] = useState(false);
  const [isTerminalVisible, setIsTerminalVisible] = useState(true);
  const [isTerminalMaximized, setIsTerminalMaximized] = useState(false);
  const previousTerminalHeight = useRef(192);

  // Local Sidebar State
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Project Name State
  const [projectName, setProjectName] = useState(`Project-${roomId || 'Alpha'}`);
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [isProjectOpen, setIsProjectOpen] = useState(true);

  // Copy State
  const [isCopied, setIsCopied] = useState(false);

  // Auto Save State
  const [isAutoSaveOn, setIsAutoSaveOn] = useState(false);

  // Auto Save Effect
  useEffect(() => {
    if (!isAutoSaveOn || !activeFileId) return;

    const timeoutId = setTimeout(() => {
      saveFile(activeFileId);
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [code, activeFileId, isAutoSaveOn, saveFile]);

  // Refs for resizing
  const containerRef = useRef<HTMLDivElement>(null);

  // Actions
  const handleNodeClick = (node: FileNode) => {
      setSelectedId(node.id);
      if (node.type === 'folder') {
          toggleFolder(node.id);
      } else {
          openFile(node.id);
      }
  };

  const handleDeleteItem = async (id: string) => {
    await deleteItem(id);
    if (selectedId === id) setSelectedId(null);
  };

  const handleRenameStart = (id: string) => {
    setEditingId(id);
  };

  const handleRenameSave = async (id: string, newName: string) => {
    if (newName.trim()) {
        await renameItem(id, newName);
    } else {
        // If name is empty, check if it's a new file (empty name in store) and delete it
        const findNode = (nodes: FileNode[], nodeId: string): FileNode | null => {
            for (const node of nodes) {
                if (node.id === nodeId) return node;
                if (node.children) {
                    const found = findNode(node.children, nodeId);
                    if (found) return found;
                }
            }
            return null;
        };
        const node = findNode(files, id);
        if (node && node.name === '') {
            await deleteItem(id);
        }
    }
    setEditingId(null);
  };

  const handleRenameCancel = () => {
      setEditingId(null);
  }

  const handleCreate = async (type: 'file' | 'folder') => {
      setSearchQuery(''); // Clear search to ensure visibility of new item
      let parentId: string | null = null;
      
      if (selectedId) {
          // Check if selected node is a folder
          const findNode = (nodes: FileNode[], id: string): FileNode | undefined => {
              for (const node of nodes) {
                  if (node.id === id) return node;
                  if (node.children) {
                      const found = findNode(node.children, id);
                      if (found) return found;
                  }
              }
              return undefined;
          };
          
          const node = findNode(files, selectedId);
          if (node) {
              if (node.type === 'folder') {
                  parentId = node.id;
              } else {
                  parentId = findNodeParent(files, node.id);
              }
          }
      }
      
      const newId = await createItem(type, parentId, 'New ' + (type === 'folder' ? 'Folder' : 'File'));
      if (newId) {
        setEditingId(newId);
        setSelectedId(newId);
      }
  }

  const handleCopyRoomCode = () => {
    navigator.clipboard.writeText(roomId || "RM-8392");
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleToggleMaximizeTerminal = () => {
    if (isTerminalMaximized) {
      setTerminalHeight(previousTerminalHeight.current);
      setIsTerminalMaximized(false);
    } else {
      previousTerminalHeight.current = terminalHeight;
      // Maximize (full height minus header)
      setTerminalHeight(window.innerHeight - 56); 
      setIsTerminalMaximized(true);
    }
  };

  const handleCloseTerminal = () => {
    setIsTerminalVisible(false);
  };

  const handleRun = async () => {
    if (!activeFileNode || activeFileNode.type !== 'file') return;
    
    // Ensure terminal is visible
    if (!isTerminalVisible) {
        setIsTerminalVisible(true);
    }
    
    // Save before running
    if (activeFileId) {
        await saveFile(activeFileId);
    }

    const fileName = activeFileNode.name;
    let command = '';

    if (fileName.endsWith('.js')) {
      command = `node "${fileName}"\r\n`;
    } else if (fileName.endsWith('.ts')) {
      // Assuming ts-node or similar is available, or just warn
      command = `echo "Running TypeScript files requires ts-node configuration."\r\n`;
    } else if (fileName.endsWith('.py')) {
      command = `python "${fileName}"\r\n`;
    } else if (fileName.endsWith('.c')) {
      // Compile and run C
      const outputName = fileName.replace('.c', '');
      command = `gcc "${fileName}" -o "${outputName}" ; ./"${outputName}"\r\n`;
    } else if (fileName.endsWith('.cpp') || fileName.endsWith('.cc')) {
      // Compile and run C++
      const outputName = fileName.replace(/\.(cpp|cc)$/, '');
      command = `g++ "${fileName}" -o "${outputName}" ; ./"${outputName}"\r\n`;
    } else {
      command = `echo "Cannot run ${fileName}"\r\n`;
    }

    if (command && activeTerminalSocket) {
      activeTerminalSocket.emit('terminal:write', command);
      setActiveTerminalTab('TERMINAL');
    }
  };

  // Save shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (activeFileId) {
          saveFile(activeFileId);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeFileId, saveFile]);

  // Resizing Logic
  const startResizingSidebar = useCallback(() => setIsDraggingSidebar(true), []);
  const startResizingTerminal = useCallback(() => setIsDraggingTerminal(true), []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingSidebar) {
        // Calculate new width
        const newWidth = e.clientX;
        if (newWidth > 150 && newWidth < 600) {
           setSidebarWidth(newWidth);
        }
      }
      if (isDraggingTerminal) {
        // Calculate new height (from bottom)
        const newHeight = window.innerHeight - e.clientY;
        if (newHeight > 100 && newHeight < window.innerHeight - 100) {
          setTerminalHeight(newHeight);
        }
      }
    };

    const handleMouseUp = () => {
      setIsDraggingSidebar(false);
      setIsDraggingTerminal(false);
    };

    if (isDraggingSidebar || isDraggingTerminal) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      // Disable text selection while dragging
      document.body.style.userSelect = 'none';
      document.body.style.cursor = isDraggingSidebar ? 'col-resize' : 'row-resize';
    } else {
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [isDraggingSidebar, isDraggingTerminal]);

  // Filter files based on search query
  const filteredFiles = useMemo(() => {
    if (!searchQuery) return files;
    
    const lowerQuery = searchQuery.toLowerCase();
    
    const filterNode = (node: FileNode): FileNode | null => {
        const matchesName = node.name.toLowerCase().includes(lowerQuery);
        
        if (node.type === 'folder' && node.children) {
            const filteredChildren = node.children
                .map(child => filterNode(child))
                .filter((n): n is FileNode => n !== null);
            
            // If folder matches or has matching children
            if (matchesName || filteredChildren.length > 0) {
                return {
                    ...node,
                    isOpen: true, // Auto expand when searching
                    children: filteredChildren
                };
            }
        } else {
            if (matchesName) return node;
        }
        return null;
    };
    
    return files.map(filterNode).filter((n): n is FileNode => n !== null);
  }, [files, searchQuery]);

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-50 dark:bg-[#0B0E14] text-gray-900 dark:text-white overflow-hidden">
      <Header 
        isDark={isDark}
        toggleTheme={toggleTheme}
        userName={userName}
        roomId={roomId}
        onLeave={onLeave}
        onCopyRoomCode={handleCopyRoomCode}
        isCopied={isCopied}
        onRun={handleRun}
        onPreview={activeFileName.endsWith('.html') ? () => setIsPreviewOpen(!isPreviewOpen) : undefined}
        isPreviewOpen={isPreviewOpen}
      />

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden" ref={containerRef}>
        <Sidebar 
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          sidebarWidth={sidebarWidth}
          files={files}
          filteredFiles={filteredFiles}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          editingId={editingId}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          projectName={projectName}
          setProjectName={setProjectName}
          isProjectOpen={isProjectOpen}
          setIsProjectOpen={setIsProjectOpen}
          isEditingProject={isEditingProject}
          setIsEditingProject={setIsEditingProject}
          userName={userName}
          users={users}
          onLeave={onLeave}
          handleCreate={handleCreate}
          handleNodeClick={handleNodeClick}
          handleDeleteItem={handleDeleteItem}
          handleRenameStart={handleRenameStart}
          handleRenameSave={handleRenameSave}
          handleRenameCancel={handleRenameCancel}
          isAutoSaveOn={isAutoSaveOn}
          toggleAutoSave={() => setIsAutoSaveOn(!isAutoSaveOn)}
          isDragging={isDraggingSidebar}
        />

        {/* Resizer Handle (Horizontal) */}
        {isSidebarOpen && (
            <div 
              className="w-1 cursor-col-resize hover:bg-blue-500 active:bg-blue-600 transition-colors bg-transparent z-30"
              onMouseDown={startResizingSidebar}
            />
        )}

        <div className="flex-1 flex flex-col min-w-0">
           <div className="flex-1 flex min-h-0">
               <Editor 
                 activeFile={activeFileName}
                 code={code}
                 setCode={(newCode) => activeFileId && updateFileContent(activeFileId, newCode)}
                 isDark={isDark}
                 socket={socket}
                 activeFileId={activeFileId}
               />
               
               {isPreviewOpen && (
                   <div className="w-1/2 border-l border-gray-200 dark:border-white/5">
                       <Preview 
                           activeFile={activeRelativePath} 
                           onClose={() => setIsPreviewOpen(false)} 
                           refreshTrigger={previewRefreshTrigger}
                       />
                   </div>
               )}
           </div>

           {/* Resizer Handle (Vertical) */}
           {isTerminalVisible && (
               <div 
                 className="h-1 cursor-row-resize hover:bg-blue-500 active:bg-blue-600 transition-colors bg-gray-200 dark:bg-white/5 z-30 flex items-center justify-center group"
                 onMouseDown={startResizingTerminal}
               >
                  <div className="w-8 h-1 rounded-full bg-gray-300 dark:bg-gray-600 opacity-0 group-hover:opacity-100 transition-opacity" />
               </div>
           )}

           {isTerminalVisible && (
               <Terminal 
                 height={terminalHeight}
                 activeTab={activeTerminalTab}
                 setActiveTab={setActiveTerminalTab}
                 isDark={isDark}
                 onActiveSocketChange={setActiveTerminalSocket}
                 onToggleMaximize={handleToggleMaximizeTerminal}
                 onClose={handleCloseTerminal}
               />
           )}
        </div>
      </div>
    </div>
  );
};

