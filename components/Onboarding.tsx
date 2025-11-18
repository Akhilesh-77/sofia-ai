
import React, { useState } from 'react';
// FIX: Imported PersonalityMode and ChatSpacing to use enum values instead of strings.
import { UserSettings, Theme, Mood, PersonalityMode, ChatSpacing } from '../types';

interface OnboardingProps {
    onComplete: (settings: UserSettings) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
    const [step, setStep] = useState(0);
    const [name, setName] = useState('');
    const [mood, setMood] = useState<Mood>('neutral');
    const [goal, setGoal] = useState('');
    const [theme, setTheme] = useState<Theme>('dark');
    
    const nextStep = () => setStep(s => s + 1);
    const prevStep = () => setStep(s => s - 1);

    const handleSubmit = () => {
        if (!name.trim() || !goal.trim()) {
            alert("Please fill in all fields.");
            return;
        }
        onComplete({
            name,
            mood,
            goal,
            theme,
            // FIX: Used enum members for type safety.
            personality: PersonalityMode.Assistant, // default
            spacing: ChatSpacing.Comfy, // default
            accentColor: 'purple' // default
        });
    };

    const renderStep = () => {
        switch (step) {
            case 0:
                return (
                    <div>
                        <h2 className="text-2xl font-bold mb-2 text-primary">Welcome to sofia-ai</h2>
                        <p className="text-secondary mb-6">I'm your personal AI companion. Let's get you set up in just a few moments.</p>
                        <button onClick={nextStep} className="w-full p-3 rounded-lg bg-accent text-white font-semibold hover:bg-accent/90 transition-colors">Let's Begin</button>
                    </div>
                );
            case 1:
                return (
                    <div>
                        <h2 className="text-xl font-bold mb-4 text-primary">What should I call you?</h2>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Akhilesh"
                            className="w-full p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-accent"
                            autoFocus
                        />
                        <button onClick={nextStep} disabled={!name.trim()} className="mt-4 w-full p-3 rounded-lg bg-accent text-white font-semibold hover:bg-accent/90 transition-colors disabled:bg-gray-400">Continue</button>
                    </div>
                );
            case 2:
                 return (
                    <div>
                        <h2 className="text-xl font-bold mb-4 text-primary">What's our main focus for today?</h2>
                        <textarea
                            value={goal}
                            onChange={(e) => setGoal(e.target.value)}
                            placeholder="e.g., Brainstorm ideas for a new project"
                            className="w-full p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-accent h-24"
                            autoFocus
                        />
                        <button onClick={nextStep} disabled={!goal.trim()} className="mt-4 w-full p-3 rounded-lg bg-accent text-white font-semibold hover:bg-accent/90 transition-colors disabled:bg-gray-400">Next</button>
                    </div>
                );
            case 3:
                return (
                    <div>
                        <h2 className="text-xl font-bold mb-4 text-primary">Choose your preferred theme.</h2>
                        <div className="flex gap-4">
                            <button onClick={() => { setTheme('light'); handleSubmit(); }} className="flex-1 p-4 rounded-lg border-2 border-gray-300 hover:border-accent">Light</button>
                            <button onClick={() => { setTheme('dark'); handleSubmit(); }} className="flex-1 p-4 rounded-lg border-2 border-gray-700 bg-gray-800 text-white hover:border-accent">Dark</button>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className={`min-h-screen w-screen flex items-center justify-center bg-gradient-to-br from-background-start to-background-end ${theme}`}>
            <div className="w-full max-w-md p-8 m-4 rounded-2xl shadow-2xl animate-fade-in glassmorphism">
                {renderStep()}
            </div>
        </div>
    );
};

export default Onboarding;
