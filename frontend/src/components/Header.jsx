// src/components/Header.jsx
import React from 'react';
import { LuSearch, LuUser } from 'react-icons/lu';

const Header = () => {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8">
      <div className="relative w-full max-w-xs">
        <input
          type="text"
          placeholder="Buscar no sistema..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <LuSearch className="text-gray-400" />
        </div>
      </div>
      <div className="flex items-center">
        <div className="text-right mr-4">
          <p className="font-semibold text-sm text-gray-700">Usuário Admin</p>
          <p className="text-xs text-gray-500">Administrador</p>
        </div>
        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
          UA
        </div>
      </div>
    </header>
  );
};

export default Header;