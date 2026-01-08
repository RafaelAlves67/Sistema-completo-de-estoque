import { useEffect, useState } from "react";
import api from "../../services/api";

export default function useMovimentacoes() {
    const [movimentacoes, setMovimentacoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const token = 'eyJhbGciOiJIUzI1NiJ9.MQ.VwCKRaYA5MsJy11qoJDzkUd42ku0vEfYVSH7x11F1pE'

    useEffect(() => {
        listarMovimentacoes();
    }, [])

    // FUNÇÃO LISTAR MOVIMENTAÇÕES
    async function listarMovimentacoes() {
        try {
            setLoading(true);
            setError(null);
            // Nota: Esta rota precisa ser criada no backend
            // Por enquanto, retorna array vazio se a rota não existir
            const res = await api.get("/movimentacao/listar", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if(res.status === 200){
                setMovimentacoes(res.data)
            } else if(res.status === 400){
                setMovimentacoes([])
                setError(null)
            }
        } catch (error) {
            // Se a rota não existir ainda, apenas retorna array vazio
            if(error.response?.status === 404 || error.response?.status === 400){
                setMovimentacoes([])
                setError(null)
            } else {
                setError(error.response?.data?.msg || error.message)
                console.log(error.response?.data || error)
            }
        } finally {
            setLoading(false)
        }
    }

    // FUNÇÃO ENTRADA
    async function criarEntrada(dados) {
        try {
            setError(null)
            const res = await api.put("/movimentacao/entrada", dados, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.status === 200) {
                // Recarrega a lista após criar
                await listarMovimentacoes();
                return res.data
            } else {
                setError(res.data?.msg || "Erro ao criar entrada");
            }

        } catch (error) {
            setError(error.response?.data?.msg || error.message);
            throw error
        }
    }

    // FUNÇÃO SAÍDA
    async function criarSaida(dados) {
        try {
            setError(null)
            const res = await api.put("/movimentacao/saida", dados, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.status === 200) {
                // Recarrega a lista após criar
                await listarMovimentacoes();
                return res.data
            } else {
                setError(res.data?.msg || "Erro ao criar saída");
            }

        } catch (error) {
            setError(error.response?.data?.msg || error.message);
            throw error
        }
    }

    // FUNÇÃO TRANSFERÊNCIA
    async function criarTransferencia(dados) {
        try {
            setError(null)
            const res = await api.put("/movimentacao/ajuste", dados, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.status === 200) {
                // Recarrega a lista após criar
                await listarMovimentacoes();
                return res.data
            } else {
                setError(res.data?.msg || "Erro ao criar transferência");
            }

        } catch (error) {
            setError(error.response?.data?.msg || error.message);
            throw error
        }
    }

    return { 
        movimentacoes, 
        loading, 
        error, 
        criarEntrada, 
        criarSaida, 
        criarTransferencia,
        listarMovimentacoes
    }
}

