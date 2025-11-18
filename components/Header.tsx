import React from 'react';
import { ConversationMode, Theme } from '../types';
import { SunIcon, MoonIcon } from './Icons';

interface HeaderProps {
  currentMode: ConversationMode;
  setMode: (mode: ConversationMode) => void;
  theme: Theme;
  toggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentMode, setMode, theme, toggleTheme }) => {
  const activeClass = "bg-purple-600 text-white";
  const inactiveClass = "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600";

  return (
    <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center sticky top-0 z-10">
      <div className="flex items-center space-x-3">
        <div className="w-3 h-3 bg-purple-400 rounded-full animate-pulse"></div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">sofia-ai</h1>
        <span className="text-sm text-gray-500 dark:text-gray-400">for Akhilesh</span>
      </div>
      <div className="flex items-center space-x-4">
        <div className="flex items-center p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <button
            onClick={() => setMode(ConversationMode.Chat)}
            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${currentMode === ConversationMode.Chat ? activeClass : inactiveClass}`}
          >
            Chat
          </button>
          <button
            onClick={() => setMode(ConversationMode.Voice)}
            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${currentMode === ConversationMode.Voice ? activeClass : inactiveClass}`}
          >
            Voice
          </button>
        </div>
        <button onClick={toggleTheme} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
          {theme === 'light' ? <MoonIcon className="w-5 h-5" /> : <SunIcon className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
};

export default Header;