
import React from 'react';
import type { Chapter } from '../types';
import { SpinnerIcon } from './icons/SpinnerIcon';

interface ChapterDisplayProps {
  chapter: Chapter | null;
  isLoading: boolean;
  statusMessage: string;
  isListeningMode: boolean;
  onStartListening: () => void;
  currentParagraphIndex: number | null;
}

export const ChapterDisplay: React.FC<ChapterDisplayProps> = ({
  chapter,
  isLoading,
  statusMessage,
  isListeningMode,
  onStartListening,
  currentParagraphIndex,
}) => {
  if (isLoading && !chapter) {
    return (
      <div className="mt-6 p-6 bg-gray-800 rounded-lg flex flex-col items-center justify-center h-96">
        <SpinnerIcon className="w-12 h-12 text-cyan-500" />
        <p className="text-gray-400 mt-4 text-lg">{statusMessage}</p>
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="mt-6 p-6 bg-gray-800 rounded-lg flex flex-col items-center justify-center h-96">
        <h2 className="text-2xl font-semibold text-gray-400">Chưa có nội dung</h2>
        <p className="text-gray-500 mt-2">{statusMessage}</p>
      </div>
    );
  }

  return (
    <div className="mt-6 p-6 bg-gray-800 rounded-lg">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-3xl font-bold text-cyan-400 m-0">{chapter.title}</h2>
        {!isListeningMode && (
          <button 
            onClick={onStartListening}
            className="bg-cyan-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-cyan-500 transition-colors duration-200 flex-shrink-0"
          >
            Nghe truyện
          </button>
        )}
      </div>
      
      <div className="prose prose-invert max-w-none prose-p:text-gray-300">
        {chapter.translatedContent.split('\n').map((paragraph, index) => {
          const isPlaying = index === currentParagraphIndex;

          if (paragraph.trim() === '') return null;
          
          return (
            <p key={index} className={`transition-colors duration-300 rounded-md ${isPlaying ? 'bg-cyan-900/40 p-3' : 'p-1'}`}>
              {paragraph}
            </p>
          );
        })}
      </div>
    </div>
  );
};
