// ÚNICO arquivo que conversa com o Local Storage.
// Ninguém mais no projeto usa `localStorage` direto: todo mundo passa por aqui.
// Se um dia trocarmos o Local Storage por um servidor, só este arquivo muda.

import {
  SEED_VERSAO,
  unidades,
  categorias,
  grupos,
  produtos,
  opcoes,
} from "../data/seed";

const PREFIXO = "leal:"; // todas as nossas chaves começam com isso, para não misturar com outras

// Nomes das "gavetas" de listas
export const COLECOES = {
  UNIDADES: "unidades",
  CATEGORIAS: "categorias",
  GRUPOS: "grupos",
  PRODUTOS: "produtos",
  OPCOES: "opcoes",
  PEDIDOS: "pedidos",
};

// ---------- Funções internas (só este arquivo usa) ----------

function ler(chave, padrao) {
  try {
    const texto = localStorage.getItem(PREFIXO + chave);
    return texto === null ? padrao : JSON.parse(texto);
  } catch {
    return padrao; // se o dado estiver corrompido, devolve o valor padrão
  }
}

function salvar(chave, valor) {
  localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
}

// ---------- Início ----------

// Chame uma vez, no main.jsx, antes de o app abrir.
// Copia o cardápio (seed) para o Local Storage se ainda não estiver lá
// ou se a versão do seed mudou. Pedidos e carrinho NUNCA são apagados aqui.
export function iniciarDados() {
  if (ler("seedVersao", null) === SEED_VERSAO) return;
  salvar(COLECOES.UNIDADES, unidades);
  salvar(COLECOES.CATEGORIAS, categorias);
  salvar(COLECOES.GRUPOS, grupos);
  salvar(COLECOES.PRODUTOS, produtos);
  salvar(COLECOES.OPCOES, opcoes);
  salvar("seedVersao", SEED_VERSAO);
}

// Apaga tudo que é do nosso app e recarrega o seed (bom para testes)
export function resetarTudo() {
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const chave = localStorage.key(i);
    if (chave.startsWith(PREFIXO)) localStorage.removeItem(chave);
  }
  iniciarDados();
}

// ---------- Listas (produtos, opções, pedidos...) ----------

// Cria um id único para dados novos
export function gerarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Devolve a lista inteira. Ex.: listar(COLECOES.PRODUTOS)
export function listar(colecao) {
  return ler(colecao, []);
}

// Devolve um item pelo id, ou undefined se não existir
export function buscarPorId(colecao, id) {
  return listar(colecao).find((item) => item.id === id);
}

// Cria ou atualiza. Se o item não tem id, cria um novo. Devolve o item salvo.
export function salvarItem(colecao, item) {
  const lista = listar(colecao);
  const itemSalvo = item.id ? item : { ...item, id: gerarId() };
  const posicao = lista.findIndex((existente) => existente.id === itemSalvo.id);
  if (posicao >= 0) {
    lista[posicao] = itemSalvo;
  } else {
    lista.push(itemSalvo);
  }
  salvar(colecao, lista);
  return itemSalvo;
}

// Remove um item pelo id
export function removerItem(colecao, id) {
  salvar(
    colecao,
    listar(colecao).filter((item) => item.id !== id),
  );
}

// ---------- Unidade escolhida pelo cliente ----------

// Devolve o id da unidade (ex.: 'beira-rio') ou null se ainda não escolheu
export function getUnidadeSelecionada() {
  return ler("unidadeSelecionada", null);
}

export function setUnidadeSelecionada(unidadeId) {
  salvar("unidadeSelecionada", unidadeId);
}

// ---------- Carrinho ----------

export function getCarrinho() {
  return ler("carrinho", []);
}

export function salvarCarrinho(itens) {
  salvar("carrinho", itens);
}

export function limparCarrinho() {
  salvar("carrinho", []);
}

// ---------- Login do admin (trava simples, sem backend) ----------

export function estaLogadoAdmin() {
  return ler("adminLogado", false);
}

export function setLogadoAdmin(valor) {
  salvar("adminLogado", valor);
}
