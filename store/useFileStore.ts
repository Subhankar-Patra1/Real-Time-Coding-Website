import { create } from 'zustand';
import { FileNode } from '../types';

const API_URL = 'http://localhost:3001';

interface FileStore {
  files: FileNode[];
  fileContents: Record<string, string>; // Keyed by ID (path)
  savedFileContents: Record<string, string>; // Keyed by ID (path), for dirty state
  activeFileId: string | null;
  openFiles: string[]; // IDs (paths) of open files
  isLoading: boolean;
  error: string | null;
  
  setFiles: (files: FileNode[]) => void;
  setActiveFile: (id: string | null) => void;
  
  // Async Actions
  fetchFiles: () => Promise<void>;
  fetchFileContent: (id: string) => Promise<void>;
  saveFile: (id: string) => Promise<void>;
  createItem: (type: 'file' | 'folder', parentId: string | null, name: string) => Promise<string | null>;
  deleteItem: (id: string) => Promise<void>;
  renameItem: (id: string, newName: string) => Promise<void>;

  // Local State Actions
  updateFileContent: (id: string, content: string) => void;
  closeFile: (id: string) => void;
  openFile: (id: string) => void;
  toggleFolder: (id: string) => void;
}

// Helper to find and update a node in the tree
const updateNodeInTree = (nodes: FileNode[], id: string, transform: (node: FileNode) => FileNode): FileNode[] => {
  return nodes.map(node => {
    if (node.id === id) {
      return transform(node);
    }
    if (node.children) {
      return { ...node, children: updateNodeInTree(node.children, id, transform) };
    }
    return node;
  });
};

// Helper to merge new files with old files to preserve UI state (isOpen)
const mergeFileTrees = (oldNodes: FileNode[], newNodes: FileNode[]): FileNode[] => {
  return newNodes.map(newNode => {
    const oldNode = oldNodes.find(n => n.id === newNode.id);
    if (newNode.type === 'folder') {
      return {
        ...newNode,
        isOpen: oldNode ? oldNode.isOpen : newNode.isOpen, // Preserve isOpen
        children: newNode.children ? mergeFileTrees(oldNode?.children || [], newNode.children) : []
      };
    }
    return newNode;
  });
};

export const useFileStore = create<FileStore>((set, get) => ({
  files: [],
  fileContents: {},
  savedFileContents: {},
  activeFileId: null,
  openFiles: [],
  isLoading: false,
  error: null,

  setFiles: (files) => set({ files }),
  setActiveFile: (id) => set({ activeFileId: id }),

  fetchFiles: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch(`${API_URL}/files`);
      if (!res.ok) throw new Error('Failed to fetch files');
      const newFiles = await res.json();
      
      set((state) => ({ 
        files: mergeFileTrees(state.files, newFiles),
        isLoading: false 
      }));
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  // Socket Listener for File Refresh
  initSocketListeners: () => {
    // We need to import socket.io-client here or pass the socket instance
    // For simplicity, let's assume we can access the socket or poll
    // But actually, the best place for this is in the component or a separate hook
    // So we'll leave this empty and handle it in CodingRoom.tsx
  },

  fetchFileContent: async (id) => {
    // If we already have the content, don't fetch again unless forced? 
    // For now, let's trust the local state if it exists, but maybe we should fetch fresh?
    // Let's fetch fresh to be safe, or check if it's in fileContents.
    const state = get();
    if (state.fileContents[id] !== undefined) return;

    try {
      const res = await fetch(`${API_URL}/files/content?path=${encodeURIComponent(id)}`);
      if (!res.ok) throw new Error('Failed to fetch file content');
      const { content } = await res.json();
      
      set((state) => ({
        fileContents: { ...state.fileContents, [id]: content },
        savedFileContents: { ...state.savedFileContents, [id]: content }
      }));
    } catch (err: any) {
      console.error(err);
    }
  },

  saveFile: async (id) => {
    const state = get();
    const content = state.fileContents[id];
    try {
      const res = await fetch(`${API_URL}/files/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: id, content })
      });
      if (!res.ok) throw new Error('Failed to save file');
      
      set((state) => ({
        savedFileContents: { ...state.savedFileContents, [id]: content }
      }));
    } catch (err: any) {
      console.error(err);
    }
  },

  createItem: async (type, parentId, name) => {
    try {
      const res = await fetch(`${API_URL}/files/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, name, parentId })
      });
      if (!res.ok) throw new Error('Failed to create item');
      const { id } = await res.json();
      
      // Refresh file tree
      await get().fetchFiles();
      return id;
    } catch (err: any) {
      console.error(err);
      return null;
    }
  },

  deleteItem: async (id) => {
    try {
      const res = await fetch(`${API_URL}/files/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (!res.ok) throw new Error('Failed to delete item');

      // Close file if open
      const state = get();
      if (state.openFiles.includes(id)) {
          state.closeFile(id);
      }

      // Refresh file tree
      await get().fetchFiles();
    } catch (err: any) {
      console.error(err);
    }
  },

  renameItem: async (id, newName) => {
    try {
      const res = await fetch(`${API_URL}/files/rename`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, newName })
      });
      if (!res.ok) throw new Error('Failed to rename item');

      // Refresh file tree
      await get().fetchFiles();
    } catch (err: any) {
      console.error(err);
    }
  },

  updateFileContent: (id, content) => set((state) => ({
    fileContents: { ...state.fileContents, [id]: content }
  })),

  openFile: async (id) => {
    const state = get();
    if (!state.openFiles.includes(id)) {
      set((state) => ({
        openFiles: [...state.openFiles, id],
        activeFileId: id
      }));
    } else {
      set({ activeFileId: id });
    }
    // Fetch content if not loaded
    await state.fetchFileContent(id);
  },

  closeFile: (id) => set((state) => {
    const newOpenFiles = state.openFiles.filter(fileId => fileId !== id);
    let newActiveId = state.activeFileId;
    
    if (state.activeFileId === id) {
      newActiveId = newOpenFiles.length > 0 ? newOpenFiles[newOpenFiles.length - 1] : null;
    }
    
    // Clean up content to save memory? Maybe not needed for now.
    // const { [id]: _, ...remainingContents } = state.fileContents;

    return {
      openFiles: newOpenFiles,
      activeFileId: newActiveId
    };
  }),

  toggleFolder: (id) => set((state) => ({
    files: updateNodeInTree(state.files, id, (node) => ({ ...node, isOpen: !node.isOpen }))
  })),

}));

