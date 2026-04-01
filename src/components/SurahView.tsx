import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, BookOpen, Share2, Copy, Check, Bookmark, ChevronUp, ChevronDown, Loader2 } from 'lucide-react';
import { SearchResult } from '../types';
import { ErrorMessage } from './ErrorMessage';
import { toPng } from 'html-to-image';
import { ShareImageTemplate } from './ShareImageTemplate';
import quranData from '../../../quran.json'

interface SurahViewProps {
  surahNumber: number;
  initialAyahNumber?: number | null;
  onBack: () => void;
  bookmarks: SearchResult[];
  onToggleBookmark: (result: SearchResult) => void;
}

interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean;
}

interface SurahData {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  ayahs: Ayah[];
}
export function normalizeArabic(text) {
  return text
    .replace(/[\u064B-\u065F\u0610-\u061A\u06D6-\u06ED]/g, "") // tashkeel
    .replace(/[\u200B-\u200D\uFEFF]/g, "") // invisible chars
    .replace(/ـ/g, "") // tatweel
    .replace(/ٰ/g, "") // remove dagger alif IMPORTANT
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}
//remove basmala from any ayah if it's not surah 1 or 9 using startsWith for better performance, since basmala is always at the beginning of the text if it exists. This is more efficient than using a regex for every ayah.

export function removeBasmala(text) {
  const bismillah = 'بسم ٱلله ٱلرحمن ٱلرحیم'; //بسم ٱلله ٱلرحمن ٱلرحیم'م
  const normalizedText = normalizeArabic(text);
  console.log(normalizedText);
  if (normalizedText.startsWith(bismillah)) {
    text = normalizedText.slice(bismillah.length).trim();
  }
    return text;
  }


