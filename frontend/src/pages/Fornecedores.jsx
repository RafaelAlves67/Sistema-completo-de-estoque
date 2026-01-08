import { useState, useEffect } from "react";
import useFornecedores from "../Hooks/Fornecedores/hookForncedores";
import buscarCEP from "../Hooks/hookCEP";

export default function Fornecedores() {
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // imports funcoes hook
  const {
    fornecedores,
    loading,
    error,
    cadastrarFornecedor,
    editarFornecedor,
    deletarFornecedor,
    buscarFornecedores,
    pesquisarFornecedores,
  } = useFornecedores();

  // Carrega a lista ao abrir a página
  useEffect(() => {
    buscarFornecedores();
  }, []);

  const [formData, setFormData] = useState({
    nome: "",
    cep: "",
    numero: "",
    endereco: "",
    complemento: "",
    cidade: "",
    estado: "",
    pais: "",
    cnpj: "",
    cpf: "",
    tipo: "Jurídica", // Valor padrão obrigatório
    status: "Ativo",
  });

  // Função para pesquisar fornecedores
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    pesquisarFornecedores(searchTerm.trim());
  };

  // Preenche dados do CEP
  const preencherEnderecoPorCep = async (cep) => {
    if (cep && cep.length === 8) {
      try {
        const cepData = await buscarCEP(cep);
        if (cepData && !cepData.erro) {
          setFormData((prev) => ({
            ...prev,
            endereco: cepData.logradouro || "",
            complemento: cepData.complemento || "",
            cidade: cepData.localidade || "",
            estado: cepData.uf || "",
            pais: "Brasil",
          }));
        }
      } catch (error) {
        alert("Não foi possível encontrar o CEP.");
      }
    }
  };

  // Observa alteração no cep
  useEffect(() => {
    if (formData.cep && formData.cep.length === 8) {
      preencherEnderecoPorCep(formData.cep);
    }
    // eslint-disable-next-line
  }, [formData.cep]);

  // HANDLERS
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((old) => ({ ...old, [name]: value }));
  };

  // Clique para cadastrar novo
  function onNovoCadastro() {
    setShowForm(true);
    setIsEditing(false);
    setEditId(null);
    limparFormulario();
  }

  // Clique em editar fornecedor
  function onEditarFornecedor(f) {
    setFormData({
      nome: f.nome || "",
      cep: String(f.cep || ""),
      numero: f.numero || "",
      endereco: f.endereco || "",
      complemento: f.complemento || "",
      cidade: f.cidade || "",
      estado: f.estado || "",
      pais: f.pais || "",
      cnpj: f.cnpj || f.cpf || "", // Pode ser cnpj ou cpf
      cpf: f.cpf || "",
      tipo: f.tipo || "Jurídica",
      status: f.status || "Ativo",
    });
    setShowForm(true);
    setIsEditing(true);
    setEditId(f.id);
  }

  // Clique em excluir
  function onExcluirFornecedor(id) {
    if (window.confirm("Tem certeza que deseja excluir este fornecedor?")) {
      deletarFornecedor(id);
    }
  }

  // Salvar cadastro ou edição
  async function handleSubmit(e) {
    e.preventDefault();

    if (!formData.tipo || (formData.tipo !== "Jurídica" && formData.tipo !== "Física")) {
      alert("Por favor, selecione o tipo (Física ou Jurídica)");
      return;
    }

    // Enviar o CEP apenas com números (tirar traço, pontos, letras etc)
    let cepFormatado = formData.cep.replace(/\D/g, '');

    const dados = {
      nome: formData.nome,
      cep: cepFormatado,
      numero: formData.numero,
      endereco: formData.endereco,
      complemento: formData.complemento || "",
      cidade: formData.cidade,
      estado: formData.estado,
      pais: formData.pais,
      tipo: formData.tipo,
      ...(formData.tipo === "Jurídica"
        ? { cnpj: formData.cnpj, cpf: null }
        : { cpf: formData.cnpj.replace(/\D/g, ''), cnpj: null }
      )
    };

    if (isEditing) {
      await editarFornecedor(dados, editId);
    } else {
      await cadastrarFornecedor(dados);
    }

    limparFormulario();
    setShowForm(false);
    setIsEditing(false);
    setEditId(null);
    buscarFornecedores();
  }

  function limparFormulario() {
    setFormData({
      nome: "",
      cep: "",
      numero: "",
      endereco: "",
      complemento: "",
      cidade: "",
      estado: "",
      pais: "",
      cnpj: "",
      cpf: "",
      tipo: "Jurídica",
      status: "Ativo",
    });
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-3">
        <h2 className="text-2xl font-semibold text-gray-800 text-center flex-1">
          {showForm
            ? isEditing
              ? "Editar Fornecedor"
              : "Cadastrar Fornecedor"
            : "Lista de Fornecedores"}
        </h2>
        {!showForm && (
          <div className="flex flex-col md:flex-row gap-2 items-center">
            <button
              onClick={onNovoCadastro}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition whitespace-nowrap"
            >
              Cadastrar Fornecedor
            </button>
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center bg-white rounded-lg shadow border px-2 py-1 gap-2 md:ml-3 w-full md:w-auto max-w-sm"
            >
              <input
                type="text"
                className="flex-1 outline-none py-1 px-3 rounded-md text-gray-700"
                placeholder="Pesquise pelo nome"
                value={searchTerm}
                onChange={handleSearchChange}
              />
              <button
                type="submit"
                className="p-2 bg-blue-600 hover:bg-blue-700 transition text-white rounded-md flex items-center"
                title="Pesquisar"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1116.65 6.65a7.5 7.5 0 010 10.6z" />
                </svg>
              </button>
              {/* Limpar pesquisa */}
              {searchTerm && (
                <button
                  type="button"
                  className="ml-1 p-1 text-gray-400 hover:text-red-500"
                  title="Limpar pesquisa"
                  onClick={() => {
                    setSearchTerm("");
                    buscarFornecedores();
                  }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </form>
          </div>
        )}
      </div>

      {/* FORMULÁRIO DE CADASTRO/EDIÇÃO */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-lg rounded-2xl p-6 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 mb-10"
        >
          {/* CAMPOS DO FORMULÁRIO */}
          {[
            { name: "nome", label: "Nome" },
            { name: "cnpj", label: formData.tipo === "Jurídica" ? "CNPJ" : "CPF", placeholder: formData.tipo === "Jurídica" ? "00.000.000/0000-00" : "000.000.000-00" },
            { name: "cep", label: "CEP" },
            { name: "numero", label: "Número" },
            { name: "endereco", label: "Endereço", col: 2 },
            { name: "complemento", label: "Complemento" },
            { name: "cidade", label: "Cidade" },
            { name: "estado", label: "Estado" },
            { name: "pais", label: "País" },
          ].map((field) => (
            <div
              key={field.name}
              className={field.col === 2 ? "md:col-span-2" : ""}
            >
              <label className="block mb-1 text-sm font-medium text-gray-700">
                {field.label}
              </label>
              <input
                type="text"
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                required={field.name !== "complemento"}
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          ))}

          {/* Tipo */}
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Tipo <span className="text-red-500">*</span>
            </label>
            <select
              name="tipo"
              value={formData.tipo || "Jurídica"}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="Jurídica">Jurídica</option>
              <option value="Física">Física</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="Ativo">Ativo</option>
              <option value="Desativado">Desativado</option>
              <option value="Bloqueado">Bloqueado</option>
            </select>
          </div>

          {/* Botões */}
          <div className="md:col-span-2 flex justify-end mt-4 space-x-3">
            <button
              type="button"
              onClick={() => {
                limparFormulario();
                setShowForm(false);
                setIsEditing(false);
                setEditId(null);
              }}
              className="px-6 py-2 border border-gray-400 text-gray-700 rounded-lg hover:bg-gray-100 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              {isEditing ? "Salvar Alterações" : "Salvar"}
            </button>
          </div>
        </form>
      )}

      {/* LISTAGEM DE FORNECEDORES */}
      {!showForm && (
        <div className="bg-white shadow-md rounded-xl overflow-hidden">
          <table className="min-w-full text-left border-collapse">
            <thead className="bg-blue-100 text-gray-700">
              <tr>
                <th className="p-3">Nome</th>
                <th className="p-3">CNPJ/CPF</th>
                <th className="p-3">Cidade</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-center">Ações</th>
              </tr>
            </thead>
            <tbody>
              {(!fornecedores || fornecedores.length === 0) ? (
                <tr>
                  <td colSpan="6" className="text-center p-4 text-gray-500">
                    {error && (
                      <div className="text-red-600 mb-4">{error.toString()}</div>
                    )}
                    {loading && (
                      <div className="text-gray-600 mb-4">Carregando fornecedores...</div>
                    )}
                  </td>
                </tr>
              ) : (
                fornecedores.map((f) => (
                  <tr
                    key={f.id}
                    className="border-t hover:bg-gray-50 transition"
                  >
                    <td className="p-3">{f.nome}</td>
                    <td className="p-3">{f.cnpj}</td>
                    <td className="p-3">{f.cidade}</td>
                    <td className="p-3">{f.estado}</td>
                    <td className="p-3">
                      <span
                        className={`px-3 py-1 rounded-full text-sm ${
                          f.status === "Ativo"
                            ? "bg-green-100 text-green-700"
                            : f.status === "Bloqueado"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {f.status}
                      </span>
                    </td>
                    <td className="p-3 flex gap-2 justify-center">
                      <button
                        type="button"
                        className="bg-green-100 text-green-800 rounded p-2 hover:bg-green-200 transition text-sm"
                        title="Editar"
                        onClick={() => onEditarFornecedor(f)}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="inline w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 11l6 6M12 21H6a2 2 0 01-2-2v-6a2 2 0 012-2h6a2 2 0 012 2v6a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="bg-red-100 text-red-800 rounded p-2 hover:bg-red-200 transition text-sm"
                        title="Excluir"
                        onClick={() => onExcluirFornecedor(f.id)}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="inline w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              )}
              {error && <p className="text-red-600">{error.toString()}</p>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
