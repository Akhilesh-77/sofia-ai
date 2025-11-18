export enum ConversationMode {
  Chat = 'chat',
  Voice = 'voice',
}

export enum AppView {
  Chat = 'chat',
  Voice = 'voice',
  Files = 'files',
  Settings = 'settings',
}

export enum PersonalityMode {
  Assistant = 'assistant',
  Companion = 'companion',
  Study = 'study',
}

export enum ChatSpacing {
  Compact = 'compact',
  Comfy = 'comfy',
}

export type Theme = 'light' | 'dark';
export type AccentColor = 'purple' | 'blue' | 'green' | 'orange' | 'red';
export type Mood = 'neutral' | 'happy' | 'focused' | 'playful' | 'chill';


export interface UserSettings {
  name: string;
  mood: Mood;
  goal: string;
  theme: Theme;
  personality: PersonalityMode;
  spacing: ChatSpacing;
  accentColor: AccentColor;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  image?: string;
  fileInfo?: {
    name: string;
    type: string;
  };
}
