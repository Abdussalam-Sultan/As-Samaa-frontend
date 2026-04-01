import React, { useRef, useState, useEffect } from 'react';
import { Music, Play, Pause, X } from 'lucide-react';

interface AudioPlayerProps {
  audioUrl?: string;
  title?: string;
  onClose?: () => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioUrl, title, onClose }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  // Reset state when URL changes
  useEffect(() => {
    setIsPlaying(false);
    setProgress(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [audioUrl]);

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (audio && audio.duration) {
      setProgress((audio.currentTime / audio.duration) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    const audio = audioRef.current;
    if (audio) {
      setProgress((audio.currentTime / audio.duration) * 100);
    }
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="fixed bottom-28 left-0 right-0 z-40 pointer-events-none px-6">
      <div className="max-w-4xl mx-auto flex justify-end">
        <div className="w-full md:w-80 bg-surface/95 backdrop-blur-3xl rounded-2xl p-3 shadow-2xl border border-primary-container/10 flex items-center gap-3 group relative pointer-events-auto">
          {onClose && (
            <button 
              onClick={onClose}
              className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white hover:scale-110 active:scale-90 transition-transform z-50"
              title="Close Player"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <audio 
            ref={audioRef} 
            src={audioUrl} 
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={() => {
              setIsPlaying(false);
              setProgress(0);
            }}
            className="hidden" 
          />
          
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
            <Music className="text-secondary w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-[11px] font-bold text-primary truncate leading-tight">{title || "Your Recitation"}</h4>
            <p className="text-[9px] text-on-surface-variant truncate opacity-70">Recent Voice Search</p>
            <div className="w-full h-1 bg-primary/10 rounded-full mt-1.5 overflow-hidden">
              <div 
                className="h-full bg-secondary rounded-full transition-all duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
          <button 
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white shadow-lg hover:scale-105 active:scale-95 transition-transform shrink-0"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
