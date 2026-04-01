import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="fixed top-0 left-0 w-full flex justify-between items-center px-6 py-4 bg-surface/80 backdrop-blur-xl z-50 shadow-[0_20px_40px_rgba(11,81,61,0.06)] bg-gradient-to-b from-surface to-transparent">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <h1 className="font-serif italic font-bold text-primary tracking-tight text-lg">
              {title || 'As-Samaa'}
            </h1>
            {subtitle && (
              <p className="font-serif tracking-widest uppercase text-[10px] text-primary/60">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center overflow-hidden hover:scale-105 transition-transform duration-300 border border-primary/10">
            <img 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuD-jQPvvM1U62I0wXwoecjuzTcw19vOhcB05XyxpPSh3qOdQym5FV5GaJ42ikbsLj-s8h4YdA9ebdd-kqsE2wZ6wGHgsa0DLjv2ChY_U6iiyyWWUnCLGKiw769qrQX-0xR-BXbdkFaBVTf20-jsbC9xbsS-ZQp-cPWiE3_qIXVojzKl1NUhVydIzd7whIki7ZUCcKlrAwH9kqQlJ58Z3tqGGE5FCE5md9692hH1C3Cpdv8UfCvXZEa-tXfxgEX_PBDrP58I5Dx1AWHt" 
              alt="Profile"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
};
