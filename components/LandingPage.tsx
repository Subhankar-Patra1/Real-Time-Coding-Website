import React, { useState, useEffect, useRef } from 'react';
import { 
  Code2, 
  Users, 
  Zap, 
  Terminal as TerminalIcon, 
  Share2, 
  Star, 
  CheckCircle2, 
  ArrowRight,
  Menu,
  X,
  Play,
  Sun,
  Moon,
  ArrowUp,
  Github,
  Twitter,
  User,
  Plus
} from 'lucide-react';

// --- Shared Components ---

// Scroll To Top Component
const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);

    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll to top"
      className={`fixed bottom-8 right-8 z-50 p-3 rounded-full bg-blue-600 text-white shadow-lg transition-all duration-300 transform hover:bg-blue-500 hover:scale-110 hover:shadow-blue-600/50 focus:outline-none focus:ring-2 focus:ring-blue-400 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
      }`}
    >
      <ArrowUp size={24} />
    </button>
  );
};

// Reusable ScrollReveal Component for Animations
const ScrollReveal: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({ children, delay = 0, className = "" }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-1000 ease-out transform ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
      } ${className}`}
    >
      {children}
    </div>
  );
};

// Animated Wave Background Component
const WaveBackground = () => {
  return (
    <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none select-none">
       <style>
        {`
          @keyframes wave-drift-1 {
             0% { transform: translateX(0) translateY(0); }
             50% { transform: translateX(-2%) translateY(2%); }
             100% { transform: translateX(0) translateY(0); }
          }
          @keyframes wave-drift-2 {
             0% { transform: translateX(0) translateY(0); }
             50% { transform: translateX(2%) translateY(-1%); }
             100% { transform: translateX(0) translateY(0); }
          }
        `}
       </style>
       
       {/* Wave 1 - Top Left */}
       <div className="absolute top-[10%] -left-[10%] w-[140%] opacity-[0.02] dark:opacity-[0.03] text-blue-500 rotate-6" style={{ animation: 'wave-drift-1 25s ease-in-out infinite' }}>
          <svg viewBox="0 0 1440 320" className="w-full" preserveAspectRatio="none" fill="currentColor">
            <path d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,112C672,96,768,96,864,112C960,128,1056,160,1152,160C1248,160,1344,128,1392,112L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
       </div>

       {/* Wave 2 - Bottom Right */}
       <div className="absolute bottom-[0%] -right-[10%] w-[140%] opacity-[0.02] dark:opacity-[0.03] text-indigo-500 -rotate-3" style={{ animation: 'wave-drift-2 30s ease-in-out infinite reverse' }}>
          <svg viewBox="0 0 1440 320" className="w-full" preserveAspectRatio="none" fill="currentColor">
            <path d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
          </svg>
       </div>
    </div>
  );
};

// Name Entry Modal
export const NameModal = ({ isOpen, onClose, onSubmit }: { isOpen: boolean; onClose: () => void; onSubmit: (name: string, roomId: string) => void }) => {
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('');
  
  // Focus input on open
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCreate = (e: React.MouseEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name, '');
      setName('');
      setRoomId('');
    }
  };

  const handleJoin = (e: React.MouseEvent) => {
    e.preventDefault();
    if (name.trim() && roomId.trim()) {
      onSubmit(name, roomId);
      setName('');
      setRoomId('');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-[#151923] w-full max-w-md rounded-2xl shadow-2xl border border-gray-200 dark:border-white/10 overflow-hidden transform animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 relative">
            <button 
              onClick={onClose} 
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-white/5"
            >
                <X size={20} />
            </button>

            <div className="flex flex-col items-center mb-6 text-center">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-500/20 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
                  <User size={32} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome to CodeFlow</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">Enter your name to join the session and start collaborating.</p>
            </div>
            
            <div className="space-y-6">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Display Name</label>
                    <input 
                        ref={inputRef}
                        type="text" 
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Alex Chen"
                        className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#0B0E14] border border-gray-300 dark:border-white/10 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900 dark:text-white transition-all placeholder-gray-400"
                    />
                </div>

                <button 
                    onClick={handleCreate}
                    disabled={!name.trim()}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-300 disabled:dark:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-all shadow-lg hover:shadow-blue-500/25 flex items-center justify-center gap-2"
                >
                    <Plus size={18} /> Create New Room
                </button>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200 dark:border-white/10"></div>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white dark:bg-[#151923] px-2 text-gray-500">Or join existing</span>
                    </div>
                </div>

                <div>
                    <label htmlFor="roomId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Room ID</label>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            id="roomId"
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                            placeholder="Enter Room ID"
                            className="flex-1 px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#0B0E14] border border-gray-300 dark:border-white/10 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-900 dark:text-white transition-all placeholder-gray-400"
                        />
                        <button 
                            onClick={handleJoin}
                            disabled={!name.trim() || !roomId.trim()}
                            className="bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-900 dark:text-white font-bold px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            Join <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
        <div className="px-6 py-4 bg-gray-50 dark:bg-[#0B0E14]/50 border-t border-gray-200 dark:border-white/5 text-center">
           <p className="text-xs text-gray-500">By continuing, you agree to our Terms of Service.</p>
        </div>
      </div>
    </div>
  );
};

// --- Landing Page Components ---

interface NavbarProps {
  isDark: boolean;
  toggleTheme: () => void;
  onOpenModal: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ isDark, toggleTheme, onOpenModal }) => {
  const [isOpen, setIsOpen] = useState(false);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#0B0E14]/80 backdrop-blur-md border-b border-gray-200 dark:border-white/5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Code2 size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">CodeFlow</span>
          </div>
          
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-8">
              <a href="#features" onClick={(e) => scrollToSection(e, 'features')} className="text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-white transition-colors px-3 py-2 rounded-md text-sm font-medium">Features</a>
              <a href="#how-it-works" onClick={(e) => scrollToSection(e, 'how-it-works')} className="text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-white transition-colors px-3 py-2 rounded-md text-sm font-medium">How it Works</a>
              <a href="#testimonials" onClick={(e) => scrollToSection(e, 'testimonials')} className="text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-white transition-colors px-3 py-2 rounded-md text-sm font-medium">Testimonials</a>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5 transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={onOpenModal}
              className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-full text-sm font-medium transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(37,99,235,0.5)]"
            >
              Create Room
            </button>
          </div>

          <div className="-mr-2 flex md:hidden items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full text-gray-500 dark:text-gray-400"
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white inline-flex items-center justify-center p-2 rounded-md">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white dark:bg-[#0B0E14] border-b border-gray-200 dark:border-white/10">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <a href="#features" onClick={(e) => scrollToSection(e, 'features')} className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-white block px-3 py-2 rounded-md text-base font-medium">Features</a>
            <a href="#how-it-works" onClick={(e) => scrollToSection(e, 'how-it-works')} className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-white block px-3 py-2 rounded-md text-base font-medium">How it Works</a>
            <a href="#testimonials" onClick={(e) => scrollToSection(e, 'testimonials')} className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-white block px-3 py-2 rounded-md text-base font-medium">Testimonials</a>
            <button 
              onClick={() => { setIsOpen(false); onOpenModal(); }}
              className="w-full mt-4 bg-blue-600 text-white px-5 py-3 rounded-lg text-base font-medium"
            >
              Create Room
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

const MockIDE = () => {
  const [typedText, setTypedText] = useState("Code Together");
  const [activeLine, setActiveLine] = useState(5);

  // Typing animation for Line 9
  useEffect(() => {
    const fullText = "Code Together, Live!";
    const baseText = "Code Together";
    let currentIndex = baseText.length;
    let isDeleting = false;
    let timeout: ReturnType<typeof setTimeout>;

    const animateTyping = () => {
      if (!isDeleting && currentIndex < fullText.length) {
        currentIndex++;
        setTypedText(fullText.slice(0, currentIndex));
        timeout = setTimeout(animateTyping, 100 + Math.random() * 100);
      } else if (isDeleting && currentIndex > baseText.length) {
        currentIndex--;
        setTypedText(fullText.slice(0, currentIndex));
        timeout = setTimeout(animateTyping, 50);
      } else {
        isDeleting = !isDeleting;
        timeout = setTimeout(animateTyping, isDeleting ? 2500 : 1000);
      }
    };

    timeout = setTimeout(animateTyping, 1000);
    return () => clearTimeout(timeout);
  }, []);

  // Simulate "You" cursor movement
  useEffect(() => {
    const moveCursor = () => {
      // Toggle cursor between line 5 and 6
      setActiveLine(prev => prev === 5 ? 6 : 5);
    };
    const interval = setInterval(moveCursor, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative rounded-xl overflow-hidden bg-[#151923] border border-gray-200 dark:border-white/10 shadow-2xl shadow-blue-500/10 transform transition-transform hover:scale-[1.01] duration-500 text-left font-mono">
      {/* Window Controls */}
      <div className="flex items-center gap-2 px-4 py-3 bg-[#1E2433] border-b border-white/5">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
        </div>
        <div className="ml-4 text-xs text-gray-400">App.tsx — CodeFlow</div>
      </div>
      
      {/* Editor Content */}
      <div className="flex relative min-h-[300px]">
        {/* Sidebar */}
        <div className="w-12 border-r border-white/5 flex flex-col items-center py-4 gap-4 text-gray-500 bg-[#1E2433]/50 hidden sm:flex">
          <Code2 size={20} className="text-blue-400" />
          <TerminalIcon size={20} />
          <Share2 size={20} />
        </div>
        
        {/* Code Area */}
        <div className="flex-1 p-6 text-sm overflow-hidden bg-[#0B0E14] relative">
           
           <div className="space-y-1 leading-relaxed">
             <div className="flex gap-4">
               <span className="text-gray-600 select-none w-6 text-right">01</span>
               <span><span className="text-purple-400">import</span> <span className="text-blue-300">React</span> <span className="text-purple-400">from</span> <span className="text-green-300">'react'</span>;</span>
             </div>
             <div className="flex gap-4">
               <span className="text-gray-600 select-none w-6 text-right">02</span>
               <span><span className="text-purple-400">import</span> <span className="text-yellow-300">{`{ useState }`}</span> <span className="text-purple-400">from</span> <span className="text-green-300">'react'</span>;</span>
             </div>
             <div className="flex gap-4">
               <span className="text-gray-600 select-none w-6 text-right">03</span>
             </div>
             <div className="flex gap-4">
               <span className="text-gray-600 select-none w-6 text-right">04</span>
               <span><span className="text-purple-400">const</span> <span className="text-yellow-300">App</span> <span className="text-white">=</span> <span className="text-yellow-300">()</span> <span className="text-purple-400">{`=>`}</span> <span className="text-yellow-300">{`{`}</span></span>
             </div>
             
             {/* Interactive Line 5 */}
             <div className="flex gap-4 relative group">
               <span className="text-gray-600 select-none w-6 text-right">05</span>
               <span>
                  <span className="ml-4 text-purple-400">const</span> <span className="text-blue-300">[</span><span className="text-white">sync</span><span className="text-gray-400">,</span> <span className="text-white">setSync</span><span className="text-blue-300">]</span> <span className="text-white">=</span> <span className="text-yellow-300">useState</span><span className="text-purple-400">(</span><span className="text-orange-400">true</span><span className="text-purple-400">)</span>;
               </span>
               
               {/* Blue Cursor (You) - Shows when activeLine is 5 */}
               <div 
                 className={`absolute transition-all duration-300 ease-in-out pointer-events-none
                 ${activeLine === 5 ? 'opacity-100 left-[380px] top-0' : 'opacity-0 left-[380px] translate-y-4'}`}
               >
                  <div className="h-5 w-0.5 bg-blue-500 absolute animate-pulse"></div>
                  <div className="absolute -top-5 left-0 bg-blue-500 text-white text-[10px] px-1.5 py-0.5 rounded-sm whitespace-nowrap shadow-sm font-sans z-10">You</div>
               </div>
             </div>

             {/* Interactive Line 6 */}
             <div className="flex gap-4 relative group">
               <span className="text-gray-600 select-none w-6 text-right">06</span>
               <span>
                   <span className="ml-4 text-gray-400">// Real-time collaboration enabled</span>
               </span>
               
               {/* Blue Cursor (You) - Shows when activeLine is 6 */}
               <div 
                 className={`absolute transition-all duration-300 ease-in-out pointer-events-none
                 ${activeLine === 6 ? 'opacity-100 left-[300px] top-0' : 'opacity-0 left-[300px] -translate-y-4'}`}
               >
                  <div className="h-5 w-0.5 bg-blue-500 absolute animate-pulse"></div>
                  <div className="absolute -top-5 left-0 bg-blue-500 text-white text-[10px] px-1.5 py-0.5 rounded-sm whitespace-nowrap shadow-sm font-sans z-10">You</div>
               </div>
             </div>

             <div className="flex gap-4">
               <span className="text-gray-600 select-none w-6 text-right">07</span>
               <span><span className="ml-4 text-purple-400">return</span> <span className="text-blue-300">(</span></span>
             </div>
             <div className="flex gap-4">
               <span className="text-gray-600 select-none w-6 text-right">08</span>
               <span><span className="ml-8 text-blue-300">{`<div>`}</span></span>
             </div>
             
             {/* Typing Line 9 */}
             <div className="flex gap-4">
               <span className="text-gray-600 select-none w-6 text-right">09</span>
               <span className="ml-12 flex items-center">
                  <span className="text-white">{typedText}</span>
                  {/* Pink Cursor (Sarah) */}
                  <div className="relative ml-0.5 h-5 border-l-2 border-pink-500">
                     <div className="absolute -top-5 left-0 bg-pink-500 text-white text-[10px] px-1.5 py-0.5 rounded-sm whitespace-nowrap shadow-sm font-sans z-10 transition-opacity">Sarah</div>
                  </div>
               </span>
             </div>

             <div className="flex gap-4">
               <span className="text-gray-600 select-none w-6 text-right">10</span>
               <span><span className="ml-8 text-blue-300">{`</div>`}</span></span>
             </div>
             <div className="flex gap-4">
               <span className="text-gray-600 select-none w-6 text-right">11</span>
               <span><span className="ml-4 text-blue-300">)</span>;</span>
             </div>
             <div className="flex gap-4">
               <span className="text-gray-600 select-none w-6 text-right">12</span>
               <span><span className="text-yellow-300">{`}`}</span>;</span>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}

const Hero: React.FC<{ onOpenModal: () => void }> = ({ onOpenModal }) => {
  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      <WaveBackground />
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-500/10 dark:bg-blue-600/20 rounded-full blur-[120px] -z-10 opacity-50 transition-colors duration-500"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          <div className="space-y-8">
            <h1 className="text-5xl lg:text-7xl font-bold leading-tight tracking-tight text-gray-900 dark:text-white">
              Code Together <br />
              in <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-500 dark:from-blue-400 dark:to-blue-600">Perfect Sync</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-xl leading-relaxed">
              Real-time code collaboration platform for your collaborators and teams. 
              Edit, run, and debug in a shared environment with zero latency.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={onOpenModal}
                className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-full text-base font-semibold transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2"
              >
                Start Coding Now <ArrowRight size={18} />
              </button>
              <button className="bg-transparent border border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-500 text-gray-900 dark:text-white px-8 py-4 rounded-full text-base font-semibold transition-all flex items-center justify-center gap-2">
                <Play size={18} fill="currentColor" /> Watch Demo
              </button>
            </div>

            <div className="flex items-center gap-4 pt-4">
              <div className="flex -space-x-3">
                 {[1,2,3,4].map((i) => (
                    <img key={i} src={`https://picsum.photos/seed/${i+50}/100`} alt="User" className="w-10 h-10 rounded-full border-2 border-white dark:border-[#0B0E14]" />
                 ))}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <span className="text-gray-900 dark:text-white font-semibold">10,000+</span> developers coding now
              </div>
            </div>
          </div>

          <div className="relative">
             <MockIDE />
             
             {/* Floating Badge 1 */}
             <div className="absolute -left-8 top-1/2 bg-white dark:bg-[#1E2433] p-3 rounded-lg border border-gray-200 dark:border-white/10 shadow-xl flex items-center gap-3 animate-bounce [animation-duration:3s]">
                <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-500">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Status</div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">0ms Latency</div>
                </div>
             </div>

             {/* Floating Badge 2 */}
             <div className="absolute -right-4 bottom-10 bg-white dark:bg-[#1E2433] p-3 rounded-lg border border-gray-200 dark:border-white/10 shadow-xl flex items-center gap-3 animate-bounce [animation-duration:4s]">
                <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-500">
                  <Users size={20} />
                </div>
                <div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Team</div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">Live Collab</div>
                </div>
             </div>
          </div>

        </div>
      </div>
    </section>
  );
};

