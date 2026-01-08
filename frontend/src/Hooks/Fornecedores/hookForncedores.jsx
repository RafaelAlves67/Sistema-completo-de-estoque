import { useEffect, useState } from "react";
import api from "../../services/api";


export default function useFornecedores(){

    const [fornecedores, setFornecedores] = useState([])
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const token = 'eyJhbGciOiJIUzI1NiJ9.MQ.VwCKRaYA5MsJy11qoJDzkUd42ku0vEfYVSH7x11F1pE'
    const user = {email: 'Rafudin@gmail.com', nome: 'Rafael'}
    useEffect(() => {
        async function getFornecedores(){
            try {
                 const res = await api.get("/cliente/listar", {
                headers: {
                        Authorization: `Bearer ${token}`
                    }
            })
           
            setFornecedores(res.data)
           
           
            } catch (error) {
                
               setError(error)
            }finally{
                setLoading(false)
            }
        }

        getFornecedores();
    }, [])

    async function cadastrarFornecedor(fornecedor){
        try {
            const {nome, endereco, cidade, estado, pais, cnpj, numero, cep, complemento, cpf, tipo} = fornecedor; 
            console.log({nome, endereco, cidade, estado, pais, cnpj, numero, cep, complemento, cpf, tipo})
            setError(null)
            const res = await api.post("/cliente/cadastrar", {nome, endereco, cidade, estado, pais, cnpj, numero, cep, complemento, cpf, tipo}, {
                headers: { Authorization: `Bearer ${token}` }
            })
            console.log("FORNECEDORES DA API:", res.data)
            if(res.status === 200){
                setFornecedores(prevFornecedores => [...prevFornecedores, res.data])
            }
            else{
                console.log(res.data)
                setError(res.data.msg)
            }
        } catch (error) {
            console.log(error)
        }
    }

    async function editarFornecedor(fornecedor, id){
        try {
            const {nome, endereco, cidade, estado, pais, cnpj, numero, cep, complemento, cpf, tipo} = fornecedor;
            setError(null)
            const res = await api.put(`/cliente/editar/${id}`, {nome, endereco, cidade, estado, pais, cnpj, numero, cep, complemento, cpf, tipo}, {
                headers: { Authorization: `Bearer ${token}` }
            })
            if(res.status === 200){
                // Backend retorna { msg: "Cliente atualizado!", clienteEditado }
                const clienteEditado = res.data.clienteEditado || res.data
                setFornecedores(prevFornecedores => prevFornecedores.map(f => f.id === id ? clienteEditado : f))
            }
            else{
                console.log(res.data)
                setError(res.data.msg)
            }
        } catch (error) {
            console.log(error)
            setError(error.response?.data?.msg || error.message)
        }
    }

    async function deletarFornecedor(id){
        try {
            setError(null)
            const res = await api.delete(`/cliente/delete/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            if(res.status === 200){
                setFornecedores(prevFornecedores => prevFornecedores.filter(f => f.id !== id))
            }
            else{
                setError(res.data.msg)
            }
        } catch (error) {
            console.log(error)
            setError(error.response?.data?.msg || error.message)
        }
    }

    async function buscarFornecedores(pesquisa = ""){
        try {
            setLoading(true)
            setError(null)
            const endpoint = pesquisa ? `/cliente/buscar/${pesquisa}` : "/cliente/listar"
            const res = await api.get(endpoint, {
                headers: { Authorization: `Bearer ${token}` }
            })
            if(res.status === 200){
                setFornecedores(res.data)
            } else if(res.status === 400){
                // Backend retorna 400 quando não há resultados, mas não é erro
                setFornecedores([])
                setError(null)
            }
            else{
                setError(res.data.msg)
            }
        } catch (error) {
            // Se for 400 e não houver resultados, apenas limpa a lista
            if(error.response?.status === 400 && error.response?.data?.msg?.includes("Nenhum cliente")){
                setFornecedores([])
                setError(null)
            } else {
                console.log(error)
                setError(error.response?.data?.msg || error.message)
            }
        } finally {
            setLoading(false)
        }
    }

    async function pesquisarFornecedores(pesquisa){
        try {
            setLoading(true)
            setError(null)
            const res = await api.get(`/cliente/buscar/${pesquisa}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            if(res.status === 200){
                setFornecedores(res.data)
            }
            
        } catch (error) {
            setFornecedores([]);
        } finally {
            setLoading(false)
        }
    }

    return {fornecedores, loading, error, cadastrarFornecedor, editarFornecedor, deletarFornecedor, buscarFornecedores, pesquisarFornecedores}
}