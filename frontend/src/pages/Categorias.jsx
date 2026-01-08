import React, { useEffect, useState } from "react";
import axios from "axios";
import { Plus, Pencil, Trash2 } from "lucide-react";

// IMPORT HOOK 
import useCategorias from "../Hooks/Categoria/hookCategoria";

const Categorias = () => {
  const [modalAberto, setModalAberto] = useState(false);
  const [novaCategoria, setNovaCategoria] = useState({ id: null, nome: "" });
  const [pesquisa, setPesquisa] = useState("")

// import propriedades hook 
const {categorias, loading, error, cadastrarCategoria, deletarCategoria, editarCategoria, buscarCategorias} = useCategorias()


  //  Abrir modal (novo ou editar)
  const abrirModal = (categoria = { id: null, nome: "" }) => {
    setNovaCategoria(categoria);
    setModalAberto(true);
  };

  //  Fechar modal
  const fecharModal = () => {
    setModalAberto(false);
    setNovaCategoria({ id: null, nome: "" });
  };

  //  Salvar categoria
  const salvarCategoria = async () => {
    try {
      if (novaCategoria.id) {
        // FUNÇÃO DE EDITAR
        await editarCategoria(novaCategoria)
      } else {
        await cadastrarCategoria(novaCategoria.nome)
      }
      fecharModal();
    } catch (error) {
      console.error("Erro ao salvar categoria:", error);
    }
  };

  //  Excluir categoria
  const excluirCategoria = async (id) => {
    if (window.confirm("Deseja realmente excluir esta categoria?")) {
      try {
        await deletarCategoria(id);
      } catch (error) {
        console.error("Erro ao excluir categoria:", error);
      }
    }
  };

  // PESQUISAR
  useEffect(() => {
  const delayDebounce = setTimeout(() => {
    buscarCategorias(pesquisa); // chama a função do hook
  }, 500); // espera 500ms após digitar

  return () => clearTimeout(delayDebounce); // limpa timeout se digitar novamente
}, [pesquisa]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">Categorias</h1>

      <div className="bg-white p-6 mt-6 rounded-lg shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <p className="text-gray-600">Gerencie aqui as categorias de produtos.</p>
          <button
            onClick={() => abrirModal()}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            <Plus size={18} /> Nova Categoria
          </button>
        </div>

        <div className="mb-4 relative">
  <input
    type="text"
    placeholder="Pesquisar categoria..."
    value={pesquisa}
    onChange={(e) => setPesquisa(e.target.value)}
    className="w-full border border-gray-300 rounded-md p-2 pr-10" // espaço para o X
  />

  {pesquisa && (
    <button
      onClick={() => {
        setPesquisa(""); // limpa o campo
        buscarCategorias(""); // recarrega todas as categorias
      }}
      className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
    >
      ✕
    </button>
  )}
</div>



        <table className="min-w-full bg-white border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-4 py-2 border-b">ID</th>
              <th className="px-4 py-2 border-b">Nome</th>
              <th className="px-4 py-2 border-b text-right">Ações</th>
            </tr>
          </thead>
         
         <tbody>
  {categorias.length > 0 ? (
    categorias.map((cat) => (
      <tr key={cat.id} className="hover:bg-gray-50">
        <td className="px-4 py-2 border-b">{cat.id}</td>
        <td className="px-4 py-2 border-b">{cat.nome}</td>
        <td className="px-4 py-2 border-b text-right">
          <button onClick={() => abrirModal(cat)} className="text-blue-600 hover:text-blue-800 mr-3">
            <Pencil size={18} />
          </button>
          <button onClick={() => excluirCategoria(cat.id)} className="text-red-600 hover:text-red-800">
            <Trash2 size={18} />
          </button>
        </td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="3" className="text-center py-4 text-gray-500">
        {error || "Nenhuma categoria encontrada"}
      </td>
    </tr>
  )}
</tbody>

        </table>
      </div>

      {/* 🔹 Modal */}
      {modalAberto && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">
              {novaCategoria.id ? "Editar Categoria" : "Nova Categoria"}
            </h2>
            <input
              type="text"
              placeholder="Nome da categoria"
              value={novaCategoria.nome}
              onChange={(e) =>
                setNovaCategoria({ ...novaCategoria, nome: e.target.value })
              }
              className="w-full border border-gray-300 rounded-md p-2 mb-4"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={fecharModal}
                className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
              >
                Cancelar
              </button>
              <button
                onClick={salvarCategoria}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categorias;
