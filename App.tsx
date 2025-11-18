import React, { useState, useEffect, useCallback } from 'react';
import ChatView from './components/ChatView';
import VoiceView from './components/VoiceView';
import SplashScreen from './components/SplashScreen';
import Onboarding from './components/Onboarding';
import Sidebar from './components/Sidebar';
import ProfileHeader from './components/ProfileHeader';
import SettingsView from './components/SettingsView';
import FilesView from './components/FilesView';
import { AppView, UserSettings, Theme } from './types';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  const [activeView, setActiveView] = useState<AppView>(AppView.Chat);
  
  useEffect(() => {
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
      const parsedSettings = JSON.parse(savedSettings);
      setUserSettings(parsedSettings);
      setIsOnboardingComplete(true);
    }
    
    setTimeout(() => {
      setIsLoading(false);
    }, 1200); // Splash screen duration
  }, []);

  const handleOnboardingComplete = (settings: UserSettings) => {
    setUserSettings(settings);
    setIsOnboardingComplete(true);
    localStorage.setItem('userSettings', JSON.stringify(settings));
  };
  
  const updateSettings = useCallback((newSettings: Partial<UserSettings>) => {
    setUserSettings(prevSettings => {
      if (!prevSettings) return null;
      const updatedSettings = { ...prevSettings, ...newSettings };
      localStorage.setItem('userSettings', JSON.stringify(updatedSettings));
      return updatedSettings;
    });
  }, []);


  useEffect(() => {
    if (userSettings) {
      // Handle theme class on <html>
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(userSettings.theme);
      
      // Handle accent color class on <html>
      document.documentElement.classList.forEach(className => {
        if (className.startsWith('theme-')) {
          document.documentElement.classList.remove(className);
        }
      });
      document.documentElement.classList.add(`theme-${userSettings.accentColor}`);
    }
  }, [userSettings]);

  const toggleTheme = () => {
    if (userSettings) {
      const newTheme = userSettings.theme === 'light' ? 'dark' : 'light';
      updateSettings({ theme: newTheme });
    }
  };


  if (isLoading) {
    return <SplashScreen />;
  }

  if (!isOnboardingComplete || !userSettings) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  const renderActiveView = () => {
    switch(activeView) {
      case AppView.Chat: return <ChatView userSettings={userSettings} />;
      case AppView.Voice: return <VoiceView userSettings={userSettings} />;
      case AppView.Files: return <FilesView />;
      case AppView.Settings: return <SettingsView settings={userSettings} onUpdate={updateSettings} />;
      default: return <ChatView userSettings={userSettings} />;
    }
  }

  return (
    <div className="h-screen w-screen bg-gradient-to-br from-background-start to-background-end text-primary flex overflow-hidden">
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        theme={userSettings.theme}
        toggleTheme={toggleTheme}
      />
      <div className="flex-1 flex flex-col">
        <ProfileHeader userSettings={userSettings} />
        <main className="flex-1 overflow-hidden">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
};

export default App;
