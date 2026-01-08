import React from 'react';
import Users from '../components/Users';

const Usuarios = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">Usuários do Sistema</h1>
      <div className="bg-white p-6 mt-6 rounded-lg shadow-sm">
        <Users />
      </div>
    </div>
  );
};

export default Usuarios;
