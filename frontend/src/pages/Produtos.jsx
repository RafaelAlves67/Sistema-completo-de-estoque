import React, { useState, useEffect } from 'react';
import { FiTrash2, FiEdit2, FiChevronUp, FiChevronDown, FiSearch, FiPlus, FiX } from 'react-icons/fi';
import useProdutos from '../Hooks/Produtos/hookProdutos';
import useCategorias from '../Hooks/Categoria/hookCategoria';

const Produtos = () => {
  const { produtos, loading, error, cadastrarProduto, editarProduto, deletarProduto, buscarProdutos } = useProdutos();
  const { categorias } = useCategorias();
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' ou 'edit'
  const [produtoEditando, setProdutoEditando] = useState(null);

  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    preco: '',
    unidade_medida: '',
    categoria_id: '',
    ativo: true,
  });

  // Buscar produtos quando o termo de busca mudar
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      buscarProdutos(search);
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  // Função para abrir modal de cadastro
  const abrirModalCadastro = () => {
    setModalMode('create');
    setProdutoEditando(null);
    setFormData({
      nome: '',
      descricao: '',
      preco: '',
      unidade_medida: '',
      categoria_id: '',
      ativo: true,
    });
    setShowModal(true);
  };

  // Função para abrir modal de edição
  const abrirModalEdicao = (produto) => {
    setModalMode('edit');
    setProdutoEditando(produto);
    setFormData({
      nome: produto.nome || '',
      descricao: produto.descricao || '',
      preco: produto.preco || '',
      unidade_medida: produto.unidade_medida || '',
      categoria_id: produto.categoria_id || produto.Categoria?.id || '',
      ativo: produto.ativo !== undefined ? produto.ativo : true,
    });
    setShowModal(true);
  };

  // Função para fechar modal
  const fecharModal = () => {
    setShowModal(false);
    setProdutoEditando(null);
    setFormData({
      nome: '',
      descricao: '',
      preco: '',
      unidade_medida: '',
      categoria_id: '',
      ativo: true,
    });
  };

  // Função para salvar produto (criar ou editar)
  const handleSalvar = async (e) => {
    e.preventDefault();

    try {
      if (modalMode === 'create') {
        await cadastrarProduto({
          nome: formData.nome,
          descricao: formData.descricao || null,
          preco: parseFloat(formData.preco),
          unidade_medida: formData.unidade_medida,
          categoria_id: Number(formData.categoria_id),
        });
      } else {
        await editarProduto({
          id: produtoEditando.id,
          nome: formData.nome,
          descricao: formData.descricao || null,
          preco: parseFloat(formData.preco),
          unidade_medida: formData.unidade_medida,
          categoria_id: Number(formData.categoria_id),
          ativo: formData.ativo,
        });
      }
      fecharModal();
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
    }
  };

  // Função para excluir produto
  const handleExcluir = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      try {
        await deletarProduto(id);
      } catch (error) {
        console.error('Erro ao excluir produto:', error);
      }
    }
  };

  // Função de ordenação
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Produtos ordenados
  const produtosOrdenados = [...produtos].sort((a, b) => {
    if (!sortConfig.key) return 0;

    if (sortConfig.key === 'nome') {
      return sortConfig.direction === 'asc'
        ? a.nome.localeCompare(b.nome)
        : b.nome.localeCompare(a.nome);
    }
    if (sortConfig.key === 'preco') {
      return sortConfig.direction === 'asc'
        ? parseFloat(a.preco) - parseFloat(b.preco)
        : parseFloat(b.preco) - parseFloat(a.preco);
    }
    return 0;
  });

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Produtos</h1>
        <button
          onClick={abrirModalCadastro}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <FiPlus /> Cadastrar Produto
        </button>
      </div>

      {/* Mensagens de erro e loading */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error.toString()}
        </div>
      )}
      {loading && (
        <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
          Carregando produtos...
        </div>
      )}

      {/* Barra de pesquisa */}
      <div className="mb-5">
        <div className="flex items-center bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm max-w-md">
          <FiSearch className="mr-2 text-gray-400" />
          <input
            type="text"
            className="flex-1 bg-transparent outline-none text-gray-800"
            placeholder="Buscar produto por nome..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Tabela de Produtos */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('nome')}
                >
                  <div className="flex items-center gap-1">
                    Nome
                    {sortConfig.key === 'nome' && (
                      sortConfig.direction === 'asc' ? <FiChevronUp /> : <FiChevronDown />
                    )}
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoria
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Descrição
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('preco')}
                >
                  <div className="flex items-center gap-1">
                    Preço
                    {sortConfig.key === 'preco' && (
                      sortConfig.direction === 'asc' ? <FiChevronUp /> : <FiChevronDown />
                    )}
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Unidade
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {produtosOrdenados.length === 0 ? (
                <tr>
                  <td className="py-8 text-center text-gray-400" colSpan={8}>
                    {loading ? 'Carregando...' : 'Nenhum produto encontrado.'}
                  </td>
                </tr>
              ) : (
                produtosOrdenados.map((produto) => (
                  <tr key={produto.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      #{produto.id}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{produto.nome}</div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">
                        {produto.Categoria?.nome || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate">
                        {produto.descricao || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">
                        R$ {parseFloat(produto.preco).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">{produto.unidade_medida}</span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          produto.ativo
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {produto.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => abrirModalEdicao(produto)}
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                          title="Editar"
                        >
                          <FiEdit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleExcluir(produto.id)}
                          className="text-red-600 hover:text-red-800 transition-colors"
                          title="Excluir"
                        >
                          <FiTrash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Cadastro/Edição */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">
                {modalMode === 'create' ? 'Cadastrar Produto' : 'Editar Produto'}
              </h2>
              <button
                onClick={fecharModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleSalvar} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Nome do produto"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Categoria <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.categoria_id}
                    onChange={(e) => setFormData({ ...formData, categoria_id: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="">Selecione uma categoria...</option>
                    {categorias.map((categoria) => (
                      <option key={categoria.id} value={categoria.id}>
                        {categoria.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descrição
                  </label>
                  <textarea
                    value={formData.descricao}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Descrição do produto"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Preço <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.preco}
                      onChange={(e) => setFormData({ ...formData, preco: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unidade de Medida <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={formData.unidade_medida}
                      onChange={(e) => setFormData({ ...formData, unidade_medida: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                      <option value="" disabled>Selecione...</option>
                      <option value="UN">UN</option>
                      <option value="KG">KG</option>
                      <option value="ML">ML</option>
                      <option value="L">L</option>
                    </select>
                  </div>
                </div>

                {modalMode === 'edit' && (
                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.ativo}
                        onChange={(e) => setFormData({ ...formData, ativo: e.target.checked })}
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm font-medium text-gray-700">Produto Ativo</span>
                    </label>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={fecharModal}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {modalMode === 'create' ? 'Cadastrar' : 'Salvar Alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Produtos;
