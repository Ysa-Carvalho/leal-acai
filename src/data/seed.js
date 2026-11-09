// SEED = dados iniciais do cardápio.
// Quando o app abre pela primeira vez, esses dados são copiados para o Local Storage.
// Fonte: cardápio da Beira Rio (usado também na Siqueira, por decisão do time).

// Se você mudar qualquer dado deste arquivo, some 1 neste número.
// Assim o app percebe a mudança e recarrega o cardápio.

export const SEED_VERSAO = 3;

export const unidades = [
  {
    id: "beira-rio",
    nome: "Beira Rio",
    whatsapp: "5511985651559",
    ativa: true,
  },
  { id: "siqueira", nome: "Siqueira", whatsapp: "5511985651559", ativa: true },
];

export const categorias = [{ id: "acai", nome: "Açaí", ordem: 1, ativa: true }];

export const grupos = [
  { id: "cremes", nome: "Cremes", ordem: 1 },
  { id: "acompanhamentos", nome: "Acompanhamentos", ordem: 2 },
  { id: "frutas", nome: "Frutas", ordem: 3 },
  { id: "coberturas", nome: "Coberturas", ordem: 4 },
];

// ---------- Ajudantes para não repetir texto ----------

// Transforma "Creme de avelã" em "creme-de-avela" (para usar como id)
function virarId(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Monta um tamanho de açaí
function tamanho(gramas, preco, cremes, acompanhamentos, frutas, coberturas) {
  return {
    id: `tam-${gramas}`,
    nome: gramas >= 1000 ? `${gramas / 1000} kg` : `${gramas}g`,
    gramas,
    preco,
    limites: { cremes, acompanhamentos, frutas, coberturas },
    opcoesBloqueadas: [],
    ativo: true,
    imagem: `/imagens/cardapio/acai-${gramas}.jpg`,
  };
}

// Lista de opções de um grupo: [nome, preço] (o preço é opcional, padrão R$ 2,00)
function opcoesDoGrupo(unidadeId, grupoId, lista, precoPadrao) {
  return lista.map((item) => {
    const [nome, preco] = Array.isArray(item) ? item : [item, precoPadrao];
    return {
      id: `${unidadeId}-${virarId(nome)}`,
      unidadeId,
      grupoId,
      nome,
      precoAdicional: preco,
      ativa: true,
    };
  });
}

// ---------- Cardápio (montado para cada unidade) ----------

function montarOpcoes(unidadeId) {
  return [
    ...opcoesDoGrupo(
      unidadeId,
      "cremes",
      [
        "Creme de avelã",
        "Creme de brigadeiro",
        "Creme de cupuaçu",
        "Creme de maracujá",
        "Creme de morango",
        "Creme de ninho",
        "Creme de paçoquita",
        "Creme de tapioca",
      ],
      2,
    ),
    ...opcoesDoGrupo(
      unidadeId,
      "acompanhamentos",
      [
        "Amendoim",
        "Aveia",
        ["Calda de chocolate ao leite com cookies", 4],
        ["Calda de chocolate branco com cookies", 4],
        "Castanha",
        "Castanha caramelizada",
        "Castanha granulada",
        "Cereja",
        "Chocoball",
        "Chocolate granulado",
        "Chocowaffer ao leite",
        "Chocowaffer branco",
        "Doce de leite",
        "Farinha láctea",
        "Flocos de arroz",
        "Flocos de tapioca",
        "Gotas de chocolate",
        "Granola de cacau",
        "Granola mix",
        "Jujuba",
        "Leite em pó",
        "M&Ms",
        "Marshmallow",
        "Microball",
        "Morangos em calda",
        ["Nutella", 3],
        "Ovomaltine em pó",
        "Paçoquinha",
        "Pasta de amendoim",
        "Sucrilhos",
        "Tubetes",
        "Uvas passas",
      ],
      2,
    ),
    ...opcoesDoGrupo(
      unidadeId,
      "frutas",
      [
        "Abacaxi",
        "Banana",
        "Kiwi",
        "Manga",
        "Morangos",
        ["Pitaya", 3],
        "Uvas sem sementes",
      ],
      2,
    ),
    ...opcoesDoGrupo(
      unidadeId,
      "coberturas",
      [
        "Cobertura de caramelo",
        "Cobertura de chocolate",
        "Cobertura de kiwi",
        "Cobertura de morango",
        "Cobertura doce de leite",
        "Ganache ao leite",
        "Ganache branco",
        "Leite condensado",
        "Mel",
      ],
      1,
    ),
  ];
}

function montarProdutos(unidadeId) {
  return [
    {
      id: `${unidadeId}-acai`,
      unidadeId,
      categoriaId: "acai",
      nome: "Açaí",
      descricao:
        "Monte o seu açaí: escolha o tamanho, os cremes, os acompanhamentos, as frutas e as coberturas.",
      imagem: "",
      ativo: true,
      // tamanho(gramas, preço, cremes, acompanhamentos, frutas, coberturas)
      tamanhos: [
        tamanho(233, 10.0, 1, 2, 1, 1),
        tamanho(300, 12.9, 1, 3, 2, 1),
        tamanho(400, 17.2, 2, 4, 2, 2),
        tamanho(500, 21.5, 2, 4, 2, 2),
        tamanho(600, 25.8, 2, 4, 2, 2),
        tamanho(700, 30.1, 2, 4, 2, 2),
        tamanho(800, 34.4, 3, 5, 3, 2),
        tamanho(900, 38.7, 3, 5, 3, 2),
        tamanho(1000, 42.99, 3, 5, 3, 2),
      ],
    },
  ];
}

export const opcoes = [
  ...montarOpcoes("beira-rio"),
  ...montarOpcoes("siqueira"),
];
export const produtos = [
  ...montarProdutos("beira-rio"),
  ...montarProdutos("siqueira"),
];
