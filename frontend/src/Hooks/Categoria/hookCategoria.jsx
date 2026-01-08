import { useEffect, useState } from "react";
import api from "../../services/api";

export default function useCategorias() {
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const token = 'eyJhbGciOiJIUzI1NiJ9.MQ.VwCKRaYA5MsJy11qoJDzkUd42ku0vEfYVSH7x11F1pE'
    const user = {email: 'Rafudin@gmail.com', nome: 'Rafael'}
    useEffect(() => {

        // FUNÇÃO GET CATEGORIAS
        async function getCategorias() {
            try {
                const res = await api.get("/categoria/listar", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                if(res.status === 200){
                    setCategorias(res.data)
                } else if(res.status === 400){
                    // Backend retorna 400 quando não há categorias, mas não é erro
                    setCategorias([])
                    setError(null)
                }
            } catch (error) {
                // Se for 400 e não houver categorias, apenas limpa a lista
                if(error.response?.status === 400 && error.response?.data?.msg?.includes("Nenhum categoria")){
                    setCategorias([])
                    setError(null)
                } else {
                    setError(error.response?.data?.msg || error.message)
                    console.log(error.response?.data || error)
                }
            } finally {
                setLoading(false)
            }
        }

        getCategorias()
    }, [])


    // FUNÇÃO POST
    async function cadastrarCategoria(nome) {
        try {
            setError(null)
            const res = await api.post("/categoria/cadastrar",
                { nome },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.status === 200) {
                setCategorias(prevCategoria => [...prevCategoria, res.data])
            } else {
                setError(res.data?.msg || "Erro ao cadastrar categoria");
            }

        } catch (error) {
            setError(error.response?.data?.msg || error.message);
        }
    }

    // FUNÇÃO PUT
    async function editarCategoria(novaCategoria){
        try {
            setError(null)
            const res = await api.patch(`/categoria/editar/${novaCategoria.id}`,
                { nome: novaCategoria.nome },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            if (res.status === 200) {
                // Backend retorna o objeto da categoria editada
                setCategorias(prevCategoria => prevCategoria.map((p) => (p.id === novaCategoria.id ? res.data : p)))
            } else {
                setError(res.data?.msg || "Erro ao editar categoria");
            }

        } catch (error) {
            setError(error.response?.data?.msg || error.message);
        }
    }

    // FUNÇÃO DELETE 
    async function deletarCategoria(id){
        try {
            setError(null)
            const res = await api.delete(`/categoria/delete/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
             )

            if (res.status === 200) {
                setCategorias(prevCategoria => prevCategoria.filter(p => p.id !== id))
            } else {
                setError(res.data?.msg || "Erro ao deletar categoria");
            }
        } catch (error) {
            setError(error.response?.data?.msg || error.message);
        }
    }

    // BUSCAR CATEGORIAS
    async function buscarCategorias(nome) {
        try {
            setError(null)
            // Se nome estiver vazio, lista todas
            if(!nome || nome.trim() === ""){
                const res = await api.get("/categoria/listar", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.status === 200) {
                    setCategorias(res.data);
                } else if(res.status === 400){
                    setCategorias([])
                    setError(null)
                }
            } else {
                const res = await api.get(`/categoria/buscar?nome=${nome}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.status === 200) {
                    setCategorias(res.data);
                } else {
                    setCategorias([])
                    setError(null)
                }
            }
        } catch (error) {
            // Se não encontrar resultados, apenas limpa a lista
            if(error.response?.status === 400 || error.response?.status === 500){
                setCategorias([])
                setError(null)
            } else {
                setError(error.response?.data?.msg || error.message);
            }
        }
    }

    return { categorias, loading, error, cadastrarCategoria, editarCategoria, deletarCategoria, buscarCategorias }
}

