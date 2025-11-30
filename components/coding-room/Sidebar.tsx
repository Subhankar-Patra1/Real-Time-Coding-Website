import React, { useRef, useState, useEffect } from 'react';
import { 
  Search, 
  ChevronRight, 
  ChevronDown, 
  FilePlus, 
  FolderPlus, 
  LogOut, 
  PanelLeftClose, 
  PanelLeftOpen,
  MoreHorizontal,
  RefreshCw,
  MinusSquare,
  Crown
} from 'lucide-react';
import { FileNode, User } from '../../types';
import { FileTreeNode } from './FileTreeNode';

interface SidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
  sidebarWidth: number;
  files: FileNode[];
  filteredFiles: FileNode[];
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  editingId: string | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  projectName: string;
  setProjectName: (name: string) => void;
  isProjectOpen: boolean;
  setIsProjectOpen: (isOpen: boolean) => void;
  isEditingProject: boolean;
  setIsEditingProject: (isEditing: boolean) => void;
  userName: string;
  users: User[];
  onLeave: () => void;
  handleCreate: (type: 'file' | 'folder') => void;
  handleNodeClick: (node: FileNode) => void;
  handleDeleteItem: (id: string) => void;
  handleRenameStart: (id: string) => void;
  handleRenameSave: (id: string, newName: string) => void;
  handleRenameCancel: () => void;
  isAutoSaveOn: boolean;
  toggleAutoSave: () => void;
  isDragging: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isSidebarOpen,
  setIsSidebarOpen,
  sidebarWidth,
  filteredFiles,
  selectedId,
  setSelectedId,
  editingId,
  searchQuery,
  setSearchQuery,
  projectName,
  setProjectName,
  isProjectOpen,
  setIsProjectOpen,
  isEditingProject,
  setIsEditingProject,
  userName,
  users,
  onLeave,
  handleCreate,
  handleNodeClick,
  handleDeleteItem,
  handleRenameStart,
  handleRenameSave,
  handleRenameCancel,
  isAutoSaveOn,
  toggleAutoSave,
  isDragging
}) => {
  const projectInputRef = useRef<HTMLInputElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isEditingProject && projectInputRef.current) {
      projectInputRef.current.focus();
      projectInputRef.current.select();
    }
  }, [isEditingProject]);

  return (
    <aside 
      style={{ width: isSidebarOpen ? sidebarWidth : 64 }}
      className={`bg-white dark:bg-[#151923] border-r border-gray-200 dark:border-white/5 flex flex-col hidden md:flex transition-[width] ${isDragging ? 'duration-0' : 'duration-300 ease-in-out'} overflow-hidden relative shrink-0 select-none`}
    >
      {/* Section: Files */}
      <div className="flex-1 flex flex-col border-b border-gray-200 dark:border-white/5 overflow-hidden relative">
         <div className={`w-full flex flex-col h-full transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
             
             {/* VS Code Style Header */}
             <div className="flex items-center justify-between px-4 py-2.5 text-[11px] font-bold text-gray-500 dark:text-gray-400 tracking-wider relative">
                <span>EXPLORER</span>
                <div className="relative" ref={menuRef}>
                    <MoreHorizontal 
                        size={14} 
                        className="cursor-pointer hover:text-gray-700 dark:hover:text-gray-200" 
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    />
                    {isMenuOpen && (
                        <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-[#1E2433] border border-gray-200 dark:border-white/10 rounded-md shadow-lg z-50 py-1">
                            <button 
                                className="w-full text-left px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 flex items-center justify-between"
                                onClick={() => {
                                    toggleAutoSave();
                                    setIsMenuOpen(false);
                                }}
                            >
                                <span>Auto Save</span>
                                {isAutoSaveOn && <span className="text-blue-500">✓</span>}
                            </button>
                        </div>
                    )}
                </div>
             </div>

             {/* Search Input (Optional, kept for functionality but styled minimally) */}
             {isSidebarOpen && (
                 <div className="px-4 pb-2">
                    <div className="relative group">
                        <Search className="absolute left-2 top-1.5 text-gray-400 pointer-events-none group-focus-within:text-blue-500 transition-colors" size={12} />
                        <input 
                            type="text" 
                            placeholder="Search..." 
                            className="w-full bg-gray-100 dark:bg-[#0B0E14] border border-transparent focus:border-blue-500 rounded py-1 pl-7 pr-2 text-xs text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all placeholder-gray-500"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onClick={(e) => e.stopPropagation()} 
                        />
                    </div>
                 </div>
             )}

             {/* Workspace Root Header */}
             <div 
                className="group flex items-center justify-between px-1 py-1 cursor-pointer hover:bg-gray-100 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300 font-bold text-xs"
                onClick={() => setIsProjectOpen(!isProjectOpen)}
             >
                <div className="flex items-center gap-0.5 flex-1 min-w-0">
                    <span className="p-0.5 text-gray-500 dark:text-gray-400">
                        {isProjectOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </span>
                    <div className="flex-1 truncate uppercase tracking-wide text-[11px]" onClick={(e) => { e.stopPropagation(); setIsEditingProject(true); }}>
                        {isEditingProject ? (
                            <input 
                                ref={projectInputRef}
                                type="text"
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                                onBlur={() => setIsEditingProject(false)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') setIsEditingProject(false);
                                    if (e.key === 'Escape') setIsEditingProject(false);
                                }}
                                className="w-full bg-white dark:bg-black border border-blue-500 rounded px-1 py-0.5 outline-none text-xs font-normal normal-case"
                                onClick={(e) => e.stopPropagation()}
                            />
                        ) : (
                            projectName
                        )}
                    </div>
                </div>
                
                {/* Workspace Actions (Visible on Hover) */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity px-2">
                   <button 
                      onClick={(e) => { e.stopPropagation(); handleCreate('file'); }} 
                      className="p-0.5 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-gray-500 dark:text-gray-400" 
                      title="New File"
                    >
                      <FilePlus size={14} />
                    </button>
                   <button 
                      onClick={(e) => { e.stopPropagation(); handleCreate('folder'); }} 
                      className="p-0.5 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-gray-500 dark:text-gray-400" 
                      title="New Folder"
                    >
                      <FolderPlus size={14} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); /* Refresh logic */ }} 
                      className="p-0.5 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-gray-500 dark:text-gray-400" 
                      title="Refresh"
                    >
                      <RefreshCw size={13} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setIsProjectOpen(false); }} 
                      className="p-0.5 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-gray-500 dark:text-gray-400" 
                      title="Collapse All"
                    >
                      <MinusSquare size={13} />
                    </button>
                </div>
             </div>
             
             <div 
                className="flex-1 overflow-y-auto"
                onClick={(e) => {
                   if (e.target === e.currentTarget) {
                      setSelectedId(null);
                   }
                }}
             >
                {/* Render Files Indented under Project Name */}
                {isProjectOpen && (
                    <div className="flex flex-col">
                    {filteredFiles.map(node => (
                        <FileTreeNode 
                            key={node.id} 
                            node={node} 
                            selectedId={selectedId}
                            editingId={editingId}
                            onNodeClick={handleNodeClick}
                            onDelete={handleDeleteItem}
                            onRenameStart={handleRenameStart}
                            onRenameSave={handleRenameSave}
                            onRenameCancel={handleRenameCancel}
                        />
                    ))}
                    </div>
                )}
             </div>
             
             {/* Section: Active Users (Inside collapsible area) */}
             <div className="p-4 h-1/3 border-t border-gray-200 dark:border-white/5 overflow-y-auto shrink-0">
                 <div className="flex items-center justify-between text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                   <span>Online</span>
                   <span className="bg-green-500 text-white text-[10px] px-1.5 rounded-full">{users.length}</span>
                 </div>
                 <div className="space-y-3">
                    {users.map((user, index) => (
                        <div key={index} className="flex items-center gap-3">
                           <div className="relative">
                             <div 
                                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                                style={{ backgroundColor: user.color }}
                             >
                                {user.name.charAt(0).toUpperCase()}
                             </div>
                             <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-[#151923] rounded-full"></div>
                           </div>
                           <div className="flex-1">
                              <div className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                <span>{user.name}</span>
                                {user.isAdmin && (
                                  <span className="text-yellow-500" title="Admin">
                                    <Crown size={12} fill="currentColor" />
                                  </span>
                                )}
                                {user.name === userName && <span className="text-[10px] bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded ml-auto">You</span>}
                              </div>
                              <div className="text-xs text-gray-500">{user.currentFile ? `Editing ${user.currentFile}` : 'Idle'}</div>
                           </div>
                        </div>
                    ))}
                    {users.length === 0 && (
                        <div className="text-xs text-gray-500 text-center py-4">No other users online</div>
                    )}
                 </div>
              </div>
         </div>
      </div>
      
      {/* Sidebar Footer */}
      <div className={`p-4 transition-all duration-300 flex items-center gap-2 border-t border-gray-200 dark:border-white/5 shrink-0 ${isSidebarOpen ? 'justify-between' : 'justify-center p-2'}`}>
         <button 
            className={`flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition-colors overflow-hidden ${isSidebarOpen ? 'flex-1' : ''}`} 
            onClick={onLeave}
            title="Leave Room"
         >
            <LogOut size={16} className="flex-shrink-0" /> 
            <span className={`whitespace-nowrap transition-all duration-300 ${isSidebarOpen ? 'opacity-100 max-w-full' : 'opacity-0 max-w-0 hidden'}`}>
                Leave Room
            </span>
         </button>
         
         <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white p-1 rounded hover:bg-gray-100 dark:hover:bg-white/10 transition-colors flex-shrink-0"
            title={isSidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
         >
            {isSidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
         </button>
      </div>
    </aside>
  );
};
