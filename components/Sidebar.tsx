import React from 'react';
import { AppView, Theme } from '../types';
import { HomeIcon, MicIcon, FileIcon, SettingsIcon, SunIcon, MoonIcon } from './Icons';

interface SidebarProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  theme: Theme;
  toggleTheme: () => void;
}

const SidebarButton: React.FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ label, isActive, onClick, children }) => {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 group relative ${
        isActive
          ? 'bg-accent text-white shadow-lg'
          : 'text-secondary hover:bg-accent/10 hover:text-accent'
      }`}
    >
      {children}
      <span className="absolute left-16 p-2 px-3 text-sm font-semibold text-white bg-gray-900 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
        {label}
      </span>
    </button>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, theme, toggleTheme }) => {
  return (
    <nav className="h-full flex flex-col items-center justify-between p-4 bg-black/5 dark:bg-black/10">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-12 h-12 mb-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
             <img src="https://i.postimg.cc/cH9tWv1P/Gemini-Generated-Image-y75ek5y75ek5y75e.png" alt="sofia-ai logo" className="w-10 h-10 rounded-full" />
        </div>
        <SidebarButton label="Chat" isActive={activeView === AppView.Chat} onClick={() => setActiveView(AppView.Chat)}>
          <HomeIcon className="w-6 h-6" />
        </SidebarButton>
        <SidebarButton label="Voice" isActive={activeView === AppView.Voice} onClick={() => setActiveView(AppView.Voice)}>
          <MicIcon className="w-6 h-6" />
        </SidebarButton>
        <SidebarButton label="AI Slate" isActive={activeView === AppView.Files} onClick={() => setActiveView(AppView.Files)}>
          <FileIcon className="w-6 h-6" />
        </SidebarButton>
      </div>
      <div className="flex flex-col items-center space-y-4">
        <SidebarButton label="Settings" isActive={activeView === AppView.Settings} onClick={() => setActiveView(AppView.Settings)}>
          <SettingsIcon className="w-6 h-6" />
        </SidebarButton>
         <button onClick={toggleTheme} className="w-12 h-12 rounded-full flex items-center justify-center text-secondary hover:bg-accent/10 hover:text-accent transition-colors">
            {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
        </button>
      </div>
    </nav>
  );
};

export default Sidebar;
