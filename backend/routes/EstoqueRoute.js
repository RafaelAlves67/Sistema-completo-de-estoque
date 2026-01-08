import express from 'express'
import { authToken } from '../helpers/authToken.js'
import { listarEstoque } from '../controllers/EstoqueController.js'

const estoqueRoute = express.Router()

estoqueRoute.get('/listar', authToken, listarEstoque)

export default estoqueRoute



