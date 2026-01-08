import cors from 'cors'
import express from 'express' 
import db from './data/db.js'

// models
import Produto from './models/ProdutoModel.js'
import Estoque from './models/EstoqueModel.js'
import Marca from './models/MarcaModel.js'
import Movimentacao from './models/MovimentacaoModel.js'
import Usuario from './models/UsuarioModel.js'
import Categoria from './models/CategoriaModel.js'

// relacionamentos - IMPORTAR DEPOIS DOS MODELS
import './relacionamentos/associations.js'

// rotas
import userRoute from './routes/usuarioRoute.js'
import produtoRoute from './routes/ProdutoRoute.js'
import categoriaRoute from './routes/CategoriaRoute.js'
import LocalRoute from './routes/LocalArmazenagemRoute.js'
import movRoute from './routes/MovimentacaoRoute.js'
import clienteRoute from './routes/ClienteRoute.js'
import marcaRoute from './routes/MarcaRoute.js'
import estoqueRoute from './routes/EstoqueRoute.js'


const app = express()

app.use(cors())
app.use(express.json())

// rotas
app.use('/user', userRoute)
app.use('/produto', produtoRoute)
app.use('/categoria', categoriaRoute)
app.use('/local', LocalRoute)
app.use('/movimentacao', movRoute)
app.use('/cliente', clienteRoute)
app.use('/marca', marcaRoute)
app.use('/estoque', estoqueRoute)


async function connectBanco(){
    try {
        await db.sync({alter: true});
        console.log("Banco sicronizado...")

        app.listen(3000, () => {
        console.log("Rodando servidor na porta 3000...")   
        })
    }catch(error) {
        console.log("Erro no servidor => ", error)
    }
}

connectBanco();

