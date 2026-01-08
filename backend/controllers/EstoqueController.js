import Estoque from "../models/EstoqueModel.js";
import Produto from "../models/ProdutoModel.js";
import Categoria from "../models/CategoriaModel.js";
import LocalArmaz from "../models/LocalArmazenagemModel.js";

export async function listarEstoque(req, res) {
    try {
        const estoques = await Estoque.findAll({
            include: [
                {
                    model: Produto,
                    attributes: ['id', 'nome', 'preco', 'unidade_medida', 'ativo'],
                    include: [{
                        model: Categoria,
                        as: "Categoria",
                        attributes: ['id', 'nome']
                    }]
                },
                {
                    model: LocalArmaz,
                    attributes: ['id', 'nome']
                }
            ],
            order: [['data_atualizacao', 'DESC']]
        });

        if (estoques.length === 0) {
            return res.status(400).json({ msg: "Nenhum item em estoque!" });
        }

        return res.status(200).json(estoques);
    } catch (error) {
        console.log("Erro na rota de listar estoque => ", error);
        return res.status(500).json({ msg: "Erro na rota de listar estoque => ", error });
    }
}



