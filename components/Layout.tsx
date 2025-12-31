
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen max-w-md mx-auto bg-white shadow-sm relative overflow-hidden flex flex-col">
      <header className="px-6 pt-8 pb-4 sticky top-0 bg-white z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
            <i className="fa-solid fa-sparkles"></i>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">Clarity</h1>
        </div>
        <button className="text-gray-400 hover:text-gray-600">
          <i className="fa-solid fa-circle-question text-xl"></i>
        </button>
      </header>
      
      <main className="flex-1 px-6 pb-24">
        {children}
      </main>
    </div>
  );
};
