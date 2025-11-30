import React, { useState, useRef, useEffect } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  FileCode, 
  FileJson, 
  FileType, 
  Edit2, 
  Trash2 
} from 'lucide-react';
import { FileNode } from '../../types';

interface FileTreeItemProps {
  node: FileNode;
  depth?: number;
  selectedId: string | null;
  editingId: string | null;
  onNodeClick: (node: FileNode) => void;
  onDelete: (id: string) => void;
  onRenameStart: (id: string) => void;
  onRenameSave: (id: string, newName: string) => void;
  onRenameCancel: () => void;
}

export const FileTreeNode: React.FC<FileTreeItemProps> = ({ 
  node, depth = 0, selectedId, editingId, 
  onNodeClick, onDelete, onRenameStart, onRenameSave, onRenameCancel 
}) => {
  const [editName, setEditName] = useState(node.name);
  const inputRef = useRef<HTMLInputElement>(null);
  const isSelected = selectedId === node.id;

  useEffect(() => {
      if (editingId === node.id && inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
      }
  }, [editingId, node.id]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
          onRenameSave(node.id, editName);
      } else if (e.key === 'Escape') {
          onRenameCancel();
          setEditName(node.name);
      }
  };

  const handleClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      onNodeClick(node);
  };

  const handleDelete = (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault(); 
      onDelete(node.id);
  }

  const handleStartRename = (e: React.MouseEvent) => {
      e.stopPropagation();
      onRenameStart(node.id);
  }

  // VS Code style indentation: 12px per level + base padding
  const paddingLeft = 12 + (depth * 12);

  return (
    <div>
      <div 
          className={`flex items-center gap-1 py-0.5 pr-2 cursor-pointer group relative select-none text-[13px] transition-colors
              ${isSelected 
                  ? 'bg-[#e4e6f1] text-gray-900 dark:bg-[#37373d] dark:text-white' 
                  : 'text-gray-600 dark:text-[#cccccc] hover:bg-gray-100 dark:hover:bg-[#2a2d2e]'
              }`}
          style={{ paddingLeft: `${paddingLeft}px` }}
          onClick={handleClick}
      >
          <span className="flex-shrink-0 w-4 flex items-center justify-center opacity-80">
              {node.type === 'folder' && (
                  node.isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />
              )}
          </span>
          
          <span className="flex-shrink-0 mr-1.5 opacity-80">
             {node.type === 'folder' ? (
                 // No icon for folder in VS Code usually, just chevron, but we can keep it or remove it.
                 // VS Code has folder icons if an icon theme is installed. Let's keep it simple or use a colored one.
                 node.isOpen ? <span className="text-blue-400">📂</span> : <span className="text-blue-400">📁</span>
             ) : (
                  node.name.endsWith('css') ? <span className="text-blue-300">#</span> : 
                  node.name.endsWith('json') ? <span className="text-yellow-400">{}</span> : 
                  node.name.endsWith('ts') || node.name.endsWith('tsx') ? <span className="text-blue-500">TS</span> :
                  <span className="text-gray-400">📄</span>
              )}
          </span>

          {editingId === node.id ? (
              <input 
                  ref={inputRef}
                  type="text" 
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onBlur={() => onRenameSave(node.id, editName)}
                  className="flex-1 bg-white dark:bg-[#3c3c3c] text-gray-900 dark:text-white border border-blue-500 px-1 py-0 outline-none min-w-0 h-5 text-[13px]"
                  onClick={(e) => e.stopPropagation()}
              />
          ) : (
              <span className="truncate flex-1 leading-none py-0.5">{node.name}</span>
          )}

          {/* Hover Actions */}
          <div className={`absolute right-2 top-1/2 -translate-y-1/2 flex gap-1 transition-opacity bg-gray-100 dark:bg-[#2a2d2e] px-1 rounded shadow-sm z-20 ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
              <button 
                type="button"
                onClick={handleStartRename} 
                className="p-0.5 hover:text-blue-500 dark:hover:text-blue-400 z-20 text-gray-500 dark:text-gray-400" 
                title="Rename"
              >
                <Edit2 size={12} />
              </button>
              <button 
                type="button"
                onClick={handleDelete} 
                className="p-0.5 hover:text-red-500 dark:hover:text-red-400 z-20 text-gray-500 dark:text-gray-400" 
                title="Delete"
              >
                <Trash2 size={12} />
              </button>
          </div>
      </div>
      
      {/* Render Children */}
      {node.type === 'folder' && node.isOpen && node.children && (
          <div className="relative">
              {/* Indentation Guide Line */}
              <div 
                className="absolute top-0 bottom-0 w-px bg-gray-200 dark:bg-white/5"
                style={{ left: `${paddingLeft + 8}px` }}
              />
              {node.children.map(child => (
                  <FileTreeNode 
                      key={child.id} 
                      node={child} 
                      depth={depth + 1}
                      selectedId={selectedId}
                      editingId={editingId}
                      onNodeClick={onNodeClick}
                      onDelete={onDelete}
                      onRenameStart={onRenameStart}
                      onRenameSave={onRenameSave}
                      onRenameCancel={onRenameCancel}
                   />
              ))}
          </div>
      )}
    </div>
  );
};
