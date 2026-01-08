import React from 'react';
import { LuPlus } from 'react-icons/lu';

const Users = () => {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Usuários do Sistema</h1>
        <button className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200">
          <LuPlus className="mr-2" />
          Novo Item
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <p className="text-gray-600">Gestão de acessos e permissões dos usuários.</p>
        {/* Aqui você pode adicionar a tabela ou lista de usuários no futuro */}
      </div>
    </div>
  );
};

export default Users;