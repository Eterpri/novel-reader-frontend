
import React, { useState } from 'react';
import type { PlayerStatus, Voice } from '../types';
import { PlayIcon } from './icons/PlayIcon';
import { PauseIcon } from './icons/PauseIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { NextIcon } from './icons/NextIcon';
import { PrevIcon } from './icons/PrevIcon';


interface TtsControlsProps {
  status: PlayerStatus;
  onPlayPause: () => void;
  availableVoices: Voice[];
  selectedVoice: Voice | null;
  onVoiceChange: (voice: Voice) => void;
  onNextChapter: () => void;
  onPreviousChapter: () => void;
  onJumpToChapter: (chapter: number) => void;
  isNextDisabled: boolean;
  isPrevDisabled: boolean;
}

export const TtsControls: React.FC<TtsControlsProps> = ({
  status,
  onPlayPause,
  availableVoices,
  selectedVoice,
  onVoiceChange,
  onNextChapter,
  onPreviousChapter,
  onJumpToChapter,
  isNextDisabled,
  isPrevDisabled,
}) => {
  const [jumpToChapter, setJumpToChapter] = useState('');

  const handleVoiceSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const voice = availableVoices.find(v => v.id === e.target.value);
    if (voice) {
      onVoiceChange(voice);
    }
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chapterNum = parseInt(jumpToChapter, 10);
    if (!isNaN(chapterNum) && chapterNum > 0) {
      onJumpToChapter(chapterNum);
      setJumpToChapter('');
    }
  };

  const getStatusIndicator = () => {
    switch (status) {
      case 'PLAYING':
        return <div className="text-green-400">Đang phát</div>;
      case 'PAUSED':
        return <div className="text-yellow-400">Tạm dừng</div>;
      case 'LOADING':
        return <div className="text-cyan-400 flex items-center gap-2"><SpinnerIcon className="w-4 h-4" /> Đang tải...</div>;
      default:
        return <div className="text-gray-400">Sẵn sàng</div>;
    }
  };

  return (
    <div className="sticky bottom-0 bg-gray-800/80 backdrop-blur-sm p-4 border-t border-gray-700 shadow-2xl z-20">
      <div className="container mx-auto max-w-4xl flex items-center justify-between gap-2 md:gap-4">
        
        {/* Left Side: Playback Controls */}
        <div className="flex items-center gap-2">
          <button onClick={onPreviousChapter} disabled={isPrevDisabled} className="p-2 rounded-full hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"><PrevIcon className="w-6 h-6 text-white"/></button>
          <button
            onClick={onPlayPause}
            className="w-14 h-14 rounded-full bg-cyan-600 text-white flex items-center justify-center hover:bg-cyan-500 transition-colors disabled:bg-gray-600"
            disabled={status === 'LOADING'}
          >
            {status === 'LOADING' ? <SpinnerIcon className="w-8 h-8"/> : status === 'PLAYING' ? <PauseIcon className="w-8 h-8" /> : <PlayIcon className="w-8 h-8" />}
          </button>
           <button onClick={onNextChapter} disabled={isNextDisabled} className="p-2 rounded-full hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"><NextIcon className="w-6 h-6 text-white"/></button>
        </div>
        
        {/* Center: Status & Voice Select */}
        <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-2 md:gap-4">
           <div className="font-semibold text-white text-sm md:text-base">{getStatusIndicator()}</div>
           <div className="flex items-center gap-2">
            <label htmlFor="voice-select" className="text-sm font-medium text-gray-300 hidden sm:block">Giọng:</label>
            {availableVoices.length > 0 ? (
              <select
                id="voice-select"
                value={selectedVoice?.id || ''}
                onChange={handleVoiceSelectChange}
                className="bg-gray-700 text-gray-200 border border-gray-600 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none w-28"
              >
                {availableVoices.map(voice => (
                  <option key={voice.id} value={voice.id}>{voice.name}</option>
                ))}
              </select>
            ) : (
              <span className="text-sm text-gray-400">Không có giọng đọc</span>
            )}
          </div>
        </div>

        {/* Right Side: Chapter Jump */}
        <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
            <input
                type="number"
                min="1"
                value={jumpToChapter}
                onChange={e => setJumpToChapter(e.target.value)}
                placeholder="Chương"
                className="bg-gray-700 text-gray-200 border border-gray-600 rounded-md px-2 py-1 text-sm w-20 text-center focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
            />
            <button type="submit" disabled={!jumpToChapter} className="text-sm bg-gray-600 hover:bg-gray-500 text-white font-semibold px-3 py-1 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Đi</button>
        </form>

      </div>
    </div>
  );
};
