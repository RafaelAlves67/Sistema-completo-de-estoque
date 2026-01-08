export function validarQuantidade(qtd) {
    const n = Number(qtd);
    return !(isNaN(n) || n <= 0);
}