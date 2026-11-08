/**
 * Tela de lista de pedidos (admin).
 * - Filtro por status (chips), busca por ID/cliente, filtro por data
 * - Unidade vem do context do AdminTemplate (seletor do topo)
 * - Ações: mudar status (select inline), ver detalhes (modal expandível)
 * - Mobile-first: botões/chips mínimos 44px, max-width 720px centralizado
 * - Só variáveis do tokens.css
 */
import { useState, useEffect, useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  listar,
  salvarItem,
  COLECOES,
} from '../../services/storage'
import { STATUS_PEDIDO } from '../../data/modelos'
import styles from './Pedidos.module.css'

// Nomes amigáveis das unidades
const NOMES_UNIDADE = {
  'beira-rio': 'Beira Rio',
  'siqueira': 'Siqueira',
}

// Ordem dos status para exibição (exceto cancelado que vai pro final)
const ORDEM_STATUS = [
  STATUS_PEDIDO.NOVO,
  STATUS_PEDIDO.EM_PREPARO,
  STATUS_PEDIDO.SAIU_PARA_ENTREGA,
  STATUS_PEDIDO.ENTREGUE,
  STATUS_PEDIDO.CANCELADO,
]

// Labels amigáveis
const LABEL_STATUS = {
  [STATUS_PEDIDO.NOVO]: 'Novo',
  [STATUS_PEDIDO.EM_PREPARO]: 'Em preparo',
  [STATUS_PEDIDO.SAIU_PARA_ENTREGA]: 'Saiu p/ entrega',
  [STATUS_PEDIDO.ENTREGUE]: 'Entregue',
  [STATUS_PEDIDO.CANCELADO]: 'Cancelado',
}

// Cores para tags de status
const STATUS_THEME = {
  [STATUS_PEDIDO.NOVO]: 'ok',
  [STATUS_PEDIDO.EM_PREPARO]: 'aviso',
  [STATUS_PEDIDO.SAIU_PARA_ENTREGA]: 'aviso',
  [STATUS_PEDIDO.ENTREGUE]: 'ok',
  [STATUS_PEDIDO.CANCELADO]: 'erro',
}

// Próximo status permitido (fluxo linear)
const PROXIMO_STATUS = {
  [STATUS_PEDIDO.NOVO]: STATUS_PEDIDO.EM_PREPARO,
  [STATUS_PEDIDO.EM_PREPARO]: STATUS_PEDIDO.SAIU_PARA_ENTREGA,
  [STATUS_PEDIDO.SAIU_PARA_ENTREGA]: STATUS_PEDIDO.ENTREGUE,
  [STATUS_PEDIDO.ENTREGUE]: null,
  [STATUS_PEDIDO.CANCELADO]: null,
}

