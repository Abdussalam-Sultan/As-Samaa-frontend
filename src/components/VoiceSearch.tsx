import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Square, Activity } from 'lucide-react';

interface VoiceSearchProps {
  onSearch: (blob: Blob) => void;
}

export const VoiceSearch: React.FC<VoiceSearchProps> = ({ onSearch }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [listeningStatus, setListeningStatus] = useState("Listening...");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      // Setup Audio Context for visualization
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateVisualization = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        
        // Calculate average volume level
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        setAudioLevel(average);

        // Update status text based on sensitivity
        if (average > 50) {
          setListeningStatus("Recitation detected...");
        } else if (average > 10) {
          setListeningStatus("Processing audio...");
        } else {
          setListeningStatus("Listening...");
        }

        animationFrameRef.current = requestAnimationFrame(updateVisualization);
      };

      updateVisualization();

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        onSearch(blob);
        
        // Cleanup
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setAudioLevel(0);
      setListeningStatus("Listening...");
    }
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return (
    <div className="relative flex-1 flex flex-col items-center justify-center px-6 bg-gradient-to-br from-primary via-primary-container to-primary-container dark:from-[#050c0a] dark:via-[#0a1a15] dark:to-[#050c0a] overflow-hidden">
      {/* Decorative Background Layer */}
      <div className="absolute inset-0 mashrabiya-overlay opacity-20 dark:opacity-10 pointer-events-none"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-primary/80 dark:from-[#050c0a]/90 to-transparent pointer-events-none"></div>

      {/* Center Content */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex flex-col items-center text-center"
      >
        <div className="h-24 flex items-center justify-center mb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={listeningStatus}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-3"
            >
              <h2 className="font-serif text-3xl md:text-5xl text-white font-bold tracking-tight opacity-90 italic">
                {isRecording ? listeningStatus : "Recite any verse"}
              </h2>
              {isRecording && (
                <div className="flex items-center gap-2 px-3 py-1 bg-secondary/20 rounded-full border border-secondary/30">
                  <Activity className="w-3 h-3 text-secondary animate-pulse" />
                  <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">
                    {audioLevel > 50 ? "High Sensitivity" : audioLevel > 10 ? "Active" : "Quiet"}
                  </span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Elegant Recording Button */}
        <div className="relative group cursor-pointer" onClick={isRecording ? stopRecording : startRecording}>
          {/* Glow Effects */}
          <AnimatePresence>
            {isRecording && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ 
                  opacity: [0.2, 0.4 + (audioLevel / 100), 0.2], 
                  scale: [1, 1.1 + (audioLevel / 200), 1] 
                }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="absolute inset-0 bg-secondary blur-[60px] pointer-events-none"
              ></motion.div>
            )}
          </AnimatePresence>
          
          <div className="absolute -inset-4 border border-secondary/20 rounded-full"></div>
          
          {/* Main Button Body */}
          <button className={`relative w-40 h-40 md:w-56 md:h-56 rounded-full bg-gradient-to-br from-primary-container to-primary flex items-center justify-center shadow-[0_0_50px_rgba(233,195,73,0.15)] active:scale-95 transition-all ${isRecording ? 'scale-110' : ''}`}>
            <div className="absolute inset-2 border-2 border-secondary/30 rounded-full"></div>
            {isRecording ? (
              <Square className="text-secondary w-16 h-16 md:w-24 md:h-24 fill-current" />
            ) : (
              <Mic className="text-secondary w-16 h-16 md:w-24 md:h-24" strokeWidth={1.5} />
            )}
          </button>
        </div>

        <p className="mt-12 font-sans text-white/60 tracking-widest uppercase text-xs font-medium">
          {isRecording ? "Tap to stop recording" : "Listening for the word of Allah..."}
        </p>
      </motion.div>

      {/* Waveform Visualization */}
      <div className="absolute bottom-32 left-0 w-full h-24 flex items-end justify-center gap-1.5 px-12 opacity-60">
        {[...Array(32)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              height: isRecording 
                ? Math.max(8, (audioLevel * (Math.sin(i * 0.5) + 1.5)) * (0.5 + Math.random() * 0.5)) 
                : 8 
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="w-1.5 bg-secondary rounded-full"
            style={{ 
              opacity: isRecording ? Math.min(1, 0.3 + (audioLevel / 100)) : 0.2 
            }}
          ></motion.div>
        ))}
      </div>
    </div>
  );
};
