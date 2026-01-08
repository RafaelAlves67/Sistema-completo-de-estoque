import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';

// PAGES
import Dashboard from './pages/Dashboard';
import Categorias from './pages/Categorias';
import Fornecedores from './pages/Fornecedores';
import Estoque from './pages/Estoque';
import MarcasDeProduto from './pages/MarcaDeProduto';
import Produtos from './pages/Produtos';
import ControleDeMovimentacoes from './pages/ControleMovimentacoes';
import Usuarios from './pages/Usuarios';
import Sobre from './pages/Sobre';
import NotFound from './pages/NotFound';


function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" />} />

        <Route path="dashboard" element={<Dashboard />} />
        <Route path="categorias" element={<Categorias />} />
        <Route path="fornecedores" element={<Fornecedores />} />
        <Route path="estoque" element={<Estoque />} />
        <Route path="marcas-de-produto" element={<MarcasDeProduto />} />
        <Route path="produtos" element={<Produtos />} />
        <Route path="controle-de-movimentacoes" element={<ControleDeMovimentacoes />} />
        <Route path="usuarios" element={<Usuarios />} />
        <Route path="sobre" element={<Sobre />} />

        {/* Página de erro 404 */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
