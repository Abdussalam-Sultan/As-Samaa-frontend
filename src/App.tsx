import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Layout } from "./components/Layout";
import { VoiceSearch } from "./components/VoiceSearch";
import { SearchResults } from "./components/SearchResults";
import { BottomNavBar } from "./components/BottomNavBar";
import { AudioPlayer } from "./components/AudioPlayer";
import { Settings } from "./components/Settings";
import { History } from "./components/History";
import { removeBasmala, SurahView } from "./components/SurahView";
import { QuranBrowser } from "./components/QuranBrowser";
import { PrivacyPolicy } from "./components/PrivacyPolicy";
import { ErrorMessage, ErrorType } from "./components/ErrorMessage";
import { Screen, BackendSearchResult, SearchResult, HistoryItem } from "./types";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("search");
  const [previousScreen, setPreviousScreen] = useState<Screen>("search");
  const [isSearching, setIsSearching] = useState(false);
  const [currentSurahNumber, setCurrentSurahNumber] = useState<number | null>(null);
  const [currentAyahNumber, setCurrentAyahNumber] = useState<number | null>(null);

  const [results, setResults] = useState<SearchResult[]>([]);
  const [queryText, setQueryText] = useState("");
  const [audioUrl, setAudioUrl] = useState<string>("");
  const [isAudioPlayerVisible, setIsAudioPlayerVisible] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [bookmarks, setBookmarks] = useState<SearchResult[]>([]);
  const [maxResults, setMaxResults] = useState<number>(() => {
    const saved = localStorage.getItem("as-samaa-max-results");
    if (saved) {
      const parsed = parseInt(saved, 10);
      return isNaN(parsed) ? 10 : parsed;
    }
    return 10;
  });
  const [error, setError] = useState<{ message: string; type: ErrorType } | null>(null);
  const [lastAudioBlob, setLastAudioBlob] = useState<Blob | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("as-samaa-theme");
    return saved ? saved === "dark" : false;
  });
  const [arabicFont, setArabicFont] = useState(() => {
    return localStorage.getItem("as-samaa-arabic-font") || "Noto Naskh Arabic";
  });

  // Apply theme to document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("as-samaa-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("as-samaa-theme", "light");
    }
  }, [isDarkMode]);

  // Apply font to document
  useEffect(() => {
    const fontValue = `"${arabicFont}", "Noto Naskh Arabic", serif`;
    console.log(`Setting Arabic font to: ${fontValue}`);
    
    // 1. Set CSS variable
    document.documentElement.style.setProperty('--font-arabic-family', fontValue);
    
    // 2. Inject/Update style tag for maximum priority
    const styleId = 'arabic-font-style';
    let styleTag = document.getElementById(styleId) as HTMLStyleElement;
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = styleId;
      document.head.appendChild(styleTag);
    }
    styleTag.innerHTML = `
      .font-arabic, .arabic-text {
        font-family: ${fontValue} !important;
      }
    `;
    
    localStorage.setItem("as-samaa-arabic-font", arabicFont);
  }, [arabicFont]);

  // Load history and bookmarks from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem("as-samaa-history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse saved history", e);
      }
    }

    const savedBookmarks = localStorage.getItem("as-samaa-bookmarks");
    if (savedBookmarks) {
      try {
        setBookmarks(JSON.parse(savedBookmarks));
      } catch (e) {
        console.error("Failed to parse saved bookmarks", e);
      }
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("as-samaa-history", JSON.stringify(history));
  }, [history]);

  // Save bookmarks to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("as-samaa-bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Save maxResults to localStorage whenever it changes
  useEffect(() => {
    if (typeof maxResults === 'number' && !isNaN(maxResults)) {
      localStorage.setItem("as-samaa-max-results", maxResults.toString());
    }
  }, [maxResults]);

  const handleSearch = async (audioBlob: Blob) => {
    setIsSearching(true);
    setError(null);
    setLastAudioBlob(audioBlob);

    // show audio playback
    const url = URL.createObjectURL(audioBlob);
    setAudioUrl(url);
    setIsAudioPlayerVisible(true);

    try {
      const formData = new FormData();
      formData.append("audio", audioBlob, "recitation.webm");
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

      const res = await fetch(`${API_URL}/api/search`, {
      method: "POST",
      body: formData,
      }).catch(err => {
        throw { message: "Could not connect to the search server. Please check your internet connection.", type: "network" as ErrorType };
      });

      if (!res.ok) {
        if (res.status === 404) {
          throw { message: "The search service is currently unavailable. Please try again later.", type: "search" as ErrorType };
        }
        if (res.status === 413) {
          throw { message: "The audio file is too large. Please try a shorter recitation.", type: "search" as ErrorType };
        }
        throw { message: `Server returned ${res.status}: ${res.statusText}`, type: "general" as ErrorType };
      }

      const data: BackendSearchResult[] = await res.json();

      if (!data || data.length === 0) {
        throw { message: "We couldn't find any matches for your recitation. Please try again with a clearer recording.", type: "search" as ErrorType };
      }

      // Apply max results limit
      const limitedData = data.slice(0, maxResults);

      // convert backend results into frontend results format
      const converted: SearchResult[] = limitedData.map((item, index) => {
        // Strip Bismillah if it's not Surah 1
        let text = item.text;
        if (item.surah !== 1) {
          text = removeBasmala(text);
        }

        return {
          id: String(index + 1),
          surahName: item.surahName,
          surahEnglishName: item.surahEnglishName,
          surahNumber: item.surah,
          ayahNumber: item.ayah,
          arabicText: text,
          surahAyahCount: item.surahAyahCount,
          matchPercentage: item.matchPercentage,
        };
      });

      const query = data.length > 0 ? data[0].query : "No matches found";
      setQueryText(query);
      setResults(converted);

      // Add to history
      if (data.length > 0) {
        const newHistoryItem: HistoryItem = {
          id: crypto.randomUUID(),
          query,
          timestamp: Date.now(),
          results: converted,
          audioUrl: url,
        };
        setHistory(prev => [newHistoryItem, ...prev]);
      }

      setCurrentScreen("results");
    } catch (err: any) {
      console.error("Search failed:", err);
      if (err.type) {
        setError(err);
      } else {
        setError({ 
          message: err instanceof Error ? err.message : "An unexpected error occurred during search.", 
          type: "general" 
        });
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    setQueryText(item.query);
    setResults(item.results);
    setAudioUrl(item.audioUrl || "");
    setIsAudioPlayerVisible(!!item.audioUrl);
    setCurrentScreen("results");
  };

  const handleSelectSurah = (surahNumber: number, ayahNumber?: number) => {
    setPreviousScreen(currentScreen);
    setCurrentSurahNumber(surahNumber);
    setCurrentAyahNumber(ayahNumber || null);
    setCurrentScreen("surah");
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const handleToggleBookmark = (result: SearchResult) => {
    setBookmarks(prev => {
      const isBookmarked = prev.some(b => b.surahNumber === result.surahNumber && b.ayahNumber === result.ayahNumber);
      if (isBookmarked) {
        return prev.filter(b => !(b.surahNumber === result.surahNumber && b.ayahNumber === result.ayahNumber));
      } else {
        return [result, ...prev];
      }
    });
  };

  const renderScreen = () => {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="flex-1 flex flex-col"
        >
          {(() => {
            switch (currentScreen) {
              case "search":
                return <VoiceSearch onSearch={handleSearch} />;
              case "results":
                return (
                  <SearchResults 
                    results={results} 
                    query={queryText} 
                    bookmarks={bookmarks}
                    onToggleBookmark={handleToggleBookmark}
                    onSelectSurah={handleSelectSurah}
                  />
                );
              case "history":
                return (
                  <History 
                    historyItems={history} 
                    bookmarkItems={bookmarks}
                    onSelectItem={handleSelectHistoryItem} 
                    onClearHistory={handleClearHistory} 
                    onDeleteHistoryItem={handleDeleteHistoryItem}
                    onToggleBookmark={handleToggleBookmark}
                    onSelectSurah={handleSelectSurah}
                  />
                );
              case "quran":
                return (
                  <QuranBrowser 
                    onSelectSurah={handleSelectSurah}
                  />
                );
              case "surah":
                return currentSurahNumber ? (
                  <SurahView 
                    surahNumber={currentSurahNumber} 
                    initialAyahNumber={currentAyahNumber}
                    onBack={() => setCurrentScreen(previousScreen)}
                    bookmarks={bookmarks}
                    onToggleBookmark={handleToggleBookmark}
                  />
                ) : null;
              case "settings":
                return (
                  <Settings 
                    onClearHistory={handleClearHistory} 
                    isDarkMode={isDarkMode}
                    onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
                    maxResults={maxResults}
                    onMaxResultsChange={setMaxResults}
                    arabicFont={arabicFont}
                    onArabicFontChange={setArabicFont}
                    onShowPrivacy={() => {
                      setPreviousScreen(currentScreen);
                      setCurrentScreen("privacy");
                    }}
                  />
                );
              case "privacy":
                return (
                  <PrivacyPolicy 
                    onBack={() => setCurrentScreen(previousScreen)}
                  />
                );
              default:
                return <VoiceSearch onSearch={handleSearch} onRecordingChange={setIsRecording} />;
            }
          })()}
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <Layout
      title="As-Samaa"
      subtitle={currentScreen === "results" ? "Search Archive" : currentScreen === "surah" ? "Full Surah" : currentScreen === "quran" ? "The Holy Quran" : undefined}
    >
      {renderScreen()}

      {(currentScreen === "results" || currentScreen === "search") && isAudioPlayerVisible && !isRecording && (
        <AudioPlayer 
          key={audioUrl}
          audioUrl={audioUrl} 
          title={results.length > 0 ? results[0].surahEnglishName : undefined} 
          onClose={() => setIsAudioPlayerVisible(false)}
        />
      )}

      <BottomNavBar
        currentScreen={currentScreen}
        previousScreen={previousScreen}
        onScreenChange={(screen) => {
          setPreviousScreen(currentScreen);
          setCurrentScreen(screen);
          if (screen !== 'surah') setCurrentSurahNumber(null);
        }}
      />

      {isSearching && (
        <div className="fixed inset-0 bg-primary/40 dark:bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center">
          <div className="bg-surface dark:bg-primary-container p-10 rounded-3xl shadow-2xl flex flex-col items-center gap-6 border border-primary/10 dark:border-white/10">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-secondary/20 rounded-full"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-secondary border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="font-serif text-primary dark:text-secondary font-bold text-xl italic">
              Analyzing Recitation...
            </p>
          </div>
        </div>
      )}

      {error && (
        <ErrorMessage 
          error={error.message}
          type={error.type}
          onRetry={lastAudioBlob ? () => handleSearch(lastAudioBlob) : undefined}
          onClose={() => setError(null)}
        />
      )}
    </Layout>
  );
}
