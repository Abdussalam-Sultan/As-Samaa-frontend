import React from 'react';
import { motion } from 'motion/react';
import { AlertCircle, RefreshCw, WifiOff, Search, ShieldAlert } from 'lucide-react';

export type ErrorType = 'network' | 'search' | 'auth' | 'general';

interface ErrorMessageProps {
  error: string;
  type?: ErrorType;
  onRetry?: () => void;
  onClose?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ 
  error, 
  type = 'general', 
  onRetry, 
  onClose 
}) => {
  const getErrorDetails = () => {
    switch (type) {
      case 'network':
        return {
          icon: <WifiOff className="w-8 h-8 text-red-500" />,
          title: 'Connection Lost',
          suggestions: [
            'Check your internet connection',
            'Disable your VPN if you are using one',
            'Try switching from Wi-Fi to mobile data'
          ]
        };
      case 'search':
        return {
          icon: <Search className="w-8 h-8 text-red-500" />,
          title: 'Search Failed',
          suggestions: [
            'Try reciting more clearly',
            'Reduce background noise',
            'Ensure you are reciting a valid Quranic verse'
          ]
        };
      case 'auth':
        return {
          icon: <ShieldAlert className="w-8 h-8 text-red-500" />,
          title: 'Access Denied',
          suggestions: [
            'Try logging out and back in',
            'Check if your account has necessary permissions'
          ]
        };
      default:
        return {
          icon: <AlertCircle className="w-8 h-8 text-red-500" />,
          title: 'Something went wrong',
          suggestions: [
            'Refresh the page',
            'Try again in a few moments',
            'Contact support if the issue persists'
          ]
        };
    }
  };

  const details = getErrorDetails();

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm"
    >
      <div className="bg-surface dark:bg-primary-container w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-primary/10 dark:border-white/10">
        <div className="p-8 flex flex-col items-center text-center space-y-6">
          <div className="w-16 h-16 bg-red-50 dark:bg-red-950/30 rounded-full flex items-center justify-center">
            {details.icon}
          </div>
          
          <div className="space-y-2">
            <h3 className="font-serif text-2xl text-primary dark:text-secondary font-bold">
              {details.title}
            </h3>
            <p className="text-on-surface-variant text-sm leading-relaxed">
              {error}
            </p>
          </div>

          <div className="w-full bg-primary/5 dark:bg-white/5 rounded-2xl p-4 text-left">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary/40 dark:text-white/40 mb-3">
              Suggestions:
            </p>
            <ul className="space-y-2">
              {details.suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-start gap-2 text-xs text-on-surface-variant">
                  <span className="w-1 h-1 rounded-full bg-primary/30 dark:bg-white/30 mt-1.5 shrink-0" />
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex gap-3 w-full">
            {onRetry && (
              <button 
                onClick={onRetry}
                className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-4 rounded-2xl font-bold text-sm tracking-widest uppercase hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </button>
            )}
            <button 
              onClick={onClose}
              className="flex-1 bg-surface dark:bg-white/5 text-primary dark:text-white py-4 rounded-2xl font-bold text-sm tracking-widest uppercase border border-primary/10 dark:border-white/10 hover:bg-primary/5 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
