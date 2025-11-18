import React from 'react';
import { ChatMessage, ChatSpacing } from '../types';
import { SparklesIcon } from './Icons';

interface MessageProps {
  message: ChatMessage;
  userName: string;
  spacing: ChatSpacing;
}

const Message: React.FC<MessageProps> = ({ message, userName, spacing }) => {
  const isModel = message.role === 'model';
  const isSystem = message.role === 'system';

  if (isSystem) {
    return (
      <div className="text-center my-2 animate-fade-in">
        <p className="text-sm text-red-500 dark:text-red-400 bg-red-500/10 rounded-md px-4 py-2 inline-block glassmorphism">{message.content}</p>
      </div>
    );
  }

  const userInitial = userName ? userName.charAt(0).toUpperCase() : 'U';
  const padding = spacing === ChatSpacing.Compact ? 'p-3' : 'p-4';
  const margin = spacing === ChatSpacing.Compact ? 'my-1' : 'my-2';

  return (
    <div className={`flex items-start gap-3 ${margin} animate-slide-in-up ${isModel ? '' : 'flex-row-reverse'}`}>
      <div className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-bold text-white ${isModel ? 'bg-gradient-to-br from-purple-500 to-pink-500' : 'bg-gradient-to-br from-blue-500 to-cyan-500'}`}>
        {isModel ? <SparklesIcon className="w-5 h-5" /> : <span>{userInitial}</span>}
      </div>
      <div className={`rounded-2xl max-w-lg ${padding} ${isModel ? 'bg-white dark:bg-gray-800/80 rounded-tl-none shadow-sm' : 'bg-accent text-white rounded-tr-none shadow'}`}>
        {message.fileInfo && (
            <div className={`mb-2 p-2 rounded-lg border ${isModel ? 'bg-gray-100 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700' : 'bg-black/10 border-white/20'}`}>
                <p className={`text-sm font-semibold ${isModel ? 'text-gray-700 dark:text-gray-300' : 'text-white'}`}>File: {message.fileInfo.name}</p>
                <p className={`text-xs ${isModel ? 'text-gray-500 dark:text-gray-400' : 'text-white/80'}`}>{message.fileInfo.type}</p>
            </div>
        )}
        {message.image && (
          <img src={message.image} alt="Generated content" className="rounded-lg mb-2 max-w-sm" />
        )}
        <p className="whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
};

export default Message;