const Stats = () => {
  return (
    <section className="py-10 border-y border-gray-200 dark:border-white/5 bg-gray-50/50 dark:bg-[#0B0E14]/50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <ScrollReveal delay={0}>
            <div className="p-6 rounded-2xl bg-white dark:bg-[#151923] border border-gray-200 dark:border-white/5 hover:border-blue-500/30 transition-colors shadow-sm dark:shadow-none h-full">
              <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">10k+</div>
              <div className="text-gray-600 dark:text-gray-400">Active Users</div>
            </div>
          </ScrollReveal>
          <ScrollReveal delay={150}>
            <div className="p-6 rounded-2xl bg-white dark:bg-[#151923] border border-gray-200 dark:border-white/5 hover:border-blue-500/30 transition-colors shadow-sm dark:shadow-none h-full">
              <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">5k+</div>
              <div className="text-gray-600 dark:text-gray-400">Rooms Created</div>
            </div>
          </ScrollReveal>
          <ScrollReveal delay={300}>
            <div className="p-6 rounded-2xl bg-white dark:bg-[#151923] border border-gray-200 dark:border-white/5 hover:border-blue-500/30 transition-colors shadow-sm dark:shadow-none h-full">
              <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">99%</div>
              <div className="text-gray-600 dark:text-gray-400">Satisfaction Rate</div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

interface FeatureCardProps {
  iconType: 'sync' | 'editor' | 'team';
  title: string;
  description: string;
  tags: string[];
}

const FeatureCard: React.FC<FeatureCardProps> = ({ iconType, title, description, tags }) => {
  const getIcon = () => {
    switch(iconType) {
      case 'sync':
        return <Zap size={24} className="transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12 group-hover:text-yellow-400" />;
      case 'editor':
        return <Code2 size={24} className="transition-transform duration-500 group-hover:-translate-y-1 group-hover:text-blue-400" />;
      case 'team':
        return <Users size={24} className="transition-transform duration-500 group-hover:translate-x-1 group-hover:text-green-400" />;
      default:
        return <Zap size={24} />;
    }
  };

  return (
    <div className="group p-8 rounded-2xl bg-white dark:bg-[#151923] border border-gray-200 dark:border-white/5 hover:border-blue-500/30 transition-all hover:bg-gray-50 dark:hover:bg-[#1A202E] shadow-sm dark:shadow-none h-full">
      <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500 mb-6 transition-colors group-hover:bg-blue-500/20">
        {getIcon()}
      </div>
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">{description}</p>
      <div className="flex gap-2 flex-wrap">
        {tags.map((tag, i) => (
          <span key={i} className="text-xs font-medium text-gray-600 dark:text-gray-500 bg-gray-100 dark:bg-white/5 px-2 py-1 rounded border border-gray-200 dark:border-white/5">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
};

const Features = () => {
  return (
    <section id="features" className="scroll-mt-24 py-24 relative bg-gray-50/30 dark:bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-gray-900 dark:text-white">Powerful Features</h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Everything you need to code together effectively. From syntax highlighting to integrated voice chat.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-8">
          <ScrollReveal delay={0}>
            <FeatureCard 
              iconType="sync"
              title="Real-Time Sync"
              description="Operational Transformation ensures that every keystroke is synced instantly across all connected devices with zero conflicts."
              tags={['C++', 'CSS', 'HTML', 'JS']}
            />
          </ScrollReveal>
          <ScrollReveal delay={200}>
            <FeatureCard 
              iconType="editor"
              title="Smart Editor"
              description="Intelligent code completion, syntax highlighting, and error detection for over 40+ languages right in your browser."
              tags={['IntelliSense', 'Linting', 'Prettier']}
            />
          </ScrollReveal>
          <ScrollReveal delay={400}>
            <FeatureCard 
              iconType="team"
              title="Team Collaboration"
              description="Built-in voice and video calls, inline commenting, and cursor tracking make remote pair programming feel natural."
              tags={['Voice', 'Video', 'Chat']}
            />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="scroll-mt-24 py-24 bg-gray-50 dark:bg-[#0B0E14] transition-colors relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-20">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-gray-900 dark:text-white">How CodeFlow Works</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-12 relative">
          {/* Arrow 1 */}
          <div className="hidden md:block absolute top-[35%] left-[30%] w-[10%] h-px bg-blue-300 dark:bg-blue-700 z-0">
             <div className="absolute right-0 -top-[3px] w-2 h-2 border-t-2 border-r-2 border-blue-300 dark:border-blue-700 rotate-45"></div>
          </div>
           {/* Arrow 2 */}
          <div className="hidden md:block absolute top-[35%] right-[30%] w-[10%] h-px bg-blue-300 dark:bg-blue-700 z-0">
             <div className="absolute right-0 -top-[3px] w-2 h-2 border-t-2 border-r-2 border-blue-300 dark:border-blue-700 rotate-45"></div>
          </div>

          {/* Step 1 */}
          <div className="relative z-10 group">
            {/* Mockup */}
            <div className="bg-[#1E2433] rounded-lg border border-gray-200 dark:border-white/10 shadow-xl overflow-hidden mb-8 aspect-[4/3] transform transition-transform duration-500 hover:-translate-y-2 hover:shadow-2xl">
                <div className="h-6 bg-[#252b3b] border-b border-white/5 flex items-center px-3 gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
                    <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
                    <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
                </div>
                <div className="p-6 flex flex-col justify-center h-full">
                    <div className="text-center mb-4 text-white font-medium">Create a Room</div>
                    <div className="space-y-3">
                        <div className="flex flex-col gap-1">
                           <div className="h-1.5 w-8 bg-gray-500 rounded"></div>
                           <div className="h-8 bg-[#0B0E14] rounded border border-white/10 w-full"></div>
                        </div>
                        <div className="flex flex-col gap-1">
                           <div className="h-1.5 w-12 bg-gray-500 rounded"></div>
                           <div className="h-8 bg-[#0B0E14] rounded border border-white/10 w-full"></div>
                        </div>
                        <div className="h-8 bg-blue-600 rounded w-full mt-2 opacity-90"></div>
                    </div>
                </div>
            </div>
            
            <div className="flex gap-4">
                <div className="text-6xl font-bold text-blue-500 leading-none">1</div>
                <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Create a Room</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                        Create a room instantly to start a new project or open an existing repository.
                    </p>
                </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="relative z-10 group">
             {/* Mockup */}
            <div className="bg-[#1E2433] rounded-lg border border-gray-200 dark:border-white/10 shadow-xl overflow-hidden mb-8 aspect-[4/3] transform transition-transform duration-500 hover:-translate-y-2 hover:shadow-2xl">
                <div className="h-6 bg-[#252b3b] border-b border-white/5 flex items-center px-3 gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
                    <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
                    <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
                </div>
                <div className="p-5 h-full flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                         <span className="text-sm text-gray-300 font-medium">Invite Team</span>
                         <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-1 rounded">Copy Link</span>
                    </div>
                    <div className="space-y-3 flex-1">
                         {[1, 2, 3].map((i) => (
                           <div key={i} className="flex items-center gap-3 p-2 rounded bg-white/5 border border-white/5">
                               <div className={`w-6 h-6 rounded-full ${i === 1 ? 'bg-purple-500' : i === 2 ? 'bg-green-500' : 'bg-orange-500'} opacity-80`}></div>
                               <div className="h-2 w-16 bg-gray-600 rounded"></div>
                               <div className="ml-auto w-2 h-2 rounded-full bg-green-500"></div>
                           </div>
                         ))}
                    </div>
                    <div className="mt-auto h-8 bg-blue-600 rounded w-full flex items-center justify-center text-xs text-white">Invite Users</div>
                </div>
            </div>

            <div className="flex gap-4">
                <div className="text-6xl font-bold text-blue-500 leading-none">2</div>
                <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Invite Your Team</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                        Share a secure link to invite developers to your session instantly.
                    </p>
                </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="relative z-10 group">
            {/* Mockup */}
            <div className="bg-[#1E2433] rounded-lg border border-gray-200 dark:border-white/10 shadow-xl overflow-hidden mb-8 aspect-[4/3] transform transition-transform duration-500 hover:-translate-y-2 hover:shadow-2xl">
                <div className="h-6 bg-[#252b3b] border-b border-white/5 flex items-center px-3 gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
                    <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
                    <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
                </div>
                <div className="flex h-full">
                    <div className="w-10 border-r border-white/5 bg-[#151923] flex flex-col items-center py-3 gap-3">
                       <div className="w-4 h-4 rounded bg-blue-500/20"></div>
                       <div className="w-4 h-4 rounded bg-gray-700/50"></div>
                       <div className="w-4 h-4 rounded bg-gray-700/50"></div>
                    </div>
                    <div className="flex-1 p-3 space-y-2 overflow-hidden relative">
                         <div className="h-2 w-1/3 bg-purple-400/50 rounded"></div>
                         <div className="h-2 w-1/2 bg-blue-400/50 rounded ml-4"></div>
                         <div className="h-2 w-2/3 bg-gray-600/50 rounded ml-4"></div>
                         <div className="h-2 w-1/4 bg-green-400/50 rounded"></div>
                         
                         <div className="relative mt-4 p-2 bg-[#0B0E14] rounded border border-blue-500/30">
                            <div className="absolute -top-2.5 -right-1 bg-blue-600 text-[8px] text-white px-1.5 py-0.5 rounded shadow-sm">You</div>
                            <div className="h-1.5 w-full bg-gray-700 rounded animate-pulse"></div>
                         </div>
                         
                         {/* Cursor 2 */}
                         <div className="absolute bottom-8 right-8">
                             <div className="w-0.5 h-4 bg-pink-500"></div>
                             <div className="bg-pink-500 text-[8px] text-white px-1 rounded-r rounded-bl">Sarah</div>
                         </div>
                    </div>
                </div>
            </div>

            <div className="flex gap-4">
                <div className="text-6xl font-bold text-blue-500 leading-none">3</div>
                <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Code Together</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                        Collaborate in real-time with zero latency and integrated audio/video.
                    </p>
                </div>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
};

const Testimonials = () => {
  return (
    <section id="testimonials" className="scroll-mt-24 py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-gray-900 dark:text-white">What Our Users Say</h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              name: "Sarah Chen",
              role: "Senior Frontend Dev",
              img: "https://picsum.photos/seed/sarah/100",
              text: "CodeFlow has completely revolutionized how we do pair programming. The latency is non-existent, and the voice chat quality is superb."
            },
            {
              name: "Marcus Johnson",
              role: "Tech Lead",
              img: "https://picsum.photos/seed/marcus/100",
              text: "I was skeptical about browser-based IDEs, but CodeFlow is different. It feels just like VS Code but with superpowers for teams."
            },
            {
              name: "Emily Davis",
              role: "Full Stack Engineer",
              img: "https://picsum.photos/seed/emily/100",
              text: "The 'Smart Editor' features are actually smart. It catches bugs before we even run the code. An absolute game changer for our remote team."
            }
          ].map((t, i) => (
            <div key={i} className="bg-white dark:bg-[#151923] p-8 rounded-2xl border border-gray-200 dark:border-white/5 flex flex-col items-center text-center shadow-sm dark:shadow-none transition-all duration-300 hover:scale-105 hover:shadow-xl dark:hover:shadow-blue-500/10">
               <div className="w-16 h-16 rounded-full overflow-hidden mb-4 border-2 border-blue-500 p-0.5">
                 <img src={t.img} alt={t.name} className="w-full h-full rounded-full object-cover" />
               </div>
               <div className="flex gap-1 text-yellow-500 mb-4">
                 {[1,2,3,4,5].map(s => <Star key={s} size={14} fill="currentColor" />)}
               </div>
               <p className="text-gray-600 dark:text-gray-300 italic mb-6">"{t.text}"</p>
               <h4 className="font-bold text-gray-900 dark:text-white">{t.name}</h4>
               <span className="text-xs text-blue-600 dark:text-blue-400 uppercase tracking-wider">{t.role}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer: React.FC<{ onOpenModal: () => void }> = ({ onOpenModal }) => {
  return (
    <footer className="bg-gray-100 dark:bg-[#050608] pt-20 pb-10 border-t border-gray-200 dark:border-white/5 transition-colors">
       {/* CTA Section embedded in footer area */}
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
         <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900/40 dark:to-indigo-900/40 border border-blue-500/20 p-12 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6 relative z-10 text-white">Ready to Transform Your Workflow?</h2>
            <div className="flex flex-col sm:flex-row justify-center gap-4 relative z-10">
              <button 
                onClick={onOpenModal}
                className="bg-white text-blue-900 px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition-colors"
              >
                Start Coding Now
              </button>
              <button className="bg-transparent border border-white text-white px-8 py-3 rounded-full font-bold hover:bg-white/10 transition-colors">
                Watch Demo
              </button>
            </div>
         </div>
       </div>

       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center text-white">
                <Code2 size={16} />
              </div>
              <span className="text-lg font-bold text-gray-900 dark:text-white">CodeFlow</span>
            </div>
            <div className="flex gap-4 text-gray-500 dark:text-gray-400">
               <a href="https://github.com" className="w-8 h-8 rounded-full bg-gray-200 dark:bg-white/5 flex items-center justify-center hover:bg-gray-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer" aria-label="GitHub">
                 <Github size={16}/>
               </a>
               <a href="https://twitter.com" className="w-8 h-8 rounded-full bg-gray-200 dark:bg-white/5 flex items-center justify-center hover:bg-blue-400 hover:text-white transition-colors cursor-pointer" aria-label="Twitter">
                 <Twitter size={16}/>
               </a>
            </div>
          </div>
          
          <div className="md:ml-auto">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4">Company</h4>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400 text-sm">
              <li><a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Contact</a></li>
            </ul>
          </div>

          <div className="md:ml-auto">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4">Legal</h4>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400 text-sm">
              <li><a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
       </div>
       
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-gray-200 dark:border-white/5 text-center text-gray-500 text-xs">
          © {new Date().getFullYear()} CodeFlow Inc. All rights reserved.
       </div>
    </footer>
  );
};

// --- View: Landing Page ---

export const LandingPage = ({ isDark, toggleTheme, onOpenModal }: { isDark: boolean; toggleTheme: () => void; onOpenModal: () => void }) => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B0E14] text-gray-900 dark:text-white selection:bg-blue-500 selection:text-white overflow-x-hidden transition-colors duration-300">
      <Navbar isDark={isDark} toggleTheme={toggleTheme} onOpenModal={onOpenModal} />
      <main>
        <Hero onOpenModal={onOpenModal} />
        <Stats />
        <Features />
        <HowItWorks />
        <Testimonials />
      </main>
      <Footer onOpenModal={onOpenModal} />
      <ScrollToTop />
    </div>
  );
};
