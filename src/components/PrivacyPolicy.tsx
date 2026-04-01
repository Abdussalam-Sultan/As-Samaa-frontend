import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Shield, Lock, Eye, Database, Globe } from 'lucide-react';

interface PrivacyPolicyProps {
  onBack: () => void;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onBack }) => {
  const sections = [
    {
      icon: <Eye className="w-5 h-5" />,
      title: "Information We Collect",
      content: "As-Samaa is designed with privacy at its core. We do not require account registration. When you use our voice search, your audio is processed temporarily to identify the corresponding Quranic verse. We do not store your raw audio files on our servers indefinitely."
    },
    {
      icon: <Database className="w-5 h-5" />,
      title: "Local Storage",
      content: "Your search history, bookmarks, and app preferences (like dark mode and font choice) are stored locally on your device. This data never leaves your phone and is not accessible by us or any third parties."
    },
    {
      icon: <Lock className="w-5 h-5" />,
      title: "Data Security",
      content: "We use industry-standard encryption to protect any data transmitted between your device and our search servers. Our AI analysis is performed in a secure environment."
    },
    {
      icon: <Globe className="w-5 h-5" />,
      title: "Third-Party Services",
      content: "We use Google Fonts to provide a beautiful reading experience. Your IP address may be visible to Google when these fonts are requested. We do not use any third-party tracking or analytics scripts."
    }
  ];

  return (
    <div className="pt-28 pb-32 px-6 max-w-2xl mx-auto w-full">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-10"
      >
        <header className="flex items-center gap-4 mb-12">
          <button 
            onClick={onBack}
            className="p-2 -ml-2 rounded-full hover:bg-primary/5 dark:hover:bg-secondary/5 transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-primary dark:text-secondary" />
          </button>
          <div>
            <h2 className="font-serif text-4xl font-light tracking-tight text-primary dark:text-secondary">
              Privacy Policy
            </h2>
            <p className="text-on-surface-variant/60 text-xs font-bold uppercase tracking-widest mt-1">
              Last Updated: April 2026
            </p>
          </div>
        </header>

        <div className="p-8 bg-primary/5 dark:bg-primary-container/20 rounded-3xl border border-primary-container/10 relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none mashrabiya-overlay"></div>
          <div className="relative z-10 flex items-start gap-4">
            <Shield className="w-8 h-8 text-primary dark:text-secondary shrink-0" />
            <p className="text-sm leading-relaxed text-primary/80 dark:text-secondary/80 font-medium italic">
              "Your spiritual journey is personal. We believe your data should be too. As-Samaa is built to respect your privacy while providing powerful AI-driven Quranic exploration."
            </p>
          </div>
        </div>

        <div className="space-y-12">
          {sections.map((section, idx) => (
            <motion.section 
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary/5 dark:bg-secondary/5 text-primary dark:text-secondary">
                  {section.icon}
                </div>
                <h3 className="font-serif text-xl font-bold text-primary dark:text-secondary">
                  {section.title}
                </h3>
              </div>
              <p className="text-on-surface-variant/80 dark:text-on-surface-variant/60 leading-relaxed text-sm">
                {section.content}
              </p>
            </motion.section>
          ))}
        </div>

        <footer className="pt-12 border-t border-primary/5 dark:border-secondary/5">
          <p className="text-center text-xs text-on-surface-variant/40 font-medium">
            If you have any questions about our privacy practices, please contact us at privacy@as-samaa.app
          </p>
        </footer>
      </motion.div>
    </div>
  );
};
