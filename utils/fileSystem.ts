import { FileNode } from '../types';

export const initialFiles: FileNode[] = [
  {
    id: '1',
    name: 'src',
    type: 'folder',
    isOpen: true,
    children: [
      { id: '2', name: 'App.tsx', type: 'file' },
      { id: '3', name: 'index.css', type: 'file' },
      { id: '4', name: 'utils.ts', type: 'file' },
      { 
          id: '10', 
          name: 'components', 
          type: 'folder', 
          isOpen: false,
          children: [
             { id: '11', name: 'Button.tsx', type: 'file' }
          ]
      }
    ]
  },
  { id: '5', name: 'package.json', type: 'file' },
  { id: '6', name: 'README.md', type: 'file' },
];

export const fileContents: Record<string, string> = {
  'App.tsx': `import React from 'react';\n\nfunction App() {\n  return (\n    <div className="App">\n      <h1>Hello CodeFlow</h1>\n    </div>\n  );\n}\n\nexport default App;`,
  'index.css': `body {\n  margin: 0;\n  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',\n    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',\n    sans-serif;\n  -webkit-font-smoothing: antialiased;\n  -moz-osx-font-smoothing: grayscale;\n}\n\ncode {\n  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',\n    monospace;\n}`,
  'utils.ts': `export const formatDate = (date: Date): string => {\n  return new Intl.DateTimeFormat('en-US').format(date);\n};\n\nexport const classNames = (...classes: string[]) => {\n  return classes.filter(Boolean).join(' ');\n};`,
  'package.json': `{\n  "name": "codeflow-app",\n  "version": "0.1.0",\n  "private": true,\n  "dependencies": {\n    "react": "^18.2.0",\n    "react-dom": "^18.2.0",\n    "react-scripts": "5.0.1"\n  }\n}`,
  'README.md': `# CodeFlow App\n\nThis is a collaborative coding environment.\n\n## Features\n\n- Real-time sync\n- File explorer\n- Terminal integration`,
  'Button.tsx': `import React from 'react';\n\ninterface ButtonProps {\n  label: string;\n  onClick: () => void;\n}\n\nexport const Button: React.FC<ButtonProps> = ({ label, onClick }) => {\n  return (\n    <button onClick={onClick} className="btn">\n      {label}\n    </button>\n  );\n};`
};

export const updateNode = (nodes: FileNode[], id: string, transform: (node: FileNode) => FileNode): FileNode[] => {
  return nodes.map(node => {
    if (node.id === id) {
      return transform(node);
    }
    if (node.children) {
      return { ...node, children: updateNode(node.children, id, transform) };
    }
    return node;
  });
};

export const deleteNode = (nodes: FileNode[], id: string): FileNode[] => {
  return nodes.filter(node => node.id !== id).map(node => ({
    ...node,
    children: node.children ? deleteNode(node.children, id) : undefined
  }));
};

export const findNodeParent = (nodes: FileNode[], targetId: string): string | null => {
    for (const node of nodes) {
        if (node.children) {
            if (node.children.some(child => child.id === targetId)) return node.id;
            const found = findNodeParent(node.children, targetId);
            if (found) return found;
        }
    }
    return null;
};

export const addNode = (nodes: FileNode[], parentId: string | null, newNode: FileNode): FileNode[] => {
  if (parentId === null) {
    return [...nodes, newNode];
  }
  return nodes.map(node => {
    if (node.id === parentId) {
      return {
        ...node,
        isOpen: true,
        children: [...(node.children || []), newNode]
      };
    }
    if (node.children) {
      return { ...node, children: addNode(node.children, parentId, newNode) };
    }
    return node;
  });
};

export const getNodePath = (nodes: FileNode[], targetId: string): string[] | null => {
  for (const node of nodes) {
    if (node.id === targetId) {
      return [node.name];
    }
    if (node.children) {
      const childPath = getNodePath(node.children, targetId);
      if (childPath) {
        return [node.name, ...childPath];
      }
    }
  }
  return null;
};
