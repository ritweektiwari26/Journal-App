
import React from 'react';
import { View, User } from '../types';

interface SidebarProps {
  currentView: View;
  onViewChange: (view: View) => void;
  onLogout: () => void;
  user: User;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange, onLogout, user }) => {
  const navItems = [
    { id: 'timeline', label: 'Timeline', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: 'editor', label: 'New Entry', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' },
    { id: 'dashboard', label: 'Insights', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  ];

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-20 md:w-64 bg-white border-r border-stone-200 flex flex-col z-20">
      <div className="p-6">
        <h1 className="text-2xl font-serif font-bold text-stone-800 hidden md:block">RT Journal</h1>
        <div className="w-8 h-8 bg-stone-800 rounded-full md:hidden flex items-center justify-center text-white font-serif">RT</div>
      </div>
      
      <nav className="flex-1 px-3 space-y-2 mt-8">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id as View)}
            className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${
              currentView === item.id 
                ? 'bg-stone-100 text-stone-900 font-medium' 
                : 'text-stone-500 hover:bg-stone-50 hover:text-stone-700'
            }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
            </svg>
            <span className="ml-3 hidden md:block">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 mt-auto space-y-4">
        <div className="flex items-center space-x-3 p-2 bg-stone-50 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center text-white text-xs font-bold uppercase shrink-0">
            {getInitials(user.name)}
          </div>
          <div className="hidden md:block overflow-hidden">
            <p className="text-xs font-bold text-stone-800 truncate">{user.name}</p>
            <p className="text-[10px] text-stone-500 truncate">{user.email}</p>
          </div>
        </div>
        
        <button
          onClick={onLogout}
          className="w-full flex items-center px-4 py-2 text-stone-400 hover:text-red-500 hover:bg-red-50 transition-all rounded-xl text-sm font-medium"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span className="ml-3 hidden md:block">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
