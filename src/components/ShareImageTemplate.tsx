import React from 'react';
import { SearchResult } from '../types';

interface ShareImageTemplateProps {
  result: SearchResult;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export const ShareImageTemplate: React.FC<ShareImageTemplateProps> = ({ result, containerRef }) => {
  return (
    <div 
      ref={containerRef}
      className="fixed -left-[2000px] top-0 w-[1080px] h-[1080px] bg-[#0B513D] flex flex-col items-center justify-center p-20 text-center overflow-hidden"
      style={{ 
        backgroundImage: 'radial-gradient(circle at center, #0B513D 0%, #052A20 100%)',
      }}
    >
      {/* Decorative Mashrabiya Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{ 
          backgroundImage: 'url("https://www.transparenttextures.com/patterns/arabesque.png")',
          backgroundSize: '400px'
        }}
      />

      {/* Decorative Border */}
      <div className="absolute inset-10 border-2 border-[#F27D26]/30 rounded-[40px] pointer-events-none" />
      <div className="absolute inset-12 border border-[#F27D26]/10 rounded-[32px] pointer-events-none" />

      {/* Content Container */}
      <div className="relative z-10 flex flex-col items-center gap-12 max-w-[800px]">
        {/* App Logo/Name */}
        <div className="flex flex-col items-center gap-2">
          <div className="w-16 h-16 bg-[#F27D26] rounded-2xl flex items-center justify-center shadow-lg shadow-black/20">
            <svg className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3L20 12L12 21L4 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
          <span className="text-[#F27D26] font-bold tracking-[0.3em] uppercase text-sm">As-Samaa</span>
        </div>

        {/* Arabic Text */}
        <div className="space-y-8">
          <p 
            className="font-arabic text-6xl leading-[1.6] text-white drop-shadow-md"
            dir="rtl"
          >
            {result.arabicText}
          </p>
          
          {/* Divider */}
          <div className="w-32 h-1 bg-[#F27D26]/50 mx-auto rounded-full" />

          {/* Translation/Reference */}
          <div className="space-y-4">
            <p className="text-white/80 font-serif italic text-2xl leading-relaxed">
              "{result.surahEnglishName}"
            </p>
            <p className="text-[#F27D26] font-bold tracking-widest uppercase text-lg">
              Surah {result.surahNumber} : Ayah {result.ayahNumber}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-12 border-t border-white/10 w-full">
          <p className="text-white/40 text-sm tracking-widest uppercase">
            Discovered via As-Samaa AI Quran Search
          </p>
        </div>
      </div>

      {/* Corner Accents */}
      <div className="absolute top-10 left-10 w-20 h-20 border-t-4 border-l-4 border-[#F27D26] rounded-tl-[40px]" />
      <div className="absolute top-10 right-10 w-20 h-20 border-t-4 border-r-4 border-[#F27D26] rounded-tr-[40px]" />
      <div className="absolute bottom-10 left-10 w-20 h-20 border-b-4 border-l-4 border-[#F27D26] rounded-bl-[40px]" />
      <div className="absolute bottom-10 right-10 w-20 h-20 border-b-4 border-r-4 border-[#F27D26] rounded-br-[40px]" />
    </div>
  );
};
