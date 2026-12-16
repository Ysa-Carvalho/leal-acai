/**
 * Dashboard do admin: visão geral do catálogo + vendas (todos os tempos).
 * Visual cardápio: container 720px, cards surface, grid responsivo,
 * cores de status (ok/aviso/erro) com borda + label, tipografia consistente.
 * Só LÊ via storage.js (nunca localStorage direto).
 * Status de pedido vêm de STATUS_PEDIDO (modelos.js).
 * Filtra pedidos pela unidade selecionada no seletor do topo (Outlet context).
 *
 * TODO: separar em componentes menores (CatalogStats, SalesStats, RecentOrders)
 * FIXME: useMemo não invalida quando localStorage muda em outra aba
 */
import { useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import { listar, COLECOES } from '../../services/storage'
import { STATUS_PEDIDO } from '../../data/modelos'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  // Unidade selecionada vem do AdminTemplate (seletor do topo)
  const { unidadeId } = useOutletContext()

  // ---- Métricas (useMemo = calcula uma vez por render) ----
  const totais = useMemo(() => {
    const produtos = listar(COLECOES.PRODUTOS)
    const categorias = listar(COLECOES.CATEGORIAS)
    const grupos = listar(COLECOES.GRUPOS)
    const opcoes = listar(COLECOES.OPCOES)
    const pedidos = listar(COLECOES.PEDIDOS)

    // Filtra produtos/opções pela unidade selecionada
    const produtosUnidade = produtos.filter((p) => p.unidadeId === unidadeId)
    const opcoesUnidade = opcoes.filter((o) => o.unidadeId === unidadeId)

    const produtosAtivos = produtosUnidade.filter((p) => p.ativo).length
    const opcoesAtivas = opcoesUnidade.filter((o) => o.ativa).length

    // --- Pedidos (filtrados pela unidade) ---
    const pedidosUnidade = pedidos.filter((p) => p.unidadeId === unidadeId)
    // Exclui cancelados do faturamento e contagem principal
    const pedidosValidos = pedidosUnidade.filter((p) => p.status !== STATUS_PEDIDO.CANCELADO)
    const totalPedidos = pedidosValidos.length
    const faturamentoTotal = pedidosValidos.reduce((soma, p) => soma + (Number(p.total) || 0), 0)
    const ticketMedio = totalPedidos > 0 ? faturamentoTotal / totalPedidos : 0

    // Contagem por status (apenas status válidos do STATUS_PEDIDO)
    const statusValidos = Object.values(STATUS_PEDIDO).filter((s) => s !== STATUS_PEDIDO.CANCELADO)
    const pedidosPorStatus = {}
    statusValidos.forEach((status) => {
      pedidosPorStatus[status] = pedidosUnidade.filter((p) => p.status === status).length
    })
    // Cancelados separado
    pedidosPorStatus[STATUS_PEDIDO.CANCELADO] = pedidosUnidade.filter((p) => p.status === STATUS_PEDIDO.CANCELADO).length

    // Últimos 5 pedidos (por criadoEm) - apenas da unidade
    const ultimosPedidos = [...pedidosUnidade]
      .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm))
      .slice(0, 5)

    return {
      // Catálogo (filtrado por unidade)
      produtos: produtosUnidade.length,
      produtosAtivos,
      produtosInativos: produtosUnidade.length - produtosAtivos,
      categorias: categorias.length + grupos.length,
      opcoes: opcoesUnidade.length,
      opcoesAtivas,
      opcoesInativas: opcoesUnidade.length - opcoesAtivas,
      // Vendas (todos os tempos, sem cancelados, filtrados por unidade)
      totalPedidos,
      faturamentoTotal,
      ticketMedio,
      pedidosPorStatus,
      ultimosPedidos,
      temPedidos: pedidosUnidade.length > 0,
    }
  }, [unidadeId])

  // Formata moeda BR
  const fmtBRL = (valor) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)

  // Formata número seguro (evita NaN no React children)
  const fmtNum = (valor) => (Number.isFinite(valor) ? String(valor) : '0')

  // Formata data curta
  const fmtData = (iso) => {
    const d = new Date(iso)
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
  }

  // Label amigável do status
  const labelStatus = (status) => {
    const labels = {
      [STATUS_PEDIDO.NOVO]: 'Novo',
      [STATUS_PEDIDO.EM_PREPARO]: 'Em preparo',
      [STATUS_PEDIDO.SAIU_PARA_ENTREGA]: 'Saiu p/ entrega',
      [STATUS_PEDIDO.ENTREGUE]: 'Entregue',
      [STATUS_PEDIDO.CANCELADO]: 'Cancelado',
    }
    return labels[status] || status
  }

  // Status tag class
  const statusTagClass = (status) => {
    if (status === STATUS_PEDIDO.NOVO || status === STATUS_PEDIDO.ENTREGUE) return 'ok'
    if (status === STATUS_PEDIDO.EM_PREPARO || status === STATUS_PEDIDO.SAIU_PARA_ENTREGA) return 'aviso'
    if (status === STATUS_PEDIDO.CANCELADO) return 'erro'
    return ''
  }

  // ---- Definição dos cards de Catálogo ----
  const cartoesCatalogo = [
    { rotulo: 'Produtos cadastrados', valor: totais.produtos },
    { rotulo: 'Disponíveis', valor: totais.produtosAtivos, status: 'ok' },
    { rotulo: 'Indisponíveis', valor: totais.produtosInativos, status: 'erro' },
    { rotulo: 'Categorias + Grupos', valor: totais.categorias },
    { rotulo: 'Opções cadastradas', valor: totais.opcoes },
    { rotulo: 'Opções ativas', valor: totais.opcoesAtivas, status: 'ok' },
    { rotulo: 'Opções pausadas', valor: totais.opcoesInativas, status: 'erro' },
  ]

  // ---- Cards de Vendas (dinâmicos baseados em STATUS_PEDIDO) ----
  const statusValidos = Object.values(STATUS_PEDIDO).filter((s) => s !== STATUS_PEDIDO.CANCELADO)
  const cartoesVendas = [
    { rotulo: 'Total de pedidos', valor: totais.totalPedidos, destaque: true },
    { rotulo: 'Faturamento total', valor: fmtBRL(totais.faturamentoTotal), destaque: true, status: 'ok' },
    { rotulo: 'Ticket médio', valor: fmtBRL(totais.ticketMedio) },
    ...statusValidos.map((status) => ({
      rotulo: labelStatus(status),
      valor: totais.pedidosPorStatus[status] || 0,
      status: statusTagClass(status),
    })),
    { rotulo: 'Cancelados', valor: totais.pedidosPorStatus[STATUS_PEDIDO.CANCELADO] || 0, status: 'erro' },
  ]

  // ---- Render ----
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.titulo}>Dashboard</h1>
        <p className={styles.sub}>Visão geral do cardápio e vendas</p>
      </header>

      {/* Seção: Catálogo */}
      <section className={styles.secao}>
        <h2 className={styles.secaoTitulo}>Catálogo</h2>
        <div className={styles.grade}>
          {cartoesCatalogo.map((c, idx) => (
            <div
              key={idx}
              className={`${styles.cartao} ${c.status ? `${styles.status} ${styles[c.status]}` : ''} ${c.destaque ? styles.destaque : ''}`}
            >
              <span className={styles.rotulo}>{c.rotulo}</span>
              <strong className={styles.valor}>{fmtNum(c.valor)}</strong>
              {c.status && <span className={`${styles.statusTag} ${styles[c.status]}`}>{c.status === 'ok' ? 'OK' : c.status === 'erro' ? 'Atenção' : 'Em andamento'}</span>}
            </div>
          ))}
        </div>
      </section>

      {/* Seção: Vendas */}
      <section className={styles.secao}>
        <h2 className={styles.secaoTitulo}>Vendas</h2>
        {totais.temPedidos ? (
          <>
            <div className={styles.grade}>
              {cartoesVendas.map((c, idx) => (
                <div
                  key={idx}
                  className={`${styles.cartao} ${c.status ? `${styles.status} ${styles[c.status]}` : ''} ${c.destaque ? styles.destaque : ''}`}
                >
                  <span className={styles.rotulo}>{c.rotulo}</span>
                  <strong className={styles.valor}>{typeof c.valor === 'number' ? fmtNum(c.valor) : c.valor}</strong>
                  {c.status && <span className={`${styles.statusTag} ${styles[c.status]}`}>{c.status === 'ok' ? 'OK' : c.status === 'erro' ? 'Atenção' : 'Em andamento'}</span>}
                </div>
              ))}
            </div>

            {/* Últimos pedidos */}
            {totais.ultimosPedidos.length > 0 && (
              <div className={styles.ultimosPedidos}>
                <h3 className={styles.subTitulo}>Últimos pedidos</h3>
                <ul className={styles.listaPedidos}>
                  {totais.ultimosPedidos.map((p) => (
                    <li key={p.id} className={styles.itemPedido}>
                      <div className={styles.pedidoInfo}>
                        <span className={styles.pedidoId}>#{p.id.slice(-6)}</span>
                        <span className={styles.pedidoData}>{fmtData(p.criadoEm)}</span>
                        <span className={styles.pedidoUnidade}>{p.unidadeId === 'beira-rio' ? 'Beira Rio' : 'Siqueira'}</span>
                      </div>
                      <div className={styles.pedidoDireita}>
                        <span className={`${styles.pedidoStatus} ${styles[statusTagClass(p.status)]}`}>{labelStatus(p.status)}</span>
                        <span className={styles.pedidoTotal}>{fmtBRL(p.total)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <div className={styles.avisoVendas}>
            <p>Nenhum pedido neste navegador ainda.</p>
          </div>
        )}
      </section>
    </div>
  )
}