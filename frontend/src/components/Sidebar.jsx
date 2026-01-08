// src/components/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LuLayoutDashboard,
  LuTags,
  LuTruck,
  LuWarehouse,
  LuBookmark,
  LuBox,
  LuRepeat,
  LuUsers,
} from 'react-icons/lu';

const Sidebar = () => {
  const navItems = [
    { to: '/dashboard', icon: <LuLayoutDashboard />, label: 'Dashboard' },
    { to: '/categorias', icon: <LuTags />, label: 'Categorias' },
    { to: '/fornecedores', icon: <LuTruck />, label: 'Fornecedores' },
    { to: '/estoque', icon: <LuWarehouse />, label: 'Local de Estoque' },
    { to: '/marcas-de-produto', icon: <LuBookmark />, label: 'Marcas de Produto' },
    { to: '/produtos', icon: <LuBox />, label: 'Produtos' },
    { to: '/controle-de-movimentacoes', icon: <LuRepeat />, label: 'Controle de Movimentações' },
    { to: '/usuarios', icon: <LuUsers />, label: 'Usuários' },
  ];

  const linkClasses = "flex items-center px-4 py-2.5 text-gray-300 hover:bg-gray-700 hover:text-white rounded-md transition-colors duration-200";
  const activeLinkClasses = "bg-blue-600 text-white";

  return (
    <aside className="w-64 bg-gray-800 text-white flex flex-col">
      <div className="h-16 flex items-center justify-center border-b border-gray-700">
        <h1 className="text-xl font-bold">SYSTEM PRO</h1>
      </div>
      <nav className="flex-1 px-4 py-4">
        <ul>
          {navItems.map((item) => (
            <li key={item.to} className="mb-2">
              <NavLink
                to={item.to}
                className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : ''}`}
              >
                <span className="mr-3 text-lg">{item.icon}</span>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;