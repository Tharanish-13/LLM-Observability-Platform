import React from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      <Sidebar />
      <main className="flex-1 overflow-y-auto w-full p-8 relative">
          <div className="absolute top-0 right-0 p-8 flex items-center gap-4 z-10">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold cursor-pointer shadow-md">
                  V
              </div>
          </div>
          {children}
      </main>
    </div>
  );
};

export default Layout;
