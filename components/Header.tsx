import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-10 p-4 border-b border-gray-700 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                <path d="M12 11.13V22" />
                <path d="M15.5 8.63 12 11.13 8.5 8.63" />
                <path d="M12 2 8.5 3.38" />
                <path d="M15.5 3.38 12 2" />
                <path d="m18 7-2.5 1.63" />
                <path d="m6 7 2.5 1.63" />
            </svg>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Pianificatore Percorsi Manutenzione Gas
            </h1>
        </div>
      </div>
    </header>
  );
};

export default Header;