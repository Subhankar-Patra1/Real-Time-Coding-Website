import React, { useEffect, useState } from 'react';
import MonacoEditor, { OnMount } from '@monaco-editor/react';
import { FileCode, X, Circle } from 'lucide-react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { MonacoBinding } from 'y-monaco';
import { useFileStore } from '../../store/useFileStore';
import { FileNode } from '../../types';
import { Socket } from 'socket.io-client';

interface EditorProps {
  activeFile: string;
  code: string;
  setCode: (code: string) => void;
  isDark?: boolean;
  socket?: Socket | null;
  activeFileId?: string | null;
}

export const Editor: React.FC<EditorProps> = ({ activeFile, code, setCode, isDark = false, socket, activeFileId }) => {
  const { 
    openFiles, 
    // activeFileId, // Already passed as prop
    setActiveFile, 
    closeFile, 
    files,
    fileContents,
    savedFileContents,
    updateFileContent 
  } = useFileStore();

  const [editor, setEditor] = useState<any>(null);
  const [provider, setProvider] = useState<WebsocketProvider | null>(null);

  // Handle Editor Mount
  const handleEditorDidMount: OnMount = (editor, monaco) => {
    setEditor(editor);
  };

  // Yjs Collaboration Setup
  useEffect(() => {
    if (!editor || !activeFileId) return;

    // 1. Create Yjs Document
    const doc = new Y.Doc();

    // 2. Connect to Websocket Provider
    // We use a custom path prefix 'collaboration/' so the server can intercept it
    // We encode the file ID to ensure valid URL
    const roomName = `collaboration/${encodeURIComponent(activeFileId)}`;
    const wsProvider = new WebsocketProvider('ws://localhost:3001', roomName, doc);
    
    setProvider(wsProvider);

    // 3. Bind Yjs Text to Monaco Editor
    const type = doc.getText('monaco');
    
    // Seed initial content if document is empty
    // We use the 'code' prop which contains the current file content from disk
    if (type.toString() === '' && code) {
        type.insert(0, code);
    }

    const binding = new MonacoBinding(type, editor.getModel(), new Set([editor]), wsProvider.awareness);

    // Update local state when Yjs updates (so we can save to disk)
    // MonacoBinding updates the model, which triggers editor.onDidChangeModelContent
    // But we also want to update our React state 'code' and the store
    
    // Actually, MonacoBinding handles the view. 
    // We need to ensure 'setCode' is called so the parent knows the content changed (for auto-save)
    
    return () => {
      wsProvider.destroy();
      doc.destroy();
      binding.destroy();
    };
  }, [editor, activeFileId]); // Re-run when file changes

  // Helper to find file node by ID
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

  // Determine language from file extension
  const getLanguage = (filename: string) => {
    if (!filename) return 'plaintext';
    const ext = filename.split('.').pop();
    switch (ext) {
      case 'ts':
      case 'tsx':
        return 'typescript';
      case 'js':
      case 'jsx':
        return 'javascript';
      case 'css':
        return 'css';
      case 'html':
        return 'html';
      case 'json':
        return 'json';
      case 'md':
        return 'markdown';
      default:
        return 'plaintext';
    }
  };

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setCode(value);
    }
  };

  const handleTabClick = (id: string) => {
    setActiveFile(id);
  };

  const handleCloseTab = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    closeFile(id);
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-[#0B0E14] relative overflow-hidden min-w-0">
        {/* Tab Bar */}
        <div className="h-10 bg-white dark:bg-[#151923] border-b border-gray-200 dark:border-white/5 flex items-center overflow-x-auto shrink-0 scrollbar-hide">
          {openFiles.map(fileId => {
            const node = findNode(files, fileId);
            if (!node) return null;
            
            const isActive = fileId === activeFileId;
            const isDirty = fileContents[fileId] !== savedFileContents[fileId];

            return (
              <div 
                key={fileId}
                onClick={() => handleTabClick(fileId)}
                className={`
                  flex items-center gap-2 px-4 py-2 border-r border-gray-200 dark:border-white/5 text-sm font-medium min-w-[120px] relative group cursor-pointer select-none transition-colors
                  ${isActive 
                    ? 'bg-gray-50 dark:bg-[#0B0E14] text-blue-600 dark:text-blue-400' 
                    : 'bg-white dark:bg-[#151923] text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1E2433]'
                  }
                `}
              >
                <FileCode size={14} className={isActive ? 'text-blue-500' : 'text-gray-400'} /> 
                <span className="truncate max-w-[150px]">{node.name}</span>
                
                <button 
                  onClick={(e) => handleCloseTab(e, fileId)}
                  className={`ml-auto rounded p-0.5 hover:bg-gray-200 dark:hover:bg-white/10 ${isDirty ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                  aria-label="Close tab"
                >
                  {isDirty ? (
                     <Circle size={8} fill="currentColor" className="text-gray-400 group-hover:hidden" />
                  ) : null}
                  <X size={12} className={isDirty ? 'hidden group-hover:block' : ''} />
                </button>
                
                {isActive && (
                  <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-500"></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Code Editor */}
        <div className="flex-1 relative overflow-hidden">
          {activeFileId ? (
             <MonacoEditor
                height="100%"
                path={activeFileId}
                language={getLanguage(activeFile)}
                defaultValue={code}
                theme={isDark ? "vs-dark" : "light"}
                onMount={handleEditorDidMount}
                onChange={handleEditorChange}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  wordWrap: 'on',
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                  padding: { top: 16, bottom: 16 }
                }}
              />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
               <div className="text-center">
                 <FileCode size={48} className="mx-auto mb-4 opacity-20" />
                 <p>Select a file to start editing</p>
               </div>
            </div>
          )}
        </div>
    </div>
  );
};
