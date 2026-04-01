export interface SearchResult {
  id: string;
  surahName: string;
  surahEnglishName: string;
  surahNumber: number;
  ayahNumber: number;
  arabicText: string;
  surahAyahCount: number;
  matchPercentage?: string;
}

export interface BackendSearchResult {
  query: string;
  surahName: string;
  surahEnglishName: string;
  surahAyahCount: number;
  text: string;
  surah: number;
  ayah: number;
  normalizedText?: string;
  matchPercentage: string;
}

export interface HistoryItem {
  id: string;
  query: string;
  timestamp: number;
  results: SearchResult[];
  audioUrl?: string;
}



export type Screen = 'search' | 'results' | 'history' | 'settings' | 'surah' | 'quran' | 'privacy';
