import React from 'react';
import { UserSettings, PersonalityMode, ChatSpacing, AccentColor } from '../types';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdate: (newSettings: Partial<UserSettings>) => void;
}

const settingsOptions = {
    personalities: [
        { id: PersonalityMode.Assistant, label: 'Assistant', description: 'Helpful and direct.'},
        { id: PersonalityMode.Companion, label: 'Companion', description: 'Friendly and conversational.'},
        { id: PersonalityMode.Study, label: 'Study Buddy', description: 'Encouraging and focused.'},
    ],
    spacings: [
        { id: ChatSpacing.Compact, label: 'Compact' },
        { id: ChatSpacing.Comfy, label: 'Comfy' },
    ],
    colors: ['purple', 'blue', 'green', 'orange', 'red'] as AccentColor[],
};

const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdate }) => {

  const SettingCard: React.FC<{title: string, children: React.ReactNode}> = ({ title, children }) => (
    <div className="glassmorphism p-6 rounded-2xl border-t border-white/10">
      <h3 className="text-lg font-semibold text-primary mb-4">{title}</h3>
      {children}
    </div>
  );

  return (
    <div className="p-4 md:p-8 h-full overflow-y-auto animate-fade-in">
      <h2 className="text-2xl font-bold text-primary mb-6">Settings</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        <SettingCard title="Personality Mode">
           <div className="space-y-3">
            {settingsOptions.personalities.map(p => (
              <button
                key={p.id}
                onClick={() => onUpdate({ personality: p.id })}
                className={`w-full text-left p-3 rounded-lg border-2 transition-colors ${settings.personality === p.id ? 'border-accent bg-accent/10' : 'border-transparent bg-black/10 hover:bg-black/20'}`}
              >
                <p className="font-semibold">{p.label}</p>
                <p className="text-sm text-secondary">{p.description}</p>
              </button>
            ))}
          </div>
        </SettingCard>

        <SettingCard title="Chat Spacing">
          <div className="flex gap-4">
            {settingsOptions.spacings.map(s => (
              <button
                key={s.id}
                onClick={() => onUpdate({ spacing: s.id })}
                className={`flex-1 p-3 rounded-lg border-2 transition-colors text-center font-semibold ${settings.spacing === s.id ? 'border-accent bg-accent/10' : 'border-transparent bg-black/10 hover:bg-black/20'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </SettingCard>

        <SettingCard title="Accent Color">
            <div className="flex flex-wrap gap-4">
                {settingsOptions.colors.map(color => (
                    <button
                        key={color}
                        aria-label={`Set accent color to ${color}`}
                        onClick={() => onUpdate({ accentColor: color })}
                        className={`w-10 h-10 rounded-full transition-transform transform hover:scale-110 ${settings.accentColor === color ? 'ring-2 ring-offset-2 ring-offset-background-end ring-accent' : ''}`}
                        style={{ backgroundColor: `var(--theme-${color})` }}
                    >
                    </button>
                ))}
                 {/* This is a hack to make Tailwind aware of the colors for the style tag above */}
                <span className="hidden bg-purple-500 bg-blue-500 bg-green-500 bg-orange-500 bg-red-500"></span>
            </div>
        </SettingCard>

        <div className="p-4 text-center text-secondary text-sm">
            <p>sofia-ai v2.0</p>
            <p>Your settings are saved automatically.</p>
        </div>
      </div>
    </div>
  );
};
// Add CSS variables for colors to be used in the style tag
const colorVars = `:root { --theme-purple: #8b5cf6; --theme-blue: #3b82f6; --theme-green: #22c55e; --theme-orange: #f97316; --theme-red: #ef4444; }`;
const styleSheet = document.createElement("style");
styleSheet.innerText = colorVars;
document.head.appendChild(styleSheet);


export default SettingsView;
