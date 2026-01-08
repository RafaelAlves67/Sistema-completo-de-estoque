import Estoque from "../models/EstoqueModel.js";
import itemMovimentacao from "../models/itemMovimentacaoModel.js";
import LocalArmaz from "../models/LocalArmazenagemModel.js";
import Movimentacao from "../models/MovimentacaoModel.js";
import Produto from "../models/ProdutoModel.js";
import Usuario from "../models/UsuarioModel.js";
import Cliente from "../models/ClienteModel.js";
import db from "../data/db.js";
import { validarQuantidade } from "../helpers/validaQuantidade.js";

export async function movimentacaoEstoqueEntrada(req, res) {
    const t = await db.transaction();

    try {
        const { tipo, observacao, usuario_id, produtos, id_local, cliente_id } = req.body;

        if (!tipo || !usuario_id || !produtos || !id_local || !cliente_id) {
            await t.rollback();
            return res.status(400).json({ msg: "Informe os campos para movimentação" });
        }

        if (!Array.isArray(produtos) || produtos.length === 0) {
            await t.rollback();
            return res.status(400).json({ msg: "Produtos deve ser um array e não pode estar vazio" });
        }

        // Verificações
        const [local, usuario, cliente] = await Promise.all([
            LocalArmaz.findByPk(id_local),
            Usuario.findByPk(usuario_id),
            Cliente.findByPk(cliente_id)
        ]);

        if (!local) {
            await t.rollback();
            return res.status(400).json({ msg: "Local de armazenagem não encontrado" });
        }
        if (!usuario) {
            await t.rollback();
            return res.status(400).json({ msg: "Usuário não encontrado" });
        }
        if (!cliente) {
            await t.rollback();
            return res.status(400).json({ msg: "Cliente não encontrado" });
        }

        // Loop de produtos
        for (let p of produtos) {

            if (!p.id) {
                await t.rollback();
                return res.status(400).json({ msg: "Produto inválido" });
            }

            const prod = await Produto.findByPk(p.id);
            if (!prod) {
                await t.rollback();
                return res.status(400).json({ msg: "Produto não encontrado" });
            }

            if (!validarQuantidade(p.quantidade)) {
                await t.rollback();
                return res.status(400).json({ msg: "Quantidade inválida!" });
            }

            const qtd = Number(p.quantidade);

            // Verifica se já existe estoque no local
            const estoqueLocal = await Estoque.findOne({
                where: { produto_id: p.id, localarmaz_id: id_local },
                transaction: t
            });

            if (!estoqueLocal) {
                await Estoque.create({
                    quantidade: qtd,
                    produto_id: p.id,
                    localarmaz_id: id_local
                }, { transaction: t });
            } else {
                estoqueLocal.quantidade += qtd;
                estoqueLocal.data_atualizacao = new Date();
                await estoqueLocal.save({ transaction: t });
            }
        }

        // Cria movimentação
        const mov = await Movimentacao.create({
            tipo: "ENTRADA",
            usuario_id,
            observacao,
            localarmaz_id: id_local,
            cliente_id
        }, { transaction: t });

        // Itens da movimentação
        const itens = produtos.map(p => ({
            produto_id: p.id,
            quantidade: Number(p.quantidade),
            movimentacao_id: mov.id
        }));

        await itemMovimentacao.bulkCreate(itens, { validate: true, transaction: t });

        await t.commit();
        return res.status(200).json({ msg: "Movimentação de entrada realizada!", mov });

    } catch (err) {
        await t.rollback();
        console.log("Erro entrada estoque:", err);
        return res.status(500).json({ msg: "Erro interno na movimentação", err });
    }
}



export async function movimentacaoEstoqueSaida(req, res) {
    const t = await db.transaction();

    try {
        const { tipo, observacao, usuario_id, produtos, id_local, cliente_id } = req.body;

        if (!tipo || !usuario_id || !id_local || !cliente_id || !produtos || produtos.length === 0) {
            await t.rollback();
            return res.status(400).json({ msg: "Campos obrigatórios não informados" });
        }

        const [local, usuario, cliente] = await Promise.all([
            LocalArmaz.findByPk(id_local),
            Usuario.findByPk(usuario_id),
            Cliente.findByPk(cliente_id)
        ]);

        if (!local) {
            await t.rollback();
            return res.status(400).json({ msg: "Local não encontrado" });
        }
        if (!usuario) {
            await t.rollback();
            return res.status(400).json({ msg: "Usuário não encontrado" });
        }
        if (!cliente) {
            await t.rollback();
            return res.status(400).json({ msg: "Cliente não encontrado" });
        }

        for (let p of produtos) {

            if (!p.id) {
                await t.rollback();
                return res.status(400).json({ msg: "Produto inválido!" });
            }
            if (!validarQuantidade(p.quantidade)) {
                await t.rollback();
                return res.status(400).json({ msg: "Quantidade inválida!" });
            }

            const qtd = Number(p.quantidade);

            const estoque = await Estoque.findOne({
                where: { produto_id: p.id, localarmaz_id: id_local },
                transaction: t
            });

            if (!estoque) {
                await t.rollback();
                return res.status(400).json({ msg: "Estoque não existe para esse produto!" });
            }

            if (estoque.quantidade < qtd) {
                await t.rollback();
                return res.status(400).json({ msg: "Saldo insuficiente para saída" });
            }

            estoque.quantidade -= qtd;
            await estoque.save({ transaction: t });
        }

        const mov = await Movimentacao.create({
            tipo: "SAIDA",
            usuario_id,
            observacao,
            localarmaz_id: id_local,
            cliente_id
        }, { transaction: t });

        const itens = produtos.map(p => ({
            produto_id: p.id,
            quantidade: Number(p.quantidade),
            movimentacao_id: mov.id
        }));

        await itemMovimentacao.bulkCreate(itens, { validate: true, transaction: t });

        await t.commit();
        return res.status(200).json({ msg: "Saída realizada!", mov });

    } catch (error) {
        await t.rollback();
        console.log("Erro saída estoque:", error);
        return res.status(500).json({ msg: "Erro interno na saída", error });
    }
}


