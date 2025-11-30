import React, { useState, useEffect } from 'react';
import { LandingPage, NameModal } from './components/LandingPage';
import { CodingRoom } from './components/CodingRoom';

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [currentView, setCurrentView] = useState<'landing' | 'room'>('landing');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userName, setUserName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  // Sync state with DOM class
  const toggleTheme = () => {
    const nextState = !isDark;
    setIsDark(nextState);
    if (nextState) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    // Initial load check or preference
    if (document.documentElement.classList.contains('dark')) {
      setIsDark(true);
    }
  }, []);

  const handleNameSubmit = (name: string, id: string) => {
    setUserName(name);
    const finalRoomId = id || Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomId(finalRoomId);
    setIsAdmin(!id); // If no ID provided, user is creating the room (Admin)
    setIsModalOpen(false);
    setCurrentView('room');
  };

  const handleLeaveRoom = () => {
    setCurrentView('landing');
    setUserName('');
    setRoomId('');
    setIsAdmin(false);
  };

  return (
    <>
      {currentView === 'landing' ? (
        <>
          <LandingPage 
            isDark={isDark} 
            toggleTheme={toggleTheme} 
            onOpenModal={() => setIsModalOpen(true)} 
          />
          <NameModal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)} 
            onSubmit={handleNameSubmit} 
          />
        </>
      ) : (
        <CodingRoom 
          isDark={isDark} 
          toggleTheme={toggleTheme} 
          userName={userName}
          roomId={roomId}
          isAdmin={isAdmin}
          onLeave={handleLeaveRoom}
        />
      )}
    </>
  );
}
