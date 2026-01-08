import { useEffect, useState } from "react";
import api from "../../services/api";

export default function useProdutos() {
    const [produtos, setProdutos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const token = 'eyJhbGciOiJIUzI1NiJ9.MQ.VwCKRaYA5MsJy11qoJDzkUd42ku0vEfYVSH7x11F1pE'

    useEffect(() => {
        async function getProdutos() {
            try {
                const res = await api.get("/produto/listar", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                if(res.status === 200){
                    setProdutos(res.data)
                } else if(res.status === 400){
                    // Backend retorna 400 quando não há produtos, mas não é erro
                    setProdutos([])
                    setError(null)
                }
            } catch (error) {
                // Se for 400 e não houver produtos, apenas limpa a lista
                if(error.response?.status === 400 && error.response?.data?.msg?.includes("Nenhum produto")){
                    setProdutos([])
                    setError(null)
                } else {
                    setError(error.response?.data?.msg || error.message)
                    console.log(error.response?.data || error)
                }
            } finally {
                setLoading(false)
            }
        }

        getProdutos()
    }, [])

    // FUNÇÃO POST
    async function cadastrarProduto(produto) {
        try {
            setError(null)
            const res = await api.post("/produto/cadastrar",
                produto,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.status === 200) {
                const novoProduto = res.data
                setProdutos(prevProdutos => [...prevProdutos, novoProduto])
                return novoProduto
            } else {
                setError(res.data?.msg || "Erro ao cadastrar produto");
            }

        } catch (error) {
            setError(error.response?.data?.msg || error.message);
            throw error
        }
    }

    // FUNÇÃO PATCH
    async function editarProduto(produtoEditado){
        try {
            setError(null)
            const res = await api.patch(`/produto/editar/${produtoEditado.id}`,
                {
                    nome: produtoEditado.nome,
                    descricao: produtoEditado.descricao,
                    preco: produtoEditado.preco,
                    unidade_medida: produtoEditado.unidade_medida,
                    ativo: produtoEditado.ativo,
                    categoria_id: produtoEditado.categoria_id
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (res.status === 200) {
                // Backend retorna {msg: "Produto editado => ", produtoEdicao}
                const produtoAtualizado = res.data.produtoEdicao || res.data
                setProdutos(prevProdutos => prevProdutos.map((p) => (p.id === produtoEditado.id ? produtoAtualizado : p)))
                return produtoAtualizado
            } else {
                setError(res.data?.msg || "Erro ao editar produto");
            }

        } catch (error) {
            setError(error.response?.data?.msg || error.message);
            throw error
        }
    }

    // FUNÇÃO DELETE 
    async function deletarProduto(id){
        try {
            setError(null)
            const res = await api.delete(`/produto/excluir/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
             )

            if (res.status === 200) {
                setProdutos(prevProdutos => prevProdutos.filter(p => p.id !== id))
            } else {
                setError(res.data?.msg || "Erro ao deletar produto");
            }
        } catch (error) {
            setError(error.response?.data?.msg || error.message);
            throw error
        }
    }

    // BUSCAR PRODUTOS
    async function buscarProdutos(nome) {
        try {
            setError(null)
            setLoading(true)
            // Se nome estiver vazio, lista todas
            if(!nome || nome.trim() === ""){
                const res = await api.get("/produto/listar", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.status === 200) {
                    setProdutos(res.data);
                } else if(res.status === 400){
                    setProdutos([])
                    setError(null)
                }
            } else {
                // Backend espera nome como query param
                const res = await api.get(`/produto/pesquisar?nome=${encodeURIComponent(nome)}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.status === 200) {
                    setProdutos(res.data);
                } else {
                    setProdutos([])
                    setError(null)
                }
            }
        } catch (error) {
            // Se não encontrar resultados, apenas limpa a lista
            if(error.response?.status === 400 || error.response?.status === 500){
                setProdutos([])
                setError(null)
            } else {
                setError(error.response?.data?.msg || error.message);
            }
        } finally {
            setLoading(false)
        }
    }

    return { produtos, loading, error, cadastrarProduto, editarProduto, deletarProduto, buscarProdutos }
}