export const SurahView: React.FC<SurahViewProps> = ({ 
  surahNumber, 
  initialAyahNumber,
  onBack, 
  bookmarks, 
  onToggleBookmark 
}) => {
  const [surah, setSurah] = React.useState<SurahData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [copiedId, setCopiedId] = React.useState<number | null>(null);
  const [jumpToAyah, setJumpToAyah] = React.useState('');
  const [activeAyah, setActiveAyah] = React.useState<number>(1);
  const [sharingResult, setSharingResult] = React.useState<SearchResult | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = React.useState(false);
  const shareContainerRef = React.useRef<HTMLDivElement>(null);
  const ayahRefs = React.useRef<{ [key: number]: HTMLDivElement | null }>({});

  React.useEffect(() => {
    if (loading || !surah) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Find the entry that is most visible or closest to the top
        const visibleEntries = entries.filter(e => e.isIntersecting);
        if (visibleEntries.length > 0) {
          // Sort by intersection ratio or position
          const mostVisible = visibleEntries.reduce((prev, curr) => 
            curr.intersectionRatio > prev.intersectionRatio ? curr : prev
          );
          const ayahNum = Number(mostVisible.target.getAttribute('data-ayah-num'));
          if (ayahNum && !isNaN(ayahNum)) {
            setActiveAyah(ayahNum);
          }
        }
      },
      { 
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0],
        rootMargin: '-20% 0px -20% 0px' 
      }
    );

    const currentRefs = ayahRefs.current;
    Object.values(currentRefs).forEach((ref) => {
      if (ref instanceof Element) observer.observe(ref);
    });

    return () => {
      Object.values(currentRefs).forEach((ref) => {
        if (ref instanceof Element) observer.unobserve(ref);
      });
    };
  }, [loading, surah]);

  const fetchSurah = React.useCallback(async () => {
  setLoading(true);
  setError(null);
  try {
    const chapter = quranData.chapters.find(ch => ch.surah_number === surahNumber);
    if (!chapter) throw new Error('Surah not found in local data.');

    const verses = quranData.verses.filter(v => v.surah === surahNumber);

    setSurah({
      number: chapter.surah_number,
      name: chapter.name_ar,
      englishName: chapter.name_en,
      englishNameTranslation: '',
      revelationType: '',
      numberOfAyahs: chapter.verses_count,
      ayahs: verses.map(v => ({
        number: v.global_id,
        text: v.text_ar,
        numberInSurah: v.ayah,
        juz: 0,
        manzil: 0,
        page: 0,
        ruku: 0,
        hizbQuarter: 0,
        sajda: false,
      })),
    });
  } catch (err) {
    setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
  } finally {
    setLoading(false);
  }
}, [surahNumber]);

  React.useEffect(() => {
    fetchSurah();
  }, [fetchSurah]);

  React.useEffect(() => {
    if (!loading && surah && initialAyahNumber) {
      const timer = setTimeout(() => {
        ayahRefs.current[initialAyahNumber]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [loading, surah, initialAyahNumber]);

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const ayahNum = parseInt(jumpToAyah, 10);
    if (ayahNum && surah && ayahNum >= 1 && ayahNum <= surah.numberOfAyahs) {
      ayahRefs.current[ayahNum]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setJumpToAyah('');
    }
  };

  const handleShare = async (ayah: Ayah) => {
    if (!surah) return;
    
    const result: SearchResult = {
      id: `${surah.number}:${ayah.numberInSurah}`,
      surahNumber: surah.number,
      ayahNumber: ayah.numberInSurah,
      surahName: surah.name,
      surahEnglishName: surah.englishName,
      arabicText: ayah.text,
      surahAyahCount: surah.numberOfAyahs
    };
    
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
          const file = new File([blob], `as-samaa-${surah.number}-${ayah.numberInSurah}.png`, { type: 'image/png' });
          
          if (navigator.share && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'As-Samaa Quran Verse',
              text: `Check out this verse from Surah ${surah.englishName} (${surah.number}:${ayah.numberInSurah})`,
              files: [file],
            });
          } else {
            // Fallback: Download the image
            const link = document.createElement('a');
            link.download = `as-samaa-${surah.number}-${ayah.numberInSurah}.png`;
            link.href = dataUrl;
            link.click();
          }
        } catch (error) {
          console.error('Error generating or sharing image:', error);
          
          // Final fallback to text sharing
          const shareText = `${ayah.text}\n\n— Surah ${surah.englishName} (${surah.number}:${ayah.numberInSurah})`;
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

  const handleCopy = async (ayah: Ayah) => {
    const textToCopy = `${ayah.text}\n\n— Surah ${surah?.englishName} (${surah?.number}:${ayah.numberInSurah})`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(ayah.number);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  if (loading) {
    return (
      <div className="pt-28 pb-32 px-6 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-primary/10 rounded-full"></div>
          <div className="absolute inset-0 w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="mt-4 text-primary font-serif italic">Loading Surah...</p>
      </div>
    );
  }

  if (error || !surah) {
    return (
      <ErrorMessage 
        error={error || 'Surah not found'}
        type="network"
        onRetry={fetchSurah}
        onClose={onBack}
      />
    );
  }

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

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-10"
      >
        <header className="flex flex-col gap-6">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-primary/60 hover:text-primary transition-colors text-xs font-bold uppercase tracking-widest"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to results
          </button>

          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-4">
              <h2 className="font-serif text-4xl text-primary font-bold tracking-tight">{surah.englishName}</h2>
              <span className="font-arabic text-3xl text-secondary">{surah.name}</span>
            </div>
            <p className="text-on-surface-variant text-sm font-medium tracking-widest uppercase">
              {surah.englishNameTranslation} • {surah.numberOfAyahs} Ayahs • {surah.revelationType}
            </p>
          </div>

          <form onSubmit={handleJump} className="flex justify-center mt-4">
            <div className="relative w-full max-w-[200px]">
              <input 
                type="number"
                min="1"
                max={surah.numberOfAyahs}
                placeholder={`Jump to Ayah (1-${surah.numberOfAyahs})`}
                value={jumpToAyah}
                onChange={(e) => setJumpToAyah(e.target.value)}
                className="w-full bg-surface border border-primary-container/10 rounded-full py-2 px-4 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-center"
              />
            </div>
          </form>

          {surah.number !== 1 && surah.number !== 9 && (
            <div className="text-center py-8">
              <p className="font-arabic text-3xl text-primary">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
            </div>
          )}
        </header>

        <div className="space-y-12">
          {surah.ayahs.map((ayah) => {
            // Remove Bismillah from any ayah if it's not Surah 1 or 9
            let text = ayah.text;
            if (surah.number !== 1 && surah.number !== 9 && ayah.numberInSurah === 1) {
            text = removeBasmala(text);
            }

            const isBookmarked = bookmarks.some(b => b.surahNumber === surah.number && b.ayahNumber === ayah.numberInSurah);

            const isActive = ayah.numberInSurah === activeAyah;

            return (
              <div 
                key={ayah.number} 
                ref={el => ayahRefs.current[ayah.numberInSurah] = el}
                data-ayah-num={ayah.numberInSurah}
                className={`relative group scroll-mt-32 p-4 -mx-4 rounded-2xl transition-all duration-500 ${
                  isActive 
                    ? 'bg-primary/5 shadow-[inset_0_0_0_1px_rgba(11,81,61,0.1)]' 
                    : isBookmarked 
                      ? 'bg-secondary/5 dark:bg-secondary/10' 
                      : 'hover:bg-primary/5'
                }`}
              >
                <div className={`absolute -left-4 top-0 bottom-0 w-1 transition-all duration-500 ${
                  isActive 
                    ? 'bg-primary scale-y-100' 
                    : isBookmarked 
                      ? 'bg-secondary scale-y-100' 
                      : 'bg-primary/5 group-hover:bg-primary/20 scale-y-0 group-hover:scale-y-100'
                }`}></div>
                
                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="w-8 h-8 rounded-full bg-primary/5 flex items-center justify-center text-[10px] font-bold text-primary/40 border border-primary/10">
                      {ayah.numberInSurah}
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onToggleBookmark({
                          id: `${surah.number}:${ayah.numberInSurah}`,
                          surahNumber: surah.number,
                          ayahNumber: ayah.numberInSurah,
                          surahName: surah.name,
                          surahEnglishName: surah.englishName,
                          arabicText: ayah.text,
                          surahAyahCount: surah.numberOfAyahs
                        })}
                        className={`w-8 h-8 flex items-center justify-center rounded-full transition-all ${
                          isBookmarked ? 'bg-secondary text-primary' : 'bg-primary/5 text-primary hover:bg-primary hover:text-white'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                      <button 
                        onClick={() => handleCopy(ayah)}
                        className={`w-8 h-8 flex items-center justify-center rounded-full transition-all ${
                          copiedId === ayah.number ? 'bg-green-500 text-white' : 'bg-primary/5 text-primary hover:bg-primary hover:text-white'
                        }`}
                      >
                        {copiedId === ayah.number ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                      <button 
                        onClick={() => handleShare(ayah)}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all"
                        title="Share Verse as Image"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="font-arabic text-3xl md:text-4xl leading-[2] text-primary text-right dir-rtl">
                    {text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Floating Ayah Navigation */}
      <div className="fixed bottom-28 left-0 right-0 z-40 pointer-events-none px-6">
        <div className="max-w-4xl mx-auto flex justify-end">
          <div className="flex flex-col gap-2 pointer-events-auto">
            <button 
              onClick={() => {
                const next = activeAyah - 1;
                if (next >= 1) {
                  setActiveAyah(next);
                  ayahRefs.current[next]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              disabled={activeAyah <= 1}
              className="w-12 h-12 bg-surface/80 backdrop-blur-md border border-primary-container/10 rounded-full flex items-center justify-center text-primary shadow-lg hover:bg-primary hover:text-white transition-all disabled:opacity-30 disabled:hover:bg-surface/80 disabled:hover:text-primary"
            >
              <ChevronUp className="w-6 h-6" />
            </button>
            <div className="bg-primary text-white text-[10px] font-bold w-12 h-6 flex items-center justify-center rounded-full shadow-md">
              {activeAyah} / {surah.numberOfAyahs}
            </div>
            <button 
              onClick={() => {
                const next = activeAyah + 1;
                if (next <= surah.numberOfAyahs) {
                  setActiveAyah(next);
                  ayahRefs.current[next]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              disabled={activeAyah >= surah.numberOfAyahs}
              className="w-12 h-12 bg-surface/80 backdrop-blur-md border border-primary-container/10 rounded-full flex items-center justify-center text-primary shadow-lg hover:bg-primary hover:text-white transition-all disabled:opacity-30 disabled:hover:bg-surface/80 disabled:hover:text-primary"
            >
              <ChevronDown className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
