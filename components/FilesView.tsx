import React from 'react';
import { FileIcon } from './Icons';

const FilesView: React.FC = () => {
  return (
    <div className="flex flex-col h-full items-center justify-center p-8 text-center animate-fade-in">
      <div className="w-24 h-24 rounded-full flex items-center justify-center bg-accent/10 mb-6">
        <FileIcon className="w-12 h-12 text-accent" />
      </div>
      <h2 className="text-2xl font-bold text-primary">The AI Slate</h2>
      <p className="mt-2 max-w-md text-secondary">
        This is a dedicated space where I can display generated images, notes, summaries, or other visual outputs for you. For now, it's a blank canvas for our future ideas.
      </p>
    </div>
  );
};

export default FilesView;
