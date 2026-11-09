import { buscarPorId, COLECOES } from "../services/storage";

// Transforma um item do carrinho (só ids) em algo que dá pra mostrar na tela
export function detalharItem(item) {
  const produto = buscarPorId(COLECOES.PRODUTOS, item.produtoId);
  if (!produto) return null;

  const tamanho = produto.tamanhos.find((t) => t.id === item.tamanhoId);
  if (!tamanho) return null;

  const nomesEscolhas = [];

  Object.keys(item.escolhas).forEach((grupoId) => {
    item.escolhas[grupoId].forEach((opcaoId) => {
      const opcao = buscarPorId(COLECOES.OPCOES, opcaoId);
      if (opcao) nomesEscolhas.push(opcao.nome);
    });
  });

  // Sem adicionais: o limite do tamanho bloqueia o que passar dele
  const precoUnitario = tamanho.preco;

  return {
    idItem: item.idItem,
    nomeProduto: produto.nome,
    nomeTamanho: tamanho.nome,
    escolhas: nomesEscolhas,
    quantidade: item.quantidade,
    colherDescartavel: item.colherDescartavel,
    observacao: item.observacao,
    precoUnitario,
    subtotal: precoUnitario * item.quantidade,
  };
}

export function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