export async function ajusteInventario(req, res) {
    const t = await db.transaction();

    try {
        const { produto_id, local_origem, local_destino, usuario_id, observacao, quantidade } = req.body;

        if (!produto_id || !local_origem || !local_destino || !usuario_id || !validarQuantidade(quantidade)) {
            await t.rollback();
            return res.status(400).json({ msg: "Campos inválidos para transferência" });
        }

        const qtd = Number(quantidade);

        const [produto, origem, destino, usuario] = await Promise.all([
            Produto.findByPk(produto_id),
            LocalArmaz.findByPk(local_origem),
            LocalArmaz.findByPk(local_destino),
            Usuario.findByPk(usuario_id)
        ]);

        if (!produto) return res.status(400).json({ msg: "Produto não encontrado" });
        if (!origem) return res.status(400).json({ msg: "Local de origem não encontrado" });
        if (!destino) return res.status(400).json({ msg: "Local de destino não encontrado" });
        if (!usuario) return res.status(400).json({ msg: "Usuário não encontrado" });

        const estoqueOrigem = await Estoque.findOne({
            where: { produto_id, localarmaz_id: local_origem },
            transaction: t
        });

        if (!estoqueOrigem) return res.status(400).json({ msg: "Sem estoque na origem" });
        if (estoqueOrigem.quantidade < qtd) return res.status(400).json({ msg: "Saldo insuficiente" });

        let estoqueDestino = await Estoque.findOne({
            where: { produto_id, localarmaz_id: local_destino },
            transaction: t
        });

        // Atualiza destino
        if (!estoqueDestino) {
            estoqueDestino = await Estoque.create({
                quantidade: qtd,
                produto_id,
                localarmaz_id: local_destino
            }, { transaction: t });
        } else {
            estoqueDestino.quantidade += qtd;
            await estoqueDestino.save({ transaction: t });
        }

        // Atualiza origem
        estoqueOrigem.quantidade -= qtd;
        await estoqueOrigem.save({ transaction: t });

        // Cria movimentação
        const mov = await Movimentacao.create({
            tipo: "TRANSFERENCIA",
            usuario_id,
            observacao,
            localarmaz_id: local_destino,
            origem_destino: local_origem
        }, { transaction: t });

        await itemMovimentacao.create({
            produto_id,
            quantidade: qtd,
            movimentacao_id: mov.id
        }, { transaction: t });

        await t.commit();
        return res.status(200).json({ msg: "Transferência realizada!", mov });

    } catch (error) {
        await t.rollback();
        console.log("Erro transferência estoque:", error);
        return res.status(500).json({ msg: "Erro interno na transferência", error });
    }
}

// LISTAR MOVIMENTAÇÕES
export async function listarMovimentacoes(req, res) {
    try {
        const movimentacoes = await Movimentacao.findAll({
            include: [
                {
                    model: LocalArmaz,
                    attributes: ['id', 'nome']
                },
                {
                    model: Cliente,
                    attributes: ['id', 'nome']
                },
                {
                    model: Usuario,
                    attributes: ['id', 'nome', 'email']
                },
                {
                    model: itemMovimentacao,
                    attributes: ['id', 'quantidade', 'produto_id'],
                    include: [{
                        model: Produto,
                        attributes: ['id', 'nome', 'unidade_medida']
                    }]
                }
            ],
            order: [['data_movimentacao', 'DESC']]
        });

        if (movimentacoes.length === 0) {
            return res.status(400).json({ msg: "Nenhuma movimentação encontrada!" });
        }

        return res.status(200).json(movimentacoes);
    } catch (error) {
        console.log("Erro na rota de listar movimentações => ", error);
        return res.status(500).json({ msg: "Erro na rota de listar movimentações => ", error });
    }
}
