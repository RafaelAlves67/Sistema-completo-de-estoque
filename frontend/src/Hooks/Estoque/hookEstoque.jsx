import { useEffect, useState } from "react";
import api from "../../services/api";

export default function useEstoque() {
    const [estoques, setEstoques] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const token = 'eyJhbGciOiJIUzI1NiJ9.MQ.VwCKRaYA5MsJy11qoJDzkUd42ku0vEfYVSH7x11F1pE'

    useEffect(() => {
        async function getEstoque() {
            try {
                setLoading(true);
                const res = await api.get("/estoque/listar", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                if(res.status === 200){
                    setEstoques(res.data)
                    setError(null)
                } else if(res.status === 400){
                    // Backend retorna 400 quando não há estoque, mas não é erro
                    setEstoques([])
                    setError(null)
                }
            } catch (error) {
                // Se for 400 e não houver estoque, apenas limpa a lista
                if(error.response?.status === 400 && error.response?.data?.msg?.includes("Nenhum item")){
                    setEstoques([])
                    setError(null)
                } else {
                    setError(error.response?.data?.msg || error.message)
                    console.log(error.response?.data || error)
                }
            } finally {
                setLoading(false)
            }
        }

        getEstoque()
    }, [])

    // Função para recarregar estoque
    async function recarregarEstoque() {
        try {
            setLoading(true);
            setError(null);
            const res = await api.get("/estoque/listar", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if(res.status === 200){
                setEstoques(res.data)
                setError(null)
            } else if(res.status === 400){
                setEstoques([])
                setError(null)
            }
        } catch (error) {
            if(error.response?.status === 400 && error.response?.data?.msg?.includes("Nenhum item")){
                setEstoques([])
                setError(null)
            } else {
                setError(error.response?.data?.msg || error.message)
            }
        } finally {
            setLoading(false)
        }
    }

    return { estoques, loading, error, recarregarEstoque }
}



