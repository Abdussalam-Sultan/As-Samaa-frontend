import React from 'react';
import { motion } from 'motion/react';
import { Clock, ChevronRight, Mic, Trash2, Bookmark, Share2, Copy, Check, BookOpen } from 'lucide-react';
import { HistoryItem, SearchResult } from '../types';

interface HistoryProps {
  historyItems: HistoryItem[];
  bookmarkItems: SearchResult[];
  onSelectItem: (item: HistoryItem) => void;
  onClearHistory: () => void;
  onDeleteHistoryItem: (id: string) => void;
  onToggleBookmark: (item: SearchResult) => void;
  onSelectSurah: (surahNumber: number, ayahNumber?: number) => void;
}

export const History: React.FC<HistoryProps> = ({ 
  historyItems, 
  bookmarkItems, 
  onSelectItem, 
  onClearHistory,
  onDeleteHistoryItem,
  onToggleBookmark,
  onSelectSurah 
}) => {
  const [activeTab, setActiveTab] = React.useState<'recent' | 'saved'>('recent');
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  };

  const handleCopy = async (result: SearchResult) => {
    const textToCopy = `${result.arabicText}\n\n— Surah ${result.surahEnglishName} (${result.surahNumber}:${result.ayahNumber})`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(result.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleShare = async (result: SearchResult) => {
    const shareText = `${result.arabicText}\n\n— Surah ${result.surahEnglishName} (${result.surahNumber}:${result.ayahNumber})`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'As-Samaa Quran Search',
          text: shareText,
          url: window.location.origin,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        console.error('Error sharing:', error);
      }
    }
  };

  return (
    <div className="pt-28 pb-32 px-6 max-w-2xl mx-auto w-full">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <header className="flex flex-col gap-6">
          <div className="flex justify-between items-end">
            <div className="text-center md:text-left">
              <h2 className="font-serif text-3xl text-primary font-bold tracking-tight">Archive</h2>
              <p className="text-on-surface-variant text-sm mt-1">Your journey through the word of Allah</p>
            </div>
            {activeTab === 'recent' && historyItems.length > 0 && (
              <button 
                onClick={onClearHistory}
                className="flex items-center gap-2 text-red-500 hover:text-red-400 transition-colors text-xs font-bold uppercase tracking-widest px-4 py-2 bg-red-500/10 rounded-full"
              >
                <Trash2 className="w-4 h-4" />
                Clear
              </button>
            )}
          </div>

          {/* Tab Switcher */}
          <div className="flex p-1 bg-primary/5 rounded-2xl border border-primary-container/5">
            <button 
              onClick={() => setActiveTab('recent')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                activeTab === 'recent' 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                  : 'text-primary/40 hover:text-primary'
              }`}
            >
              <Clock className="w-4 h-4" />
              Recent
            </button>
            <button 
              onClick={() => setActiveTab('saved')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                activeTab === 'saved' 
                  ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                  : 'text-primary/40 hover:text-primary'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              Saved
            </button>
          </div>
        </header>

        <div className="space-y-4">
          {activeTab === 'recent' ? (
            historyItems.length === 0 ? (
              <div className="bg-surface rounded-2xl p-12 text-center border border-primary-container/5 shadow-sm space-y-4">
                <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto text-primary/20">
                  <Clock className="w-8 h-8" />
                </div>
                <p className="text-on-surface-variant font-medium">No search history yet.</p>
                <p className="text-xs text-on-surface-variant/60">Your voice searches will appear here.</p>
              </div>
            ) : (
              historyItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => onSelectItem(item)}
                  className="group bg-surface rounded-2xl p-5 border border-primary-container/5 shadow-sm hover:shadow-md hover:border-primary-container/10 transition-all cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                      <Mic className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-arabic text-primary font-bold text-xl italic truncate">
                        {item.query}
                      </span>
                      <span className="text-[10px] font-bold tracking-widest text-on-surface-variant/60 uppercase mt-1 truncate">
                        {formatDate(item.timestamp)} • {item.results.length} matches
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteHistoryItem(item.id);
                      }}
                      className="w-10 h-10 flex items-center justify-center rounded-xl text-red-500 hover:bg-red-500/10 transition-colors"
                      title="Delete Search"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <ChevronRight className="w-5 h-5 text-primary/20 group-hover:text-primary transition-colors" />
                  </div>
                </motion.div>
              ))
            )
          ) : (
            bookmarkItems.length === 0 ? (
              <div className="bg-surface rounded-2xl p-12 text-center border border-primary-container/5 shadow-sm space-y-4">
                <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto text-primary/20">
                  <Bookmark className="w-8 h-8" />
                </div>
                <p className="text-on-surface-variant font-medium">No bookmarks yet.</p>
                <p className="text-xs text-on-surface-variant/60">Verses you bookmark will appear here.</p>
              </div>
            ) : (
              bookmarkItems.map((item, index) => (
                <motion.article 
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="group relative overflow-hidden bg-surface rounded-2xl p-6 border border-primary-container/5 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="absolute inset-0 opacity-[0.02] pointer-events-none mashrabiya-overlay"></div>
                  
                  <div className="relative z-10 space-y-4">
                    <header className="flex justify-between items-start">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-3">
                          <span className="font-serif text-primary font-bold text-xl">{item.surahEnglishName}</span>
                          <span className="font-arabic text-lg text-secondary opacity-80">{item.surahName}</span>
                        </div>
                        <span className="text-[10px] font-bold tracking-[0.2em] text-on-surface-variant uppercase">
                          Surah {item.surahNumber} • Ayah {item.ayahNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        {item.matchPercentage !== undefined && (
                          <div className="bg-secondary/20 text-primary px-3 py-1 rounded-full text-[10px] font-bold shadow-sm">
                            {item.matchPercentage} MATCH
                          </div>
                        )}
                        <button 
                          onClick={() => onToggleBookmark(item)}
                          className="text-red-500 hover:text-red-600 transition-colors"
                          title="Delete Bookmark"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </header>

                    <div className="arabic-text py-4 px-4 bg-primary/5 rounded-xl border border-primary-container/5">
                      <p className="font-arabic text-2xl md:text-3xl leading-[1.8] text-primary text-right dir-rtl">
                        {item.arabicText}
                      </p>
                    </div>

                    <footer className="flex items-center justify-between pt-2">
                      <button 
                        onClick={() => onSelectSurah(item.surahNumber, item.ayahNumber)}
                        className="flex items-center gap-2 text-primary/60 hover:text-primary transition-colors text-[10px] font-bold uppercase tracking-widest"
                      >
                        <BookOpen className="w-3 h-3" />
                        View Surah
                      </button>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleCopy(item)}
                          className={`w-8 h-8 flex items-center justify-center rounded-full transition-all ${
                            copiedId === item.id 
                              ? 'bg-green-500 text-white' 
                              : 'bg-primary/5 text-primary hover:bg-primary hover:text-white'
                          }`}
                          title="Copy Verse"
                        >
                          {copiedId === item.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </button>
                        <button 
                          onClick={() => handleShare(item)}
                          className="w-8 h-8 flex items-center justify-center rounded-full bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all"
                          title="Share Verse"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </footer>
                  </div>
                </motion.article>
              ))
            )
          )}
        </div>

        {((activeTab === 'recent' && historyItems.length > 0) || (activeTab === 'saved' && bookmarkItems.length > 0)) && (
          <div className="text-center pt-4">
            <p className="text-[10px] text-on-surface-variant/40 uppercase tracking-widest font-bold">
              Showing {activeTab === 'recent' ? historyItems.length : bookmarkItems.length} {activeTab === 'recent' ? 'recent searches' : 'saved verses'}
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
};
