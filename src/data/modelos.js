/**
 * @file Modelos de dados tipados com JSDoc para o Leal Açaí
 * Fornece autocomplete e validação de tipos no VS Code / TypeScript
 * Baseado nas estruturas reais usadas em seed.js e storage.js
 * Comentários em português para a equipe
 *
 * TODO: migrar pro TypeScript de verdade quando der tempo
 * FIXME: alguns tipos ficaram desatualizados depois das mudanças no seed
 */

// ============================================
// ENUMS / CONSTANTES EXPORTADAS
// ============================================

/** @type {const} */
export const UNIDADES_ID = {
  BEIRA_RIO: 'beira-rio',
  SIQUEIRA: 'siqueira',
};

/** @type {const} */
export const CATEGORIAS_ID = {
  ACAI: 'acai',
  // no futuro: SORVETE, CREPE, etc
};

/** @type {const} */
export const GRUPOS_ID = {
  CREMES: 'cremes',
  ACOMPANHAMENTOS: 'acompanhamentos',
  FRUTAS: 'frutas',
  COBERTURAS: 'coberturas',
};

/** @type {const} */
export const STATUS_PEDIDO = {
  NOVO: 'novo',
  EM_PREPARO: 'em_preparo',
  SAIU_PARA_ENTREGA: 'saiu_para_entrega',
  ENTREGUE: 'entregue',
  CANCELADO: 'cancelado',
};

// ============================================
// TIPOS BASE (JSDoc typedefs para autocomplete)
// ============================================

/**
 * @typedef {Object} Unidade
 * @property {string} id - Identificador único da unidade (ex: 'beira-rio')
 * @property {string} nome - Nome de exibição
 * @property {string} whatsapp - Número no formato 55DD9XXXXXXXX
 * @property {boolean} [ativa=true] - Se a unidade está ativa
 */

/**
 * @typedef {Object} Categoria
 * @property {string} id - Identificador único
 * @property {string} nome - Nome de exibição
 * @property {number} ordem - Ordem de exibição no cardápio
 * @property {boolean} [ativa=true] - Se a categoria está ativa
 */

/**
 * @typedef {Object} Grupo
 * @property {string} id - Identificador único do grupo (ex: 'cremes')
 * @property {string} nome - Nome de exibição
 * @property {number} ordem - Ordem de exibição
 */

/**
 * @typedef {Object} LimitesGrupo
 * @property {number} cremes - Máximo de cremes permitidos
 * @property {number} acompanhamentos - Máximo de acompanhamentos permitidos
 * @property {number} frutas - Máximo de frutas permitidas
 * @property {number} coberturas - Máximo de coberturas permitidas
 */

/**
 * @typedef {Object} Tamanho
 * @property {string} id - Identificador único (ex: "tam-300")
 * @property {string} nome - Nome de exibição (ex: "300g", "1 kg")
 * @property {number} gramas - Peso em gramas
 * @property {number} preco - Preço em reais
 * @property {LimitesGrupo} limites - Limites de opções por grupo para este tamanho
 * @property {string[]} [opcoesBloqueadas=[]] - IDs de opções bloqueadas neste tamanho
 * @property {boolean} [ativo=true] - Se o tamanho está disponível
 */

/**
 * @typedef {Object} Opcao
 * @property {string} id - Identificador único (ex: "beira-rio-creme-de-avela")
 * @property {string} unidadeId - Unidade à qual pertence
 * @property {string} grupoId - Grupo ao qual pertence
 * @property {string} nome - Nome de exibição
 * @property {number} precoAdicional - Preço adicional (0 se incluso)
 * @property {boolean} [ativa=true] - Se a opção está disponível
 */

/**
 * @typedef {Object} Produto
 * @property {string} id - Identificador único (ex: "beira-rio-acai")
 * @property {string} unidadeId - Unidade à qual pertence
 * @property {string} categoriaId - Categoria à qual pertence
 * @property {string} nome - Nome de exibição
 * @property {string} [descricao=''] - Descrição do produto
 * @property {string} [imagem=''] - URL ou base64 da imagem
 * @property {boolean} [ativo=true] - Se o produto está visível no cardápio
 * @property {Tamanho[]} tamanhos - Lista de tamanhos disponíveis
 */

/**
 * @typedef {Object} ItemCarrinho
 * @property {string} idItem - ID único deste item no carrinho
 * @property {string} produtoId - ID do produto
 * @property {string} tamanhoId - ID do tamanho selecionado
 * @property {Object.<string, string[]>} escolhas - Opções escolhidas por grupo
 * @property {number} quantidade - Quantidade deste item
 * @property {string} [observacao=''] - Observação do cliente
 */

/**
 * @typedef {Object} Pedido
 * @property {string} id - Identificador único
 * @property {string} unidadeId - Unidade do pedido
 * @property {ItemCarrinho[]} itens - Itens do pedido
 * @property {number} total - Valor total em reais
 * @property {string} status - Status atual (ver STATUS_PEDIDO)
 * @property {string} [clienteNome=''] - Nome do cliente
 * @property {string} [clienteTelefone=''] - Telefone do cliente
 * @property {string} [clienteEndereco=''] - Endereço de entrega
 * @property {string} [observacao=''] - Observação geral
 * @property {string} criadoEm - ISO string da criação
 * @property {string} [dataAtualizacao] - ISO string da última atualização
 */
// TIPOS DE FORMULÁRIO (para uso em componentes)
/**
 * @typedef {Object} FormTamanho
 * @property {string} gramas - String para input (será convertido para number)
 * @property {string} preco - String para input (será convertido para number)
 * @property {LimitesGrupo} limites
 * @property {string[]} [opcoesBloqueadas=[]]
 * @property {boolean} [ativo=true]
 */

/**
 * @typedef {Object} FormProduto
 * @property {string} unidadeId
 * @property {string} categoriaId
 * @property {string} nome
 * @property {string} [descricao='']
 * @property {string} [imagem='']
 * @property {string} [precoPrefixo='A partir de'] - Prefixo do preço (ex: "A partir de", "Preço fixo", "Promoção")
 * @property {boolean} [ativo=true]
 * @property {FormTamanho[]} tamanhos
 */
 
// COLEÇÕES (chaves do Local Storage)

/** @type {Record<string, string>} */
export const COLECOES = {
  UNIDADES: 'unidades',
  CATEGORIAS: 'categorias',
  GRUPOS: 'grupos',
  PRODUTOS: 'produtos',
  OPCOES: 'opcoes',
  PEDIDOS: 'pedidos',
};