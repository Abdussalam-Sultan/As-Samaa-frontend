import React from 'react';
import { motion } from 'motion/react';
import { Search, BookOpen, Sparkles } from 'lucide-react';
import { ErrorMessage } from './ErrorMessage';
import quranData from '../data/quran.json';

interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

interface QuranBrowserProps {
  onSelectSurah: (surahNumber: number, ayahNumber?: number) => void;
}
const LOCAL_SURAHS = quranData.chapters.map(ch => ({
  number: ch.surah_number,
  name: ch.name_ar,
  englishName: ch.name_en,
  englishNameTranslation: '',
  numberOfAyahs: ch.verses_count,
  revelationType: '',
}));


export const QuranBrowser: React.FC<QuranBrowserProps> = ({ onSelectSurah }) => {
  const [surahs, setSurahs] = React.useState<Surah[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');

  React.useEffect(() => {
  setSurahs(LOCAL_SURAHS);
  setLoading(false);
}, []);

  const filteredSurahs = React.useMemo(() => {
    if (!searchQuery.trim()) return surahs;
    const query = searchQuery.toLowerCase().trim();
    
    // Handle Surah:Ayah format (e.g., "2:255")
    if (query.includes(':')) {
      const [sNum, aNum] = query.split(':');
      const surahNum = parseInt(sNum, 10);
      const ayahNum = parseInt(aNum, 10);
      
      if (!isNaN(surahNum)) {
        return surahs.filter(s => s.number === surahNum).map(s => ({
          ...s,
          targetAyah: !isNaN(ayahNum) ? ayahNum : undefined
        }));
      }
    }

    return surahs.filter(s => 
      s.englishName.toLowerCase().includes(query) || 
      s.name.includes(query) ||
      s.number.toString() === query
    );
  }, [surahs, searchQuery]);

  if (loading) {
    return (
      <div className="pt-28 pb-32 px-6 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-primary/10 rounded-full"></div>
          <div className="absolute inset-0 w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="mt-4 text-primary font-serif italic">Opening the Quran...</p>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorMessage 
        error={error}
        type="network"
        onRetry={() => window.location.reload()}
        onClose={() => setError(null)}
      />
    );
  }

  return (
    <div className="pt-28 pb-32 px-6 max-w-4xl mx-auto w-full">
      <motion.section 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6"
      >
        <div className="space-y-2">
          <h2 className="font-serif text-3xl md:text-4xl text-primary font-bold tracking-tight">The Holy Quran</h2>
          <p className="text-on-surface-variant text-sm font-medium tracking-wide">
            Browse and explore all 114 Surahs
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-surface rounded-full shadow-sm border border-primary-container/5">
          <Sparkles className="text-secondary w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
            114 Surahs
          </span>
        </div>
      </motion.section>

      <div className="mb-8 relative">
        <div className="relative group">
          <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
            <Search className={`w-4 h-4 transition-colors ${searchQuery ? 'text-primary' : 'text-on-surface-variant/40'}`} />
          </div>
          <input 
            type="text"
            placeholder="Search by Surah name or number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface border border-primary-container/10 rounded-2xl py-4 pl-14 pr-12 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all placeholder:text-on-surface-variant/30"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredSurahs.map((surah, index) => (
          <motion.button
            key={surah.number}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index * 0.02, 0.5) }}
            onClick={() => onSelectSurah(surah.number, (surah as any).targetAyah)}
            className="group relative flex items-center gap-4 p-5 bg-surface rounded-2xl border border-primary-container/5 hover:border-primary/20 hover:shadow-lg transition-all text-left overflow-hidden"
          >
            <div className="absolute inset-0 opacity-[0.02] pointer-events-none mashrabiya-overlay"></div>
            
            <div className="relative z-10 w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary font-serif font-bold group-hover:bg-primary group-hover:text-white transition-colors">
              {surah.number}
            </div>
            
            <div className="relative z-10 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif font-bold text-primary truncate">{surah.englishName}</h3>
                <span className="font-arabic text-secondary text-lg">{surah.name}</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/60">
                <span>{surah.numberOfAyahs} Ayahs</span>
                <span className="w-1 h-1 rounded-full bg-primary/20"></span>
                <span>{surah.revelationType}</span>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {filteredSurahs.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-on-surface-variant italic">No Surahs found matching "{searchQuery}"</p>
        </div>
      )}
    </div>
  );
};
