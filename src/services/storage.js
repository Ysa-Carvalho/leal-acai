/**
 * storage.js — Camada única de acesso ao LocalStorage
 *
 * REGRAS:
 * - NENHUM outro arquivo do projeto usa `localStorage` direto.
 * - Toda leitura/escrita passa por aqui.
 * - Se no futuro trocarmos para backend (API, IndexedDB, etc.),
 *   só este arquivo muda — o resto do app não sabe que existe storage.
 *
 * Convenção de chaves: todas começam com "leal:" para não colidir
 * com dados de outros apps no mesmo domínio.
 */

import {
  SEED_VERSAO,
  unidades,
  categorias,
  grupos,
  produtos,
  opcoes,
} from "../data/seed";

const PREFIXO = "leal:";

// Nomes das "gavetas" (coleções) no LocalStorage
export const COLECOES = {
  UNIDADES: "unidades",
  CATEGORIAS: "categorias",
  GRUPOS: "grupos",
  PRODUTOS: "produtos",
  OPCOES: "opcoes",
  PEDIDOS: "pedidos",
};

// ============================================
// Funções internas (só este arquivo usa)
// ============================================

// Lê uma chave do LocalStorage com JSON.parse seguro
function ler(chave, padrao) {
  try {
    const texto = localStorage.getItem(PREFIXO + chave);
    return texto === null ? padrao : JSON.parse(texto);
  } catch {
    return padrao; // dado corrompido → devolve padrão
  }
}

// Escreve uma chave no LocalStorage com JSON.stringify
function salvar(chave, valor) {
  localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
}

// ============================================
// Inicialização / Reset
// ============================================

// Popula o LocalStorage com os dados de seed (se ainda não fez na versão atual)
// Chama no bootstrap da aplicação (main.jsx)
export function iniciarDados() {
  if (ler("seedVersao", null) === SEED_VERSAO) return;
  salvar(COLECOES.UNIDADES, unidades);
  salvar(COLECOES.CATEGORIAS, categorias);
  salvar(COLECOES.GRUPOS, grupos);
  salvar(COLECOES.PRODUTOS, produtos);
  salvar(COLECOES.OPCOES, opcoes);
  salvar("seedVersao", SEED_VERSAO);
}

// Apaga TUDO do LocalStorage que começa com "leal:" e re-inicia com seed
// Útil para testes ou "limpar tudo" do admin
export function resetarTudo() {
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const chave = localStorage.key(i);
    if (chave.startsWith(PREFIXO)) localStorage.removeItem(chave);
  }
  iniciarDados();
}

// ============================================
// Listas genéricas (produtos, opções, pedidos...)
// ============================================

// Gera um ID único, curto e razoavelmente aleatório
// Formato: base36(timestamp) + 4 chars aleatórios. Ex.: "l8k3j2-m9x1"
export function gerarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Devolve a lista completa de uma coleção
export function listar(colecao) {
  return ler(colecao, []);
}

// Busca um item pelo ID numa coleção
export function buscarPorId(colecao, id) {
  return listar(colecao).find((item) => item.id === id);
}

// Salva (cria ou atualiza) um item numa coleção
// Se `item.id` existe → atualiza (substitui)
// Se não existe → gera ID novo e insere no final
export function salvarItem(colecao, item) {
  const lista = listar(colecao);
  const itemSalvo = item.id ? item : { ...item, id: gerarId() };
  const posicao = lista.findIndex((existente) => existente.id === itemSalvo.id);
  if (posicao >= 0) {
    lista[posicao] = itemSalvo; // atualiza
  } else {
    lista.push(itemSalvo); // insere novo
  }
  salvar(colecao, lista);
  return itemSalvo;
}

// Remove um item da coleção pelo ID
export function removerItem(colecao, id) {
  salvar(colecao, listar(colecao).filter((item) => item.id !== id));
}

// ============================================
// Unidade escolhida pelo cliente (persiste entre abas)
// ============================================

// Devolve o ID da unidade selecionada pelo cliente
export function getUnidadeSelecionada() {
  return ler("unidadeSelecionada", null);
}

export function setUnidadeSelecionada(unidadeId) {
  salvar("unidadeSelecionada", unidadeId);
}

// ============================================
// Carrinho (sessão do cliente)
// ============================================

export function getCarrinho() {
  return ler("carrinho", []);
}

export function salvarCarrinho(itens) {
  salvar("carrinho", itens);
}

export function limparCarrinho() {
  salvar("carrinho", []);
}

// TODO: quando tiver backend real, trocar isso por chamadas de API
// FIXME: race condition se duas abas tentarem salvar ao mesmo tempo