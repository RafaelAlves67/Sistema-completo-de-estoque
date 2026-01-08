import React, { useState, useMemo } from 'react';
import { FiStar, FiTrash2, FiEdit2, FiChevronUp, FiChevronDown, FiSearch } from 'react-icons/fi';
import useEstoque from '../Hooks/Estoque/hookEstoque';

// Função auxiliar para filtrar de acordo com o texto e filtro categoria
function filtrarProdutos(produtos, termoBusca, filtroCategoria) {
  return produtos.filter((produto) => {
    const busca = termoBusca.toLowerCase();
    const nomeOk = produto.nome.toLowerCase().includes(busca);
    const catOk =
      filtroCategoria === '' || produto.categoria === filtroCategoria;
    return nomeOk && catOk;
  });
}

const Estoque = () => {
  const { estoques, loading, error } = useEstoque();
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [search, setSearch] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');
  const [destaques, setDestaques] = useState({});

  // Transforma os dados do estoque em formato de produtos
  const produtos = useMemo(() => {
    if (!estoques || estoques.length === 0) return [];
    
    return estoques
      .filter(estoque => estoque.Produto && estoque.Produto.ativo !== false)
      .map(estoque => ({
        id: estoque.Produto.id,
        estoqueId: estoque.id,
        destaque: destaques[estoque.Produto.id] || false,
        imagem: estoque.Produto.imagem || 'https://via.placeholder.com/40',
        nome: estoque.Produto.nome,
        categoria: estoque.Produto.Categoria?.nome || '-',
        estoque: estoque.quantidade,
        preco: parseFloat(estoque.Produto.preco) || 0,
        local: estoque.LocalArmaz?.nome || '-',
      }));
  }, [estoques, destaques]);

  // Monta array de categorias únicas para filtro select
  const categoriasUnicas = useMemo(() => {
    return [...new Set(produtos.map((p) => p.categoria).filter(Boolean))];
  }, [produtos]);

  // Calcula a lista de produtos filtrada pelo termo de busca e categoria
  const produtosFiltrados = useMemo(() => {
    return filtrarProdutos(produtos, search, filtroCategoria);
  }, [produtos, search, filtroCategoria]);

  // Calcular estatísticas
  const valorEmEstoque = useMemo(() => {
    return produtosFiltrados.reduce(
      (acc, p) => acc + p.estoque * p.preco,
      0
    );
  }, [produtosFiltrados]);

  const custoEstoque = useMemo(() => {
    return produtosFiltrados.reduce(
      (acc, p) => acc + p.estoque * (p.preco * 0.7), // Assumindo 70% do preço como custo
      0
    );
  }, [produtosFiltrados]);

  const lucroPrevisto = useMemo(() => {
    return valorEmEstoque - custoEstoque;
  }, [valorEmEstoque, custoEstoque]);

  const estoqueBaixo = useMemo(() => {
    return produtosFiltrados.filter(p => p.estoque > 0 && p.estoque < 10).length;
  }, [produtosFiltrados]);

  const semEstoque = useMemo(() => {
    return produtosFiltrados.filter(p => p.estoque === 0).length;
  }, [produtosFiltrados]);

  const emEstoque = useMemo(() => {
    return produtosFiltrados.filter(p => p.estoque > 0).length;
  }, [produtosFiltrados]);

  // Toggle destaque
  const toggleDestaque = (id) => {
    setDestaques(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Função de ordenação
  const produtosOrdenados = useMemo(() => {
    if (!sortConfig.key) return produtosFiltrados;
    
    const sorted = [...produtosFiltrados].sort((a, b) => {
      if (sortConfig.key === 'nome') {
        return sortConfig.direction === 'asc'
          ? a.nome.localeCompare(b.nome)
          : b.nome.localeCompare(a.nome);
      }
      if (sortConfig.key === 'estoque') {
        return sortConfig.direction === 'asc'
          ? a.estoque - b.estoque
          : b.estoque - a.estoque;
      }
      return 0;
    });
    return sorted;
  }, [produtosFiltrados, sortConfig]);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Calcular preço total (estoque * preço unitário)
  const calcularPrecoTotal = (produto) => {
    return produto.estoque * produto.preco;
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Estoque</h1>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Valor em estoque</div>
          <div className="text-2xl font-bold text-gray-800">
            R$ {valorEmEstoque.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Custo do estoque</div>
          <div className="text-2xl font-bold text-gray-800">
            R$ {custoEstoque.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Lucro previsto</div>
          <div className="text-2xl font-bold text-green-600">
            R$ {lucroPrevisto.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
              <span className="text-sm text-gray-600">Estoque baixo</span>
              <span className="ml-auto font-semibold text-gray-800">{estoqueBaixo}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <span className="text-sm text-gray-600">Sem estoque</span>
              <span className="ml-auto font-semibold text-gray-800">{semEstoque}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-400"></div>
              <span className="text-sm text-gray-600">Em estoque</span>
              <span className="ml-auto font-semibold text-gray-800">{emEstoque}</span>
            </div>
          </div>
        </div>
      </div>

        {/* Barra de pesquisa e filtros */}
      <div className="flex flex-col md:flex-row items-stretch gap-3 mb-5">
        <div className="flex flex-1 items-center bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm">
          <FiSearch className="mr-2 text-gray-400" />
          <input
            type="text"
            className="flex-1 bg-transparent outline-none text-gray-800"
            placeholder="Buscar produto por nome..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div>
          <select
            className="border border-gray-200 rounded-lg px-3 py-2 bg-white shadow-sm text-gray-800"
            value={filtroCategoria}
            onChange={e => setFiltroCategoria(e.target.value)}
          >
            <option value="">Todas as categorias</option>
            {categoriasUnicas.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabela de Produtos */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input type="checkbox" className="rounded border-gray-300" />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <FiStar className="inline" />
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('nome')}
                >
                  <div className="flex items-center gap-1">
                    Produto
                    {sortConfig.key === 'nome' && (
                      sortConfig.direction === 'asc' ? <FiChevronUp /> : <FiChevronDown />
                    )}
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoria
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('estoque')}
                >
                  <div className="flex items-center gap-1">
                    Estoque
                    {sortConfig.key === 'estoque' && (
                      sortConfig.direction === 'asc' ? <FiChevronUp /> : <FiChevronDown />
                    )}
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Preço Unitário
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Preço Total
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td className="py-8 text-center text-gray-400" colSpan={8}>
                    Carregando...
                  </td>
                </tr>
              ) : produtosOrdenados.length === 0 ? (
                <tr>
                  <td className="py-8 text-center text-gray-400" colSpan={8}>
                    Nenhum produto encontrado.
                  </td>
                </tr>
              ) : (
                produtosOrdenados.map((produto) => (
                  <tr key={produto.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <input type="checkbox" className="rounded border-gray-300" />
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <button
                        onClick={() => toggleDestaque(produto.id)}
                        className="text-yellow-400 hover:text-yellow-500 transition-colors"
                      >
                        <FiStar className={produto.destaque ? 'fill-current' : ''} />
                      </button>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <img
                          src={produto.imagem}
                          alt={produto.nome}
                          className="w-10 h-10 rounded object-cover"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/40';
                          }}
                        />
                        <div>
                          <div className="text-sm font-medium text-gray-900">{produto.nome}</div>
                          <div className="text-xs text-gray-500">#{produto.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">{produto.categoria}</span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`text-sm font-medium ${
                        produto.estoque === 0 
                          ? 'text-red-600' 
                          : produto.estoque < 10 
                          ? 'text-yellow-600' 
                          : 'text-green-600'
                      }`}>
                        {produto.estoque}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">
                        R$ {produto.preco.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-sm font-semibold text-gray-900">
                        R$ {calcularPrecoTotal(produto).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>
                   
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Estoque;
