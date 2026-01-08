import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="text-center py-20">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">404 - Página não encontrada</h1>
      <p className="text-gray-600 mb-6">O endereço acessado não existe no sistema.</p>
      <Link
        to="/dashboard"
        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
      >
        Voltar ao Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
