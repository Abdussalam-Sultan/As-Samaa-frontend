import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Share2, Sparkles, BarChart2, Copy, Check, Bookmark, Filter, X, BookOpen, Download, Loader2 } from 'lucide-react';
import { SearchResult } from '../types';
import { toPng } from 'html-to-image';
import { ShareImageTemplate } from './ShareImageTemplate';


interface SearchResultsProps {
  results: SearchResult[];
  query: string;
  bookmarks: SearchResult[];
  onToggleBookmark: (result: SearchResult) => void;
  onSelectSurah: (surahNumber: number, ayahNumber?: number) => void;
  activeSurah?: number | null;
  activeAyah?: number | null;
}

export const SearchResults: React.FC<SearchResultsProps> = ({ 
  results, 
  query, 
  bookmarks, 
  onToggleBookmark, 
  onSelectSurah,
  activeSurah,
  activeAyah
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [filterText, setFilterText] = React.useState('');
  const [sharingResult, setSharingResult] = React.useState<SearchResult | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = React.useState(false);
  const shareContainerRef = React.useRef<HTMLDivElement>(null);

  const filteredResults = React.useMemo(() => {
    if (!filterText.trim()) return results;
    const search = filterText.toLowerCase().trim();
    return results.filter(r => 
      r.surahEnglishName.toLowerCase().includes(search) || 
      r.ayahNumber.toString() === search ||
      `ayah ${r.ayahNumber}`.includes(search)
    );
  }, [results, filterText]);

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
    setSharingResult(result);
    setIsGeneratingImage(true);
    
    // Small delay to ensure the template is rendered
    setTimeout(async () => {
      if (shareContainerRef.current) {
        try {
          const dataUrl = await toPng(shareContainerRef.current, {
            quality: 0.95,
            pixelRatio: 2,
          });
          
          const blob = await (await fetch(dataUrl)).blob();
          const file = new File([blob], `as-samaa-${result.surahNumber}-${result.ayahNumber}.png`, { type: 'image/png' });
          
          if (navigator.share && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'As-Samaa Quran Verse',
              text: `Check out this verse from Surah ${result.surahEnglishName} (${result.surahNumber}:${result.ayahNumber})`,
              files: [file],
            });
          } else {
            // Fallback: Download the image
            const link = document.createElement('a');
            link.download = `as-samaa-${result.surahNumber}-${result.ayahNumber}.png`;
            link.href = dataUrl;
            link.click();
          }
        } catch (error) {
          console.error('Error generating or sharing image:', error);
          
          // Final fallback to text sharing
          const shareText = `${result.arabicText}\n\n— Surah ${result.surahEnglishName} (${result.surahNumber}:${result.ayahNumber})`;
          if (navigator.share) {
            await navigator.share({
              title: 'As-Samaa Quran Search',
              text: shareText,
              url: window.location.origin,
            });
          }
        } finally {
          setIsGeneratingImage(false);
          setSharingResult(null);
        }
      }
    }, 100);
  };

  return (
    <div className="pt-28 pb-32 px-6 max-w-4xl mx-auto w-full">
      {/* Hidden Share Template */}
      {sharingResult && (
        <ShareImageTemplate result={sharingResult} containerRef={shareContainerRef} />
      )}

      {/* Loading Overlay for Image Generation */}
      <AnimatePresence>
        {isGeneratingImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
          >
            <div className="bg-surface rounded-3xl p-8 flex flex-col items-center gap-4 shadow-2xl">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-primary font-serif italic">Creating beautiful verse image...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Context Header */}
      <motion.section 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="mb-10 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6"
      >
        <div className="space-y-2">
          <h2 className="font-serif text-3xl md:text-4xl text-primary font-bold tracking-tight">Search Results</h2>
          <p className="text-on-surface-variant text-sm font-medium tracking-wide">
            Showing linguistic matches for <span className="text-primary font-arabic text-xl italic">{query}</span>
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-surface rounded-full shadow-sm border border-primary-container/5">
          <Sparkles className="text-secondary w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
            {results.length} matches found
          </span>
        </div>
      </motion.section>

      {/* Filter Bar */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 relative"
      >
        <div className="relative group">
          <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
            <Filter className={`w-4 h-4 transition-colors ${filterText ? 'text-primary' : 'text-on-surface-variant/40'}`} />
          </div>
          <input 
            type="text"
            placeholder="Filter by Surah name or Ayah number..."
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            className="w-full bg-surface border border-primary-container/10 rounded-2xl py-4 pl-14 pr-12 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all placeholder:text-on-surface-variant/30"
          />
          {filterText && (
            <button 
              onClick={() => setFilterText('')}
              className="absolute inset-y-0 right-4 flex items-center text-on-surface-variant/40 hover:text-primary transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {filterText && (
          <div className="mt-2 px-4 flex justify-between items-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary/40">
              Showing {filteredResults.length} of {results.length} results
            </span>
          </div>
        )}
      </motion.div>

      {/* Results List */}
      <div className="grid grid-cols-1 gap-8">
        {filteredResults.length > 0 ? (
          filteredResults.map((result, index) => {
            const isActive = result.surahNumber === activeSurah && result.ayahNumber === activeAyah;
            
            return (
              <motion.article 
                key={result.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`group relative overflow-hidden bg-surface rounded-xl p-8 transition-all duration-500 hover:shadow-[0_20px_40px_rgba(11,81,61,0.06)] border ${
                  isActive 
                    ? 'border-secondary shadow-[0_0_30px_rgba(242,125,38,0.1)]' 
                    : 'border-transparent hover:border-primary-container/10'
                }`}
              >
                {/* Active Indicator */}
                {isActive && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-secondary z-20"></div>
                )}
                
                {/* Texture Overlay */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none mashrabiya-overlay"></div>
            
            <div className="relative z-10 flex flex-col gap-6">
              <header className="flex justify-between items-start">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-primary font-bold text-2xl">{result.surahEnglishName}</span>
                    <span className="font-arabic text-xl text-secondary opacity-80">{result.surahName}</span>
                  </div>
                  <span className="text-xs font-bold tracking-[0.2em] text-on-surface-variant uppercase">
                    Surah {result.surahNumber} • Ayah {result.ayahNumber} of {result.surahAyahCount}
                  </span>
                </div>
                {result.matchPercentage !== undefined && (
                  <div className="bg-secondary/20 text-primary px-4 py-1.5 rounded-full text-xs font-bold shadow-sm flex items-center gap-2">
                    <BarChart2 className="w-4 h-4" />
                    {result.matchPercentage} MATCH
                  </div>
                )}
              </header>

              <div className="arabic-text py-6 px-4 bg-primary/5 rounded-xl border border-primary-container/5">
                <p className="font-arabic text-4xl md:text-5xl leading-[2] text-primary text-right dir-rtl">
                  {result.arabicText}
                </p>
              </div>

              <footer className="flex items-center justify-between pt-4 border-t border-primary-container/5">
                <button 
                  onClick={() => onSelectSurah(result.surahNumber, result.ayahNumber)}
                  className="flex items-center gap-2 text-primary/60 hover:text-primary transition-colors text-xs font-bold uppercase tracking-widest"
                >
                  <BookOpen className="w-4 h-4" />
                  View Surah
                </button>
                <div className="flex gap-2">
                  <button 
                    onClick={() => onToggleBookmark(result)}
                    className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${
                      bookmarks.some(b => b.surahNumber === result.surahNumber && b.ayahNumber === result.ayahNumber)
                        ? 'bg-secondary text-primary' 
                        : 'bg-primary/5 text-primary hover:bg-primary hover:text-white'
                    }`}
                    title="Bookmark Verse"
                  >
                    <Bookmark className={`w-5 h-5 ${bookmarks.some(b => b.surahNumber === result.surahNumber && b.ayahNumber === result.ayahNumber) ? 'fill-current' : ''}`} />
                  </button>
                  <button 
                    onClick={() => handleCopy(result)}
                    className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${
                      copiedId === result.id 
                        ? 'bg-green-500 text-white' 
                        : 'bg-primary/5 text-primary hover:bg-primary hover:text-white'
                    }`}
                    title="Copy Verse"
                  >
                    {copiedId === result.id ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </button>
                  <button 
                    onClick={() => handleShare(result)}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all"
                    title="Share Verse"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </footer>
            </div>
          </motion.article>
            );
          })
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-20 text-center space-y-4"
          >
            <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <Filter className="w-8 h-8 text-primary/20" />
            </div>
            <h3 className="font-serif text-2xl text-primary font-bold">No matches in current results</h3>
            <p className="text-on-surface-variant text-sm max-w-xs mx-auto">
              Try adjusting your filter or search for something else.
            </p>
            <button 
              onClick={() => setFilterText('')}
              className="text-xs font-bold uppercase tracking-widest text-primary hover:underline"
            >
              Clear Filter
            </button>
          </motion.div>
        )}
      </div>

      {/* Suggested Content */}
      <motion.section 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mt-20 text-center"
      >
        <div className="p-12 rounded-xl bg-primary relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary to-transparent opacity-50"></div>
          <div className="relative z-10">
            <h3 className="font-serif text-2xl text-white mb-4 italic">Continue your journey...</h3>
            <p className="text-white/70 text-sm max-w-md mx-auto mb-8 font-light">
              Explore themed collections of verses focusing on Tawhid and sincerity.
            </p>
            <button className="px-8 py-3 bg-secondary text-primary rounded-full font-bold text-sm tracking-widest uppercase hover:scale-105 transition-transform">
              Browse Collections
            </button>
          </div>
          <img 
            className="absolute -right-10 -bottom-10 w-48 opacity-20 grayscale group-hover:rotate-12 transition-transform duration-700" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuD8X-ql_85LEnk1sk8b3ADUZd913h4694bBOoYBgsXWHnnpVDVi4StC6hLkv9WaKauxpIj2irbJPaDfxlZ6koDQdx0vln5Xx42PgwUoNGXmXAh_IpnAqlvciMunWzNAejwR6DMjBfV2fd2kRW4IQ1djW4lqwM1H67u730niGC7D8vppxE5srArqoFB7CQ2Q6fqkuboOWg5np-aEr_nmePoktajVyu02u10JBPEyPSgj4ej6__KdpZMJ7w1GbppAQS7-IDNTbQZOnizZ" 
            alt="Calligraphy"
            referrerPolicy="no-referrer"
          />
        </div>
      </motion.section>
    </div>
  );
};
