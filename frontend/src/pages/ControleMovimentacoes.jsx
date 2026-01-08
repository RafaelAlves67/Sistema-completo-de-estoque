import React, { useState, useEffect } from 'react';
import { FiPlus, FiX, FiChevronDown, FiChevronUp, FiSearch } from 'react-icons/fi';
import useMovimentacoes from '../Hooks/Movimentacoes/hookMovimentacoes';
import useProdutos from '../Hooks/Produtos/hookProdutos';
import useFornecedores from '../Hooks/Fornecedores/hookForncedores';
import api from '../services/api';

const ControleMovimentacoes = () => {
  const { movimentacoes, loading, error, criarEntrada, criarSaida, listarMovimentacoes } = useMovimentacoes();
  const { produtos } = useProdutos();
  const { fornecedores } = useFornecedores();
  
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('entrada'); // 'entrada' ou 'saida'
  const [search, setSearch] = useState('');
  const [locais, setLocais] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [expandedMov, setExpandedMov] = useState(null);
  const [modalError, setModalError] = useState(null);

  const [formData, setFormData] = useState({
    tipo: 'ENTRADA',
    observacao: '',
    usuario_id: '',
    id_local: '',
    cliente_id: '',
    produtos: [{ id: '', quantidade: '' }]
  });

  const token = 'eyJhbGciOiJIUzI1NiJ9.MQ.VwCKRaYA5MsJy11qoJDzkUd42ku0vEfYVSH7x11F1pE';

  // Carregar locais e usuários
  useEffect(() => {
    async function carregarDados() {
      try {
        const [locaisRes, usuariosRes] = await Promise.all([
          api.get('/local/listar', { headers: { Authorization: `Bearer ${token}` } }),
          api.get('/user/listar', { headers: { Authorization: `Bearer ${token}` } }).catch(() => null)
        ]);

        if (locaisRes.status === 200) {
          setLocais(locaisRes.data);
        }

        // Se não houver rota de usuários, usar mock ou deixar vazio
        if (usuariosRes && usuariosRes.status === 200) {
          setUsuarios(usuariosRes.data);
        } else {
          // Mock de usuário para desenvolvimento
          setUsuarios([{ id: 1, nome: 'Usuário Admin', email: 'admin@teste.com' }]);
        }
      } catch (error) {
        console.log('Erro ao carregar dados:', error);
        // Valores padrão
        setLocais([]);
        setUsuarios([{ id: 1, nome: 'Usuário Admin', email: 'admin@teste.com' }]);
      }
    }
    carregarDados();
  }, []);

  // Abrir modal de entrada
  const abrirModalEntrada = () => {
    setModalType('entrada');
    setModalError(null);
    setFormData({
      tipo: 'ENTRADA',
      observacao: '',
      usuario_id: usuarios[0]?.id || '',
      id_local: '',
      cliente_id: '',
      produtos: [{ id: '', quantidade: '' }]
    });
    setShowModal(true);
  };

  // Abrir modal de saída
  const abrirModalSaida = () => {
    setModalType('saida');
    setModalError(null);
    setFormData({
      tipo: 'SAIDA',
      observacao: '',
      usuario_id: usuarios[0]?.id || '',
      id_local: '',
      cliente_id: '',
      produtos: [{ id: '', quantidade: '' }]
    });
    setShowModal(true);
  };

  // Fechar modal
  const fecharModal = () => {
    setShowModal(false);
    setModalError(null);
    setFormData({
      tipo: 'ENTRADA',
      observacao: '',
      usuario_id: '',
      id_local: '',
      cliente_id: '',
      produtos: [{ id: '', quantidade: '' }]
    });
  };

  // Adicionar produto ao formulário
  const adicionarProduto = () => {
    setFormData({
      ...formData,
      produtos: [...formData.produtos, { id: '', quantidade: '' }]
    });
  };

  // Remover produto do formulário
  const removerProduto = (index) => {
    const novosProdutos = formData.produtos.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      produtos: novosProdutos.length > 0 ? novosProdutos : [{ id: '', quantidade: '' }]
    });
  };

  // Atualizar produto no formulário
  const atualizarProduto = (index, field, value) => {
    const novosProdutos = [...formData.produtos];
    novosProdutos[index][field] = value;
    setFormData({
      ...formData,
      produtos: novosProdutos
    });
  };

  // Salvar movimentação
  const handleSalvar = async (e) => {
    e.preventDefault();

    // Limpar erro anterior
    setModalError(null);

    // Validações
    if (!formData.usuario_id || !formData.id_local || !formData.cliente_id) {
      setModalError('Preencha todos os campos obrigatórios');
      return;
    }

    const produtosValidos = formData.produtos.filter(p => p.id && p.quantidade);
    if (produtosValidos.length === 0) {
      setModalError('Adicione pelo menos um produto com quantidade');
      return;
    }

    try {
      const dados = {
        tipo: formData.tipo,
        observacao: formData.observacao,
        usuario_id: Number(formData.usuario_id),
        id_local: Number(formData.id_local),
        cliente_id: Number(formData.cliente_id),
        produtos: produtosValidos.map(p => ({
          id: Number(p.id),
          quantidade: Number(p.quantidade)
        }))
      };

      if (modalType === 'entrada') {
        await criarEntrada(dados);
      } else {
        await criarSaida(dados);
      }

      fecharModal();
    } catch (error) {
      // Captura o erro e exibe dentro do modal
      const errorMessage = error.response?.data?.msg || error.message || 'Erro ao salvar movimentação';
      setModalError(errorMessage);
      console.error('Erro ao salvar movimentação:', error);
    }
  };

  // Filtrar movimentações
  const movimentacoesFiltradas = movimentacoes.filter(mov => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      mov.tipo?.toLowerCase().includes(searchLower) ||
      mov.observacao?.toLowerCase().includes(searchLower) ||
      mov.id?.toString().includes(search)
    );
  });

  // Formatar data
  const formatarData = (data) => {
    if (!data) return '-';
    const date = new Date(data);
    return date.toLocaleString('pt-BR');
  };

  // Toggle expandir movimentação
  const toggleExpandir = (id) => {
    setExpandedMov(expandedMov === id ? null : id);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Controle de Movimentações</h1>
        <div className="flex gap-3">
          <button
            onClick={abrirModalEntrada}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <FiPlus /> Entrada
          </button>
          <button
            onClick={abrirModalSaida}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            <span className="text-2xl font-bold mr-1">-</span> Saída
          </button>
        </div>
      </div>

      {/* Mensagens de erro e loading (apenas para listagem) */}
      {error && !showModal && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error.toString()}
        </div>
      )}
      {loading && !showModal && (
        <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">
          Carregando movimentações...
        </div>
      )}

      {/* Barra de pesquisa */}
      <div className="mb-5">
        <div className="flex items-center bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm max-w-md">
          <FiSearch className="mr-2 text-gray-400" />
          <input
            type="text"
            className="flex-1 bg-transparent outline-none text-gray-800"
            placeholder="Buscar movimentação..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Tabela de Movimentações */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Local
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Observação
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Itens
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {movimentacoesFiltradas.length === 0 ? (
                <tr>
                  <td className="py-8 text-center text-gray-400" colSpan={7}>
                    {loading ? 'Carregando...' : 'Nenhuma movimentação encontrada.'}
                  </td>
                </tr>
              ) : (
                movimentacoesFiltradas.map((mov) => (
                  <React.Fragment key={mov.id}>
                    <tr className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => toggleExpandir(mov.id)}>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        #{mov.id}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            mov.tipo === 'ENTRADA'
                              ? 'bg-green-100 text-green-800'
                              : mov.tipo === 'SAIDA'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {mov.tipo}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatarData(mov.data_movimentacao)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {mov.LocalArmaz?.nome || mov.localarmaz_id || '-'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                        {mov.Cliente?.nome || mov.cliente_id || '-'}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-900 max-w-xs truncate">
                        {mov.observacao || '-'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-center">
                        <button className="text-blue-600 hover:text-blue-800">
                          {expandedMov === mov.id ? <FiChevronUp /> : <FiChevronDown />}
                        </button>
                      </td>
                    </tr>
                    {expandedMov === mov.id && mov.itemMovimentacaos && (
                      <tr>
                        <td colSpan={7} className="px-4 py-4 bg-gray-50">
                          <div className="space-y-2">
                            <h4 className="font-semibold text-gray-700 mb-2">Itens da Movimentação:</h4>
                            <table className="min-w-full">
                              <thead>
                                <tr className="bg-gray-100">
                                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Produto</th>
                                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Quantidade</th>
                                </tr>
                              </thead>
                              <tbody>
                                {mov.itemMovimentacaos.map((item, idx) => (
                                  <tr key={idx} className="border-b">
                                    <td className="px-3 py-2 text-sm text-gray-700">
                                      {item.Produto?.nome || `Produto ID: ${item.produto_id}`}
                                    </td>
                                    <td className="px-3 py-2 text-sm text-gray-700">
                                      {item.quantidade} {item.Produto?.unidade_medida || ''}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Entrada/Saída */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-800">
                {modalType === 'entrada' ? 'Nova Entrada de Estoque' : 'Nova Saída de Estoque'}
              </h2>
              <button
                onClick={fecharModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleSalvar} className="p-6">
              {/* Mensagem de erro dentro do modal */}
              {modalError && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                  {modalError}
                </div>
              )}
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Local de Armazenagem <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={formData.id_local}
                      onChange={(e) => setFormData({ ...formData, id_local: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                      <option value="">Selecione...</option>
                      {locais.map((local) => (
                        <option key={local.id} value={local.id}>
                          {local.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cliente/Fornecedor <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={formData.cliente_id}
                      onChange={(e) => setFormData({ ...formData, cliente_id: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                      <option value="">Selecione...</option>
                      {fornecedores.map((cliente) => (
                        <option key={cliente.id} value={cliente.id}>
                          {cliente.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Usuário <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.usuario_id}
                    onChange={(e) => setFormData({ ...formData, usuario_id: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="">Selecione...</option>
                    {usuarios.map((usuario) => (
                      <option key={usuario.id} value={usuario.id}>
                        {usuario.nome || usuario.email}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Observação
                  </label>
                  <textarea
                    value={formData.observacao}
                    onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Observações sobre a movimentação..."
                    rows={3}
                  />
                </div>

                {/* Produtos */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Produtos <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={adicionarProduto}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      + Adicionar Produto
                    </button>
                  </div>

                  <div className="space-y-3">
                    {formData.produtos.map((produto, index) => (
                      <div key={index} className="flex gap-3 items-end">
                        <div className="flex-1">
                          <label className="block text-xs text-gray-600 mb-1">Produto</label>
                          <select
                            required
                            value={produto.id}
                            onChange={(e) => atualizarProduto(index, 'id', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                          >
                            <option value="">Selecione...</option>
                            {produtos.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.nome}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="w-32">
                          <label className="block text-xs text-gray-600 mb-1">Quantidade</label>
                          <input
                            type="number"
                            min="1"
                            required
                            value={produto.quantidade}
                            onChange={(e) => atualizarProduto(index, 'quantidade', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="Qtd"
                          />
                        </div>
                        {formData.produtos.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removerProduto(index)}
                            className="px-3 py-2 text-red-600 hover:text-red-800"
                          >
                            <FiX />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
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
                  className={`px-4 py-2 text-white rounded-lg transition ${
                    modalType === 'entrada'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {modalType === 'entrada' ? 'Registrar Entrada' : 'Registrar Saída'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControleMovimentacoes;
