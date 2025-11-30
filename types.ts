export type FileNode = {
  id: string;
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  isOpen?: boolean;
};

export type User = {
  name: string;
  color: string;
  currentFile?: string;
  isAdmin?: boolean;
};
