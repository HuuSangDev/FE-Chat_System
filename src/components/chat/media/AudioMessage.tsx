import React, { useState, useRef } from 'react';
import { Play, Pause } from 'lucide-react';
import { formatDuration } from '../../../lib/dateFormat';
import type { Attachment } from '../../../types/message.types';

interface AudioMessageProps {
  attachment: Attachment;
}

export const AudioMessage: React.FC<AudioMessageProps> = ({ attachment }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      void audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const duration = attachment.duration ?? 0;

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/40 p-2 shadow-2xs dark:bg-black/20 min-w-[200px]">
      <audio
        ref={audioRef}
        src={attachment.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      <button
        onClick={togglePlay}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-600 text-white shadow-sm hover:bg-primary-700 transition-colors"
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white ml-0.5" />}
      </button>

      <div className="flex flex-1 flex-col">
        {/* Fake waveform / progress bar */}
        <div className="flex items-center gap-0.5 h-4">
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              className={`w-1 rounded-full transition-all ${
                (currentTime / (duration || 1)) * 24 > i
                  ? 'bg-primary-600 h-3'
                  : 'bg-slate-300 dark:bg-slate-600 h-1.5'
              }`}
            />
          ))}
        </div>
        <span className="text-[10px] text-slate-500 mt-1 font-mono">
          {formatDuration(isPlaying ? currentTime : duration)}
        </span>
      </div>
    </div>
  );
};
