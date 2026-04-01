import React from 'react';
import { Mic, History, Settings, Book } from 'lucide-react';
import { Screen } from '../types';

interface BottomNavBarProps {
  currentScreen: Screen;
  previousScreen: Screen;
  onScreenChange: (screen: Screen) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ currentScreen, previousScreen, onScreenChange }) => {
  const isTabActive = (tab: Screen) => {
    if (currentScreen === tab) return true;
    if (currentScreen === 'surah' && previousScreen === tab) return true;
    if (tab === 'search' && currentScreen === 'results') return true;
    if (tab === 'search' && currentScreen === 'surah' && previousScreen === 'results') return true;
    return false;
  };

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center py-6 px-8 bg-surface/80 backdrop-blur-[24px] rounded-t-[3rem] border-t border-primary-container/10 shadow-[0_-10px_30px_rgba(6,78,59,0.08)]">
      {/* History Tab */}
      <button 
        onClick={() => onScreenChange('history')}
        className={`flex flex-col items-center justify-center transition-colors active:scale-90 duration-200 ease-in-out ${
          isTabActive('history') ? 'text-primary' : 'text-primary/50'
        }`}
      >
        <History className="w-6 h-6" />
      </button>

      {/* Quran Tab */}
      <button 
        onClick={() => onScreenChange('quran')}
        className={`flex flex-col items-center justify-center transition-colors active:scale-90 duration-200 ease-in-out ${
          isTabActive('quran') ? 'text-primary' : 'text-primary/50'
        }`}
      >
        <Book className="w-6 h-6" />
      </button>

      {/* Search Tab */}
      <button 
        onClick={() => onScreenChange('search')}
        className={`flex flex-col items-center justify-center transition-all duration-200 ease-in-out ${
          isTabActive('search')
            ? 'text-primary scale-110' 
            : 'text-primary/50'
        }`}
      >
        <Mic className="w-6 h-6" />
      </button>

      {/* Settings Tab */}
      <button 
        onClick={() => onScreenChange('settings')}
        className={`flex flex-col items-center justify-center transition-colors active:scale-90 duration-200 ease-in-out ${
          isTabActive('settings') ? 'text-primary' : 'text-primary/50'
        }`}
      >
        <Settings className="w-6 h-6" />
      </button>
    </nav>
  );
};
