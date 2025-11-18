import React from 'react';
import { UserSettings } from '../types';

interface ProfileHeaderProps {
  userSettings: UserSettings;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({ userSettings }) => {
  const getMoodEmoji = (mood: string) => {
    switch(mood) {
      case 'happy': return '😊';
      case 'focused': return '🎯';
      case 'playful': return '😜';
      case 'chill': return '😎';
      default: return '👋';
    }
  }

  return (
    <header className="p-4 border-b border-white/10 flex items-center space-x-4">
      <div className="relative">
        <img 
          src="https://i.postimg.cc/cH9tWv1P/Gemini-Generated-Image-y75ek5y75ek5y75e.png" 
          alt="sofia-ai avatar"
          className="w-12 h-12 rounded-full object-cover shadow-lg"
        />
        <div className="absolute inset-0 rounded-full border-2 border-accent/50 animate-pulse-glow" style={{ animationDuration: '4s' }}></div>
      </div>
      <div>
        <h1 className="text-xl font-bold text-primary">
          Hello, {userSettings.name} {getMoodEmoji(userSettings.mood)}
        </h1>
        <p className="text-sm text-secondary truncate">
          Today's goal: {userSettings.goal}
        </p>
      </div>
    </header>
  );
};

export default ProfileHeader;
