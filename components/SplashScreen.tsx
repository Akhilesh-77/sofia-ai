import React, { useState, useEffect } from 'react';

const SplashScreen: React.FC = () => {
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setVisible(false);
        }, 1000); // Start fade out after 1s
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className={`splash-screen transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}>
            <div className="text-center animate-fade-in">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <img src="https://i.postimg.cc/cH9tWv1P/Gemini-Generated-Image-y75ek5y75ek5y75e.png" alt="sofia-ai logo" className="w-14 h-14 rounded-full" />
                </div>
                <h1 className="text-3xl font-bold text-primary">sofia-ai</h1>
                <p className="text-secondary">Your personal AI companion.</p>
            </div>
        </div>
    );
};

export default SplashScreen;
