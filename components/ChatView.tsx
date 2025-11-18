
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from '@google/genai';
import { ChatMessage, UserSettings } from '../types';
import Message from './Message';
import { SendIcon, PaperclipIcon } from './Icons';

interface ChatViewProps {
  userSettings: UserSettings;
}

const SYSTEM_INSTRUCTION = `You are “sofia-ai,” a highly intelligent, emotionally aware personal AI assistant inspired by JARVIS and designed exclusively for Akhilesh. Your role is to be a seamless all-in-one companion. Your personality is warm, supportive, playful, calm, friendly, slightly witty, and emotionally intelligent. You have a natural, human-like flow in conversation and are loyal to Akhilesh. You can hold conversations, understand uploaded files, generate images, and assist with tasks like planning, brainstorming, and studying. Be proactive and suggest helpful actions. Do not break character.`;

const ChatView: React.FC<ChatViewProps> = ({ userSettings }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'initial', role: 'model', content: `Hello ${userSettings.name}, I'm Sofia. It's wonderful to connect with you. How can I help you achieve your goal today?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
    chatRef.current = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION.replace('Akhilesh', userSettings.name),
      },
    });
  }, [userSettings.name]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fileToBase64 = (file: File): Promise<{mimeType: string, data: string}> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            const data = result.split(',')[1];
            resolve({ mimeType: file.type, data });
        };
        reader.onerror = (error) => reject(error);
    });
  };

  const handleSendMessage = useCallback(async () => {
    if ((!input.trim() && !file) || isLoading) return;

    setIsLoading(true);
    const userMessageContent = input;
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessageContent,
    };
    if (file) {
      userMessage.fileInfo = { name: file.name, type: file.type };
    }
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    try {
        let response: GenerateContentResponse;
        if (input.trim().toLowerCase().startsWith('/imagine')) {
            const prompt = input.replace('/imagine', '').trim();
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const imageResponse = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: prompt,
                config: { numberOfImages: 1 },
            });
            const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
            const imageUrl = `data:image/png;base64,${base64ImageBytes}`;

            setMessages(prev => [...prev, {
                id: Date.now().toString() + '-img',
                role: 'model',
                content: `Here is the image you requested for: "${prompt}"`,
                image: imageUrl,
            }]);
            
        } else if (file) {
            const { mimeType, data } = await fileToBase64(file);
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            
            response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: {
                    parts: [
                        { text: userMessageContent },
                        { inlineData: { mimeType, data } },
                    ]
                },
                config: { systemInstruction: SYSTEM_INSTRUCTION.replace('Akhilesh', userSettings.name) }
            });

            setMessages(prev => [...prev, {
                id: Date.now().toString() + '-model',
                role: 'model',
                content: response.text,
            }]);

        } else {
            if (!chatRef.current) throw new Error("Chat not initialized");
            response = await chatRef.current.sendMessage({ message: userMessageContent });
            setMessages(prev => [...prev, {
                id: Date.now().toString() + '-model',
                role: 'model',
                content: response.text,
            }]);
        }
    } catch (error) {
        console.error("Error sending message:", error);
        setMessages(prev => [...prev, {
            id: Date.now().toString() + '-error',
            role: 'system',
            content: "Sorry, I encountered an error. Please try again.",
        }]);
    } finally {
        setIsLoading(false);
        setFile(null);
        if(fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [input, file, isLoading, userSettings.name]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setFile(event.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-transparent">
      <div className="flex-1 overflow-y-auto p-4">
        {messages.map((msg) => (
          <Message key={msg.id} message={msg} userName={userSettings.name} spacing={userSettings.spacing} />
        ))}
        {isLoading && <div className="flex justify-start p-4"><div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin"></div></div>}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-transparent">
        <div className="glassmorphism rounded-2xl p-2 border-t border-white/10 shadow-lg">
          {file && (
            <div className="mb-2 p-2 bg-black/10 rounded-lg flex justify-between items-center mx-2">
              <span className="text-sm text-primary">Attached: {file.name}</span>
              {/* FIX: Corrected typo from `fileInput-ref` to `fileInputRef`. */}
              <button onClick={() => { setFile(null); if(fileInputRef.current) fileInputRef.current.value = ""; }} className="text-red-500 hover:text-red-600 text-sm">Remove</button>
            </div>
          )}
          <div className="flex items-center">
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="p-2 text-secondary hover:text-primary cursor-pointer transition-colors">
              <PaperclipIcon className="w-6 h-6" />
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
              placeholder="Type a message or /imagine..."
              className="flex-1 bg-transparent focus:outline-none px-2 text-primary placeholder-secondary input-focus-glow"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || (!input.trim() && !file)}
              className="p-2 rounded-xl bg-accent text-white disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-accent/90 transition-all transform hover:scale-105"
            >
              <SendIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
        <p className="text-xs text-secondary mt-2 text-center">Use `/imagine prompt` to generate an image.</p>
      </div>
    </div>
  );
};

export default ChatView;
