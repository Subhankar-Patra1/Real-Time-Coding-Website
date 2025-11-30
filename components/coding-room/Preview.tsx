import React, { useEffect, useRef } from 'react';
import { RefreshCw, ExternalLink, X } from 'lucide-react';

interface PreviewProps {
  activeFile: string | null;
  onClose: () => void;
  refreshTrigger?: number;
}

export const Preview: React.FC<PreviewProps> = ({ activeFile, onClose, refreshTrigger }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [key, setKey] = React.useState(0); // Used to force refresh

  const refresh = () => {
    setKey(prev => prev + 1);
  };

  useEffect(() => {
    if (refreshTrigger !== undefined) {
      refresh();
    }
  }, [refreshTrigger]);

  // Determine the URL
  // If activeFile is provided, try to use it. If it's not an HTML file, default to index.html or show error.
  // For this simple IDE, let's assume we want to preview the active file if it's HTML, 
  // otherwise default to the root index.html if available, or just show the active file (browser will render text if not html).
  
  const getPreviewUrl = () => {
    const baseUrl = 'http://localhost:3001/preview';
    if (!activeFile) return baseUrl;
    
    // If activeFile ends with .html, use it.
    if (activeFile.endsWith('.html')) {
        return `${baseUrl}/${activeFile}`;
    }
    
    // Otherwise, default to root (index.html)
    return baseUrl;
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#151923] border-l border-gray-200 dark:border-white/5">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-[#0B0E14]">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Web Preview</span>
        <div className="flex items-center gap-2">
           <button onClick={refresh} className="p-1 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-gray-500" title="Refresh">
             <RefreshCw size={14} />
           </button>
           <a href={getPreviewUrl()} target="_blank" rel="noreferrer" className="p-1 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-gray-500" title="Open in New Tab">
             <ExternalLink size={14} />
           </a>
           <button onClick={onClose} className="p-1 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-gray-500" title="Close Preview">
             <X size={14} />
           </button>
        </div>
      </div>
      <div className="flex-1 relative bg-white">
         <iframe 
           key={key}
           ref={iframeRef}
           src={getPreviewUrl()}
           className="absolute inset-0 w-full h-full border-none"
           title="Preview"
           sandbox="allow-scripts allow-same-origin allow-forms"
         />
      </div>
    </div>
  );
};