export default function Pedidos() {
  // Unidade selecionada vem do AdminTemplate
  const { unidadeId } = useOutletContext()
  const nomeUnidade = NOMES_UNIDADE[unidadeId] || unidadeId

  // Estados
  const [pedidos, setPedidos] = useState(() => listar(COLECOES.PEDIDOS))
  const [busca, setBusca] = useState('')
  const [statusFiltro, setStatusFiltro] = useState(null) // null = todos
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [expandidoId, setExpandidoId] = useState(null)
  const [alterandoStatusId, setAlterandoStatusId] = useState(null)
  const [toast, setToast] = useState('')

  // Recarrega quando storage muda
  useEffect(() => {
    setPedidos(listar(COLECOES.PEDIDOS))
  }, [])

  // Formata moeda BR
  const fmtBRL = (valor) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(valor) || 0)

  // Formata data/hora
  const fmtDataHora = (iso) => {
    const d = new Date(iso)
    return d.toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  // Formata só data
  const fmtData = (iso) => {
    const d = new Date(iso)
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  // Filtra pedidos
  const pedidosFiltrados = useMemo(() => {
    return pedidos
      .filter((p) => p.unidadeId === unidadeId)
      .filter((p) => !busca || p.id.toLowerCase().includes(busca.toLowerCase()) ||
        (p.cliente?.nome?.toLowerCase().includes(busca.toLowerCase())) ||
        (p.cliente?.telefone?.includes(busca)))
      .filter((p) => !statusFiltro || p.status === statusFiltro)
      .filter((p) => {
        if (!dataInicio && !dataFim) return true
        const criado = new Date(p.criadoEm).toISOString().split('T')[0]
        if (dataInicio && criado < dataInicio) return false
        if (dataFim && criado > dataFim) return false
        return true
      })
      .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm))
  }, [pedidos, unidadeId, busca, statusFiltro, dataInicio, dataFim])

  // Alterar status do pedido
  const mudarStatus = (pedido, novoStatus) => {
    if (!novoStatus) return
    setAlterandoStatusId(pedido.id)
    const atualizado = { ...pedido, status: novoStatus }
    salvarItem(COLECOES.PEDIDOS, atualizado)
    setPedidos(listar(COLECOES.PEDIDOS))
    setAlterandoStatusId(null)
    setToast(`Status alterado para "${LABEL_STATUS[novoStatus]}"`)
    setTimeout(() => setToast(''), 3000)
  }

  // Cancelar pedido
  const cancelarPedido = (pedido) => {
    if (!window.confirm('Cancelar este pedido?')) return
    mudarStatus(pedido, STATUS_PEDIDO.CANCELADO)
  }

  // Toggle expandir detalhes
  const toggleDetalhes = (id) => {
    setExpandidoId(expandidoId === id ? null : id)
  }

  // Contagem por status para badges nos chips
  const contagemPorStatus = useMemo(() => {
    const contagem = {}
    pedidos.filter(p => p.unidadeId === unidadeId).forEach(p => {
      contagem[p.status] = (contagem[p.status] || 0) + 1
    })
    return contagem
  }, [pedidos, unidadeId])

  // Chip de filtro de status
  const ChipStatus = ({ status, ativo, onClick, children }) => (
    <button
      type="button"
      className={`${styles.chip} ${ativo ? styles.chipAtivo : ''} ${status ? styles[`chip-${STATUS_THEME[status]}`] : ''}`}
      onClick={onClick}
      aria-pressed={ativo}
    >
      {children ?? <span>{LABEL_STATUS[status]}</span>}
      {status && (contagemPorStatus[status] || 0) > 0 && (
        <span className={styles.chipContagem}>{contagemPorStatus[status]}</span>
      )}
    </button>
  )

  // Status tag para exibição no card
  const StatusTag = ({ status }) => (
    <span className={`${styles.statusTag} ${styles[`status-${STATUS_THEME[status]}`]}`}>
      {LABEL_STATUS[status]}
    </span>
  )

  // Seletor inline de status (para mudança rápida)
  const StatusSelect = ({ pedido }) => {
    const proximo = PROXIMO_STATUS[pedido.status]
    const podeAvancar = proximo && pedido.status !== STATUS_PEDIDO.CANCELADO && pedido.status !== STATUS_PEDIDO.ENTREGUE

    return (
      <div className={styles.statusSelectWrap}>
        {podeAvancar && (
          <button
            type="button"
            className={`${styles.statusBtn} ${styles[`btn-${STATUS_THEME[proximo]}`]}`}
            onClick={() => mudarStatus(pedido, proximo)}
            disabled={alterandoStatusId === pedido.id}
            title={`Marcar como ${LABEL_STATUS[proximo]}`}
          >
            {alterandoStatusId === pedido.id ? '⟳' : '▸'}
          </button>
        )}
        <select
          value={pedido.status}
          onChange={(e) => mudarStatus(pedido, e.target.value)}
          disabled={alterandoStatusId === pedido.id}
          className={styles.statusSelect}
          aria-label="Status do pedido"
        >
          {ORDEM_STATUS.map((s) => (
            <option key={s} value={s}>
              {LABEL_STATUS[s]}
            </option>
          ))}
        </select>
      </div>
    )
  }

  // Card de pedido
  const CartaoPedido = ({ pedido }) => {
    const aberto = expandidoId === pedido.id
    const temItens = pedido.itens?.length

    return (
      <li key={pedido.id} className={`${styles.cartao} ${aberto ? styles.cartaoAberto : ''}`}>
        {/* Cabeçalho do card - sempre visível */}
        <div className={styles.cartaoHeader} onClick={() => toggleDetalhes(pedido.id)}>
          <div className={styles.cartaoTopo}>
            <div className={styles.cartaoId}>
              <span className={styles.pedidoNumero}>#{pedido.id.slice(-8).toUpperCase()}</span>
              <span className={styles.pedidoData}>{fmtDataHora(pedido.criadoEm)}</span>
            </div>
            <div className={styles.cartaoStatusWrap}>
              <StatusTag status={pedido.status} />
              <StatusSelect pedido={pedido} />
            </div>
          </div>

          <div className={styles.cartaoCliente}>
            <div className={styles.clienteInfo}>
              <strong className={styles.clienteNome}>{pedido.cliente?.nome || 'Cliente não identificado'}</strong>
              {pedido.cliente?.telefone && (
                <span className={styles.clienteTelefone}>{pedido.cliente.telefone}</span>
              )}
            </div>
            <div className={styles.cartaoResumo}>
              {temItens && (
                <span className={styles.itensContagem}>{pedido.itens.length} item{pedido.itens.length !== 1 ? 's' : ''}</span>
              )}
              <span className={styles.pedidoTotal}>{fmtBRL(pedido.total)}</span>
            </div>
          </div>

          <span className={`${styles.expandirIcon} ${aberto ? styles.rotacionado : ''}`} aria-hidden="true">
            ▾
          </span>
        </div>

        {/* Detalhes expandidos */}
        {aberto && (
          <div className={styles.cartaoDetalhes}>
            <div className={styles.detalhesGrid}>
              {/* Dados do cliente */}
              <div className={styles.detalhesBloco}>
                <h4 className={styles.detalhesTitulo}>Cliente</h4>
                <dl className={styles.detalhesLista}>
                  {pedido.cliente?.nome && (
                    <>
                      <dt>Nome</dt>
                      <dd>{pedido.cliente.nome}</dd>
                    </>
                  )}
                  {pedido.cliente?.telefone && (
                    <>
                      <dt>Telefone</dt>
                      <dd>{pedido.cliente.telefone}</dd>
                    </>
                  )}
                  {pedido.cliente?.email && (
                    <>
                      <dt>E-mail</dt>
                      <dd>{pedido.cliente.email}</dd>
                    </>
                  )}
                  {pedido.cliente?.endereco && (
                    <>
                      <dt>Endereço</dt>
                      <dd className={styles.enderecoCompleto}>
                        {pedido.cliente.endereco.logradouro || ''}
                        {pedido.cliente.endereco.numero && `, ${pedido.cliente.endereco.numero}`}
                        {pedido.cliente.endereco.complemento && ` - ${pedido.cliente.endereco.complemento}`}
                        {pedido.cliente.endereco.bairro && ` - ${pedido.cliente.endereco.bairro}`}
                        {pedido.cliente.endereco.cidade && ` - ${pedido.cliente.endereco.cidade}/${pedido.cliente.endereco.uf}`}
                        {pedido.cliente.endereco.cep && ` - CEP ${pedido.cliente.endereco.cep}`}
                      </dd>
                    </>
                  )}
                  {pedido.observacao && (
                    <>
                      <dt>Observação</dt>
                      <dd>{pedido.observacao}</dd>
                    </>
                  )}
                </dl>
              </div>

              {/* Itens do pedido */}
              <div className={styles.detalhesBloco}>
                <h4 className={styles.detalhesTitulo}>Itens ({pedido.itens?.length || 0})</h4>
                <ul className={styles.itensLista}>
                  {pedido.itens?.map((item, idx) => (
                    <li key={idx} className={styles.itemPedido}>
                      <div className={styles.itemInfo}>
                        <strong className={styles.itemNome}>
                          {item.produtoNome || 'Produto'}
                          {item.tamanhoNome && <span className={styles.itemTamanho}> · {item.tamanhoNome}</span>}
                        </strong>
                        {item.opcoesSelecionadas?.length && (
                          <span className={styles.itemOpcoes}>
                            {item.opcoesSelecionadas.map((o) => o.nome).join(', ')}
                          </span>
                        )}
                        {item.observacao && (
                          <span className={styles.itemObs}>Obs: {item.observacao}</span>
                        )}
                      </div>
                      <div className={styles.itemDireita}>
                        {item.quantidade > 1 && (
                          <span className={styles.itemQtd}>{item.quantidade}x</span>
                        )}
                        <span className={styles.itemPreco}>{fmtBRL(item.precoTotal || item.preco)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Resumo financeiro */}
              <div className={styles.detalhesBloco}>
                <h4 className={styles.detalhesTitulo}>Resumo</h4>
                <dl className={styles.detalhesLista}>
                  <dt>Subtotal</dt>
                  <dd>{fmtBRL(pedido.subtotal)}</dd>
                  {pedido.taxaEntrega && pedido.taxaEntrega > 0 && (
                    <>
                      <dt>Taxa de entrega</dt>
                      <dd>{fmtBRL(pedido.taxaEntrega)}</dd>
                    </>
                  )}
                  {pedido.desconto && pedido.desconto > 0 && (
                    <>
                      <dt>Desconto</dt>
                      <dd className={styles.valorNegativo}>- {fmtBRL(pedido.desconto)}</dd>
                    </>
                  )}
                  <dt className={styles.totalLabel}>Total</dt>
                  <dd className={styles.totalValor}>{fmtBRL(pedido.total)}</dd>
                </dl>

                <div className={styles.metodoPagamento}>
                  <dt>Pagamento</dt>
                  <dd>
                    <span className={`${styles.metodoTag} ${styles[`metodo-${pedido.metodoPagamento || 'nao-informado'}`]}`}>
                      {pedido.metodoPagamento === 'pix' ? 'PIX' :
                       pedido.metodoPagamento === 'cartao' ? 'Cartão' :
                       pedido.metodoPagamento === 'dinheiro' ? 'Dinheiro' :
                       'Não informado'}
                    </span>
                  </dd>
                </div>
              </div>
            </div>

            {/* Ações rápidas no rodapé expandido */}
            <div className={styles.cartaoAcoes}>
              {pedido.status !== STATUS_PEDIDO.CANCELADO && pedido.status !== STATUS_PEDIDO.ENTREGUE && (
                <button
                  type="button"
                  className={`${styles.botao} ${styles.botaoPerigo}`}
                  onClick={() => cancelarPedido(pedido)}
                  disabled={alterandoStatusId === pedido.id}
                >
                  Cancelar Pedido
                </button>
              )}
              {pedido.status === STATUS_PEDIDO.CANCELADO && (
                <span className={styles.canceladoLabel}>Pedido cancelado</span>
              )}
            </div>
          </div>
        )}
      </li>
    )
  }

  return (
    <section className={styles.container}>
      {/* Cabeçalho da página */}
      <header className={styles.header}>
        <h1 className={styles.tituloPagina}>Pedidos · {nomeUnidade}</h1>
      </header>

      {/* Campo de busca */}
      <div className={styles.buscaWrap}>
        <input
          type="search"
          className={styles.busca}
          placeholder="Buscar por ID, nome ou telefone do cliente…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          aria-label="Buscar pedido"
        />
      </div>

      {/* Filtros: Status (chips) + Data */}
      <div className={styles.filtros} role="group" aria-label="Filtrar pedidos">
        {/* Chips de status */}
        <div className={styles.filtrosStatus}>
          <ChipStatus
            status={null}
            ativo={statusFiltro === null}
            onClick={() => setStatusFiltro(null)}
          >
            <span>Todos</span>
            {(pedidos.filter(p => p.unidadeId === unidadeId).length || 0) > 0 && (
              <span className={styles.chipContagem}>
                {pedidos.filter(p => p.unidadeId === unidadeId).length}
              </span>
            )}
          </ChipStatus>
          {ORDEM_STATUS.map((status) => (
            <ChipStatus
              key={status}
              status={status}
              ativo={statusFiltro === status}
              onClick={() => setStatusFiltro(statusFiltro === status ? null : status)}
            />
          ))}
        </div>

        {/* Filtro de data */}
        <div className={styles.filtrosData}>
          <label className={styles.dataLabel}>
            <span className={styles.dataLabelTexto}>De</span>
            <input
              type="date"
              className={styles.dataInput}
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              max={dataFim || undefined}
            />
          </label>
          <label className={styles.dataLabel}>
            <span className={styles.dataLabelTexto}>Até</span>
            <input
              type="date"
              className={styles.dataInput}
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              min={dataInicio || undefined}
              max={new Date().toISOString().split('T')[0]}
            />
          </label>
          {(dataInicio || dataFim) && (
            <button
              type="button"
              className={styles.limparData}
              onClick={() => { setDataInicio(''); setDataFim(''); }}
              aria-label="Limpar filtro de data"
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      {/* Lista de pedidos */}
      <ul className={styles.lista} role="list">
        {pedidosFiltrados.length === 0 ? (
          <li className={styles.vazio}>
            {busca || statusFiltro || dataInicio || dataFim
              ? 'Nenhum pedido encontrado com esses filtros.'
              : 'Nenhum pedido nesta unidade.'}
          </li>
        ) : (
          pedidosFiltrados.map((pedido) => <CartaoPedido key={pedido.id} pedido={pedido} />)
        )}
      </ul>

      {/* Toast de feedback */}
      {toast && (
        <div className={styles.toast} role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </section>
  )
}