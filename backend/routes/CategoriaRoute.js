import express from 'express'
import { authToken } from '../helpers/authToken.js'
import { buscarCategoria, criarCategoria, editarCategoria, excluirCategoria, listarCategorias } from '../controllers/CategoriaController.js'

const categoriaRoute = express.Router()

categoriaRoute.get('/listar', authToken, listarCategorias)
categoriaRoute.get('/buscar', authToken, buscarCategoria)
categoriaRoute.post('/cadastrar', authToken, criarCategoria)
categoriaRoute.delete('/delete/:id', authToken, excluirCategoria)
categoriaRoute.patch('/editar/:id', authToken, editarCategoria)

export default categoriaRoute