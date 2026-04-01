import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  Moon, 
  Type, 
  Bell, 
  Trash2, 
  ChevronRight,
  ShieldCheck,
  Info,
  ExternalLink,
  Sun,
  Sliders
} from 'lucide-react';

interface SettingsProps {
  onClearHistory: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  maxResults: number;
  onMaxResultsChange: (val: number) => void;
  arabicFont: string;
  onArabicFontChange: (font: string) => void;
  onShowPrivacy: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ 
  onClearHistory, 
  isDarkMode, 
  onToggleDarkMode,
  maxResults = 10,
  onMaxResultsChange,
  arabicFont,
  onArabicFontChange,
  onShowPrivacy
}) => {
  const [notifications, setNotifications] = React.useState(true);
  const [showClearConfirm, setShowClearConfirm] = React.useState(false);

  const sections = React.useMemo(() => [
    {
      title: "Preferences",
      items: [
        { 
          id: 'language', 
          icon: <Globe className="w-4 h-4" />, 
          label: "App Language", 
          value: "English",
          type: 'select'
        },
        { 
          id: 'font', 
          icon: <Type className="w-4 h-4" />, 
          label: "Arabic Font Style", 
          value: arabicFont,
          type: 'select',
          preview: "بِسْمِ اللَّهِ",
          action: () => {
            const fonts = ["Noto Naskh Arabic", "Amiri", "Scheherazade New", "Lateef", "Reem Kufi", "Cairo"];
            const currentIndex = fonts.indexOf(arabicFont);
            const nextIndex = (currentIndex + 1) % fonts.length;
            onArabicFontChange(fonts[nextIndex]);
          }
        },
      ]
    },
    {
      title: "Experience",
      items: [
        { 
          id: 'dark-mode', 
          icon: isDarkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />, 
          label: "Appearance", 
          value: isDarkMode ? "Dark Mode" : "Light Mode",
          type: 'toggle',
          checked: isDarkMode,
          action: onToggleDarkMode
        },
        { 
          id: 'notifications', 
          icon: <Bell className="w-4 h-4" />, 
          label: "Push Notifications", 
          value: notifications ? "On" : "Off",
          type: 'toggle',
          checked: notifications,
          action: () => setNotifications(!notifications)
        },
      ]
    },
    {
      title: "Search Settings",
      items: [
        { 
          id: 'max-results', 
          icon: <Sliders className="w-4 h-4" />, 
          label: "Results Per Search", 
          value: `${typeof maxResults === 'number' && !isNaN(maxResults) ? maxResults : 10} Verses`,
          type: 'select',
          action: () => {
            const options = [5, 10, 20, 50];
            const safeMaxResults = typeof maxResults === 'number' ? maxResults : 10;
            const currentIndex = options.indexOf(safeMaxResults);
            const nextIndex = (currentIndex + 1) % options.length;
            onMaxResultsChange(options[nextIndex]);
          }
        },
      ]
    },
    {
      title: "Privacy & Data",
      items: [
        { 
          id: 'privacy', 
          icon: <ShieldCheck className="w-4 h-4" />, 
          label: "Privacy Policy", 
          type: 'select',
          action: onShowPrivacy
        },
        { 
          id: 'clear-history', 
          icon: <Trash2 className="w-4 h-4" />, 
          label: "Clear Search History", 
          type: 'button',
          danger: true,
          action: () => setShowClearConfirm(true)
        },
      ]
    },
    {
      title: "Information",
      items: [
        { 
          id: 'version', 
          icon: <Info className="w-4 h-4" />, 
          label: "Version", 
          value: "1.0.4 Stable",
          type: 'text'
        },
      ]
    }
  ], [onClearHistory, isDarkMode, onToggleDarkMode, maxResults, onMaxResultsChange, notifications, onShowPrivacy]);

  return (
    <div className="pt-32 pb-32 px-6 max-w-xl mx-auto w-full min-h-screen transition-colors duration-500">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-12"
      >
        <header className="space-y-2">
          <h2 className="font-serif text-5xl font-light tracking-tight text-primary dark:text-secondary">
            Settings
          </h2>
          <div className="h-px w-12 bg-primary/20 dark:bg-secondary/30"></div>
          <p className="text-xs uppercase tracking-[0.2em] font-medium text-primary/40 dark:text-secondary/40">
            Personalize your spiritual journey
          </p>
        </header>

        <div className="space-y-10">
          {sections.map((section, sIdx) => (
            <div key={section.title} className="space-y-6">
              <h3 className="text-[10px] font-bold tracking-[0.3em] text-primary/30 dark:text-secondary/30 uppercase">
                {section.title}
              </h3>
              
              <div className="space-y-1">
                {section.items.map((item, iIdx) => (
                  <motion.div 
                    key={item.id}
                    whileHover={{ x: 4 }}
                    className="group flex items-center justify-between py-4 border-b border-primary/5 dark:border-secondary/5 cursor-pointer"
                    onClick={item.action ? item.action : undefined}
                  >
                    <div className="flex items-center gap-5">
                      <div className={`flex items-center justify-center transition-colors ${
                        item.danger ? 'text-red-500' : 'text-primary/60 dark:text-secondary/60 group-hover:text-primary dark:group-hover:text-secondary'
                      }`}>
                        {item.icon}
                      </div>
                      <div className="flex flex-col">
                        <span className={`text-sm font-medium tracking-tight ${
                          item.danger ? 'text-red-500' : 'text-primary/90 dark:text-secondary/90'
                        }`}>
                          {item.label}
                        </span>
                        {(item as any).preview && (
                          <span className="font-arabic text-2xl text-primary dark:text-secondary mt-1 leading-none">
                            {(item as any).preview}
                          </span>
                        )}
                        {item.type === 'text' && (
                          <span className="text-[10px] text-primary/40 dark:text-secondary/40 font-medium uppercase tracking-widest mt-0.5">
                            {item.value}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {item.type === 'select' && (
                        <span className="text-[10px] text-primary/40 dark:text-secondary/40 font-bold uppercase tracking-widest">
                          {item.value}
                        </span>
                      )}
                      {item.type === 'toggle' && (
                        <div className={`w-8 h-4 rounded-full transition-all duration-300 relative border ${
                          item.checked 
                            ? 'bg-primary dark:bg-secondary border-primary dark:border-secondary' 
                            : 'bg-transparent border-primary/20 dark:border-secondary/20'
                        }`}>
                          <motion.div 
                            animate={{ x: item.checked ? 16 : 2 }}
                            className={`absolute top-0.5 left-0 w-2.5 h-2.5 rounded-full ${
                              item.checked ? 'bg-white dark:bg-primary' : 'bg-primary/20 dark:bg-secondary/20'
                            }`}
                          />
                        </div>
                      )}
                      {item.type === 'link' && (
                        <ExternalLink className="w-3 h-3 text-primary/20 dark:text-secondary/20" />
                      )}
                      {item.type === 'select' && (
                        <ChevronRight className="w-3 h-3 text-primary/20 dark:text-secondary/20" />
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <footer className="pt-12 flex flex-col items-center gap-6">
          <div className="w-10 h-10 rounded-full border border-primary/10 dark:border-secondary/10 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-primary/20 dark:bg-secondary/20 animate-pulse"></div>
          </div>
          <p className="text-[9px] text-primary/30 dark:text-secondary/30 uppercase tracking-[0.4em] font-bold text-center leading-relaxed">
            As-Samaa <br/> 
            <span className="opacity-50">Refining the connection to the divine</span>
          </p>
        </footer>
      </motion.div>

      {/* Custom Confirmation Modal for Clear History */}
      <AnimatePresence>
        {showClearConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowClearConfirm(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-sm bg-white dark:bg-[#0a0a0a] rounded-3xl p-8 shadow-2xl border border-primary/10 dark:border-secondary/10"
            >
              <div className="flex flex-col items-center text-center gap-6">
                <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                  <Trash2 className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-xl font-serif font-bold text-primary dark:text-secondary">Clear History?</h4>
                  <p className="text-sm text-primary/60 dark:text-secondary/60">
                    This will permanently remove all your past searches and recitation history.
                  </p>
                </div>
                <div className="flex flex-col w-full gap-3">
                  <button 
                    onClick={() => {
                      onClearHistory();
                      setShowClearConfirm(false);
                    }}
                    className="w-full py-4 bg-red-500 text-white rounded-2xl font-bold text-sm hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                  >
                    Yes, Clear Everything
                  </button>
                  <button 
                    onClick={() => setShowClearConfirm(false)}
                    className="w-full py-4 bg-primary/5 dark:bg-secondary/5 text-primary dark:text-secondary rounded-2xl font-bold text-sm hover:bg-primary/10 dark:hover:bg-secondary/10 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
