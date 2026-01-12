
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DiaryEditor from './components/DiaryEditor';
import EntryList from './components/EntryList';
import Dashboard from './components/Dashboard';
import Auth from './components/Auth';
import { JournalEntry, View, User } from './types';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>('timeline');
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Load user session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('rt_journal_current_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    setIsAuthLoading(false);
  }, []);

  // Load entries from localStorage scoped to user
  useEffect(() => {
    if (currentUser) {
      const storageKey = `rt_journal_entries_${currentUser.id}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          setEntries(JSON.parse(saved));
        } catch (e) {
          console.error("Failed to parse entries", e);
        }
      } else {
        setEntries([]);
      }
    }
  }, [currentUser]);

  // Save entries to user-scoped storage
  useEffect(() => {
    if (currentUser) {
      const storageKey = `rt_journal_entries_${currentUser.id}`;
      localStorage.setItem(storageKey, JSON.stringify(entries));
    }
  }, [entries, currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('rt_journal_current_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('rt_journal_current_user');
    setCurrentView('timeline');
  };

  const handleSaveEntry = (newEntry: JournalEntry) => {
    if (!currentUser) return;
    // The entry now includes userId from the editor, ensuring data integrity
    setEntries(prev => [newEntry, ...prev]);
  };

  const handleDeleteEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  const renderView = () => {
    switch (currentView) {
      case 'editor':
        // Ensure user is passed to the editor to fulfill its requirements
        return currentUser ? <DiaryEditor onSave={handleSaveEntry} user={currentUser} /> : null;
      case 'dashboard':
        return <Dashboard entries={entries} />;
      case 'timeline':
      default:
        return <EntryList entries={entries} onDelete={handleDeleteEntry} />;
    }
  };

  if (isAuthLoading) return null;

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex bg-[#fcfcf9]">
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        onLogout={handleLogout}
        user={currentUser}
      />
      
      <main className="flex-1 ml-20 md:ml-64 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {renderView()}
        </div>
      </main>

      {/* Persistent Action Button (Mobile) */}
      <button 
        onClick={() => setCurrentView('editor')}
        className={`md:hidden fixed bottom-8 right-8 w-14 h-14 bg-stone-800 text-white rounded-full shadow-2xl flex items-center justify-center z-30 transition-transform active:scale-95 ${currentView === 'editor' ? 'hidden' : ''}`}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  );
};

export default App;
