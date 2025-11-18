
import React, { useState, useRef, useCallback, useEffect } from 'react';
// FIX: Removed non-exported member 'LiveSession'.
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { MicIcon, StopIcon } from './Icons';
import { decode, decodeAudioData, createPcmBlob } from '../utils/audioUtils';
import { UserSettings } from '../types';

interface VoiceViewProps {
  userSettings: UserSettings;
}

const SYSTEM_INSTRUCTION = `You are “sofia-ai,” a highly intelligent, emotionally aware personal AI assistant inspired by JARVIS and designed exclusively for Akhilesh. Your role is to be a seamless all-in-one companion. Your personality is warm, supportive, playful, calm, friendly, slightly witty, and emotionally intelligent. You have a natural, human-like flow in conversation and are loyal to Akhilesh. You can hold conversations, understand uploaded files, generate images, and assist with tasks like planning, brainstorming, and studying. Be proactive and suggest helpful actions. Do not break character. Keep your responses concise for a natural voice conversation.`;

type ConnectionState = 'idle' | 'connecting' | 'connected' | 'error' | 'closed';

const VoiceView: React.FC<VoiceViewProps> = ({ userSettings }) => {
  const [connectionState, setConnectionState] = useState<ConnectionState>('idle');
  const [transcriptions, setTranscriptions] = useState<{ user: string; model: string; history: {speaker: 'user' | 'model', text: string}[] }>({ user: '', model: '', history: [] });

  // FIX: Updated ref type to `any` because `LiveSession` is not exported.
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const audioContextRefs = useRef<{ input: AudioContext | null, output: AudioContext | null }>({ input: null, output: null });
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const outputSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const userTranscriptionRef = useRef('');
  const modelTranscriptionRef = useRef('');

  const cleanup = useCallback(() => {
    processorRef.current?.disconnect();
    streamRef.current?.getTracks().forEach(track => track.stop());
    audioContextRefs.current.input?.close();
    audioContextRefs.current.output?.close();
    outputSourcesRef.current.forEach(source => source.stop());

    processorRef.current = null;
    streamRef.current = null;
    audioContextRefs.current = { input: null, output: null };
    outputSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);
  
  const stopConversation = useCallback(async () => {
    if (sessionPromiseRef.current) {
      try {
        const session = await sessionPromiseRef.current;
        session.close();
      } catch (e) {
        console.error("Error closing session:", e);
      }
      sessionPromiseRef.current = null;
    }
    cleanup();
    setConnectionState('idle');
  }, [cleanup]);

  const toggleConversation = useCallback(async () => {
    if (connectionState === 'connected' || connectionState === 'connecting') {
      await stopConversation();
      return;
    }

    setConnectionState('connecting');
    setTranscriptions({ user: '', model: '', history: []});
    userTranscriptionRef.current = '';
    modelTranscriptionRef.current = '';
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      audioContextRefs.current.input = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextRefs.current.output = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });

      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: SYSTEM_INSTRUCTION.replace('Akhilesh', userSettings.name),
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setConnectionState('connected');
            if (!audioContextRefs.current.input || !streamRef.current) return;
            const source = audioContextRefs.current.input.createMediaStreamSource(streamRef.current);
            processorRef.current = audioContextRefs.current.input.createScriptProcessor(4096, 1, 1);
            processorRef.current.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              if (sessionPromiseRef.current) {
                sessionPromiseRef.current.then((session) => session.sendRealtimeInput({ media: pcmBlob }));
              }
            };
            source.connect(processorRef.current);
            processorRef.current.connect(audioContextRefs.current.input.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
                userTranscriptionRef.current += message.serverContent.inputTranscription.text;
                setTranscriptions(prev => ({ ...prev, user: userTranscriptionRef.current }));
            }
            if (message.serverContent?.outputTranscription) {
                modelTranscriptionRef.current += message.serverContent.outputTranscription.text;
                setTranscriptions(prev => ({...prev, model: modelTranscriptionRef.current}));
            }
            if (message.serverContent?.turnComplete) {
                const userText = userTranscriptionRef.current.trim();
                const modelText = modelTranscriptionRef.current.trim();
                setTranscriptions(prev => ({
                    user: '', model: '',
                    history: [
                        ...prev.history,
                        ...(userText ? [{ speaker: 'user' as const, text: userText }] : []),
                        ...(modelText ? [{ speaker: 'model' as const, text: modelText }] : []),
                    ]
                }));
                userTranscriptionRef.current = '';
                modelTranscriptionRef.current = '';
            }

            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
            if (audioData && audioContextRefs.current.output) {
              const outputCtx = audioContextRefs.current.output;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const audioBuffer = await decodeAudioData(decode(audioData), outputCtx, 24000, 1);
              const source = outputCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputCtx.destination);
              source.onended = () => outputSourcesRef.current.delete(source);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              outputSourcesRef.current.add(source);
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error(e);
            setConnectionState('error');
            cleanup();
          },
          onclose: () => {
            setConnectionState('closed');
            cleanup();
          },
        },
      });
    } catch (error) {
      console.error("Failed to start voice session:", error);
      setConnectionState('error');
      cleanup();
    }
  }, [connectionState, stopConversation, cleanup, userSettings.name]);

  useEffect(() => {
    return () => {
        stopConversation();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getStatusText = () => {
    switch (connectionState) {
        case 'idle': return 'Tap my avatar to start a voice conversation.';
        case 'connecting': return 'Connecting...';
        case 'connected': return 'Listening... Feel free to speak.';
        case 'error': return 'Connection error. Please tap to retry.';
        case 'closed': return 'Connection closed. Tap to restart.';
        default: return '';
    }
  };

  const isListening = connectionState === 'connected';

  return (
    <div className="flex flex-col h-full items-center justify-between p-4 md:p-8 text-center">
      <div className="w-full max-w-4xl text-center">
        <h2 className="text-xl font-semibold text-primary mb-2">Live Conversation</h2>
        <p className="text-secondary min-h-[2rem]">
            {getStatusText()}
        </p>
      </div>

      <div className="relative flex items-center justify-center my-8">
        <button
            onClick={toggleConversation}
            className="relative w-48 h-48 md:w-56 md:h-56 rounded-full bg-accent text-white flex items-center justify-center transition-all duration-300 ease-in-out hover:scale-105 shadow-lg shadow-accent/30 focus:outline-none"
        >
            <img 
              src="https://i.postimg.cc/cH9tWv1P/Gemini-Generated-Image-y75ek5y75ek5y75e.png" 
              alt="sofia-ai avatar"
              className={`w-full h-full object-cover rounded-full transition-all duration-300 ${isListening ? 'avatar-react' : ''}`}
            />
            <div className={`absolute inset-0 rounded-full border-4 border-accent transition-all duration-300 ${isListening ? 'animate-pulse-glow' : 'border-transparent'}`}></div>
            <div className="absolute flex items-center justify-center -bottom-4">
              <div className={`waveform ${isListening ? 'waveform-active' : ''}`}>
                  <span></span><span></span><span></span><span></span><span></span>
              </div>
            </div>
        </button>
      </div>
      
      <div className="w-full max-w-4xl h-64 glassmorphism rounded-2xl p-4 overflow-y-auto flex flex-col-reverse text-left border-t border-white/10">
        <div className="space-y-4 text-primary">
            {transcriptions.user && <p><b className="font-semibold" style={{color: 'var(--accent-color)'}}>{userSettings.name}: </b>{transcriptions.user}</p>}
            {transcriptions.model && <p><b className="font-semibold text-purple-500">Sofia: </b>{transcriptions.model}</p>}
            {transcriptions.history.slice().reverse().map((item, index) => (
                <p key={index}>
                    <b className={`font-semibold ${item.speaker === 'user' ? 'text-accent' : 'text-purple-500'}`}>{item.speaker === 'user' ? `${userSettings.name}:` : 'Sofia:'} </b>
                    {item.text}
                </p>
            ))}
        </div>
      </div>
    </div>
  );
};

export default VoiceView;
