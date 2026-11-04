// Dashboard do admin: mostra os totais do cardápio e métricas de vendas.
// Só LÊ os dados, via storage.js (nunca localStorage direto).
import { useMemo } from 'react'
import { listar, COLECOES } from '../../services/storage'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  // useMemo calcula uma vez e guarda; a tela abre sempre com dados atuais
  const totais = useMemo(() => {
    const produtos = listar(COLECOES.PRODUTOS)
    const categorias = listar(COLECOES.CATEGORIAS)
    const grupos = listar(COLECOES.GRUPOS)
    const opcoes = listar(COLECOES.OPCOES)
    const pedidos = listar(COLECOES.PEDIDOS)

    // Produto "ativo" é o que tem ativo === true no seed
    const produtosAtivos = produtos.filter((p) => p.ativo).length
    const opcoesAtivas = opcoes.filter((o) => o.ativa).length

    // --- Métricas de Vendas (Hoje) ---
    const hoje = new Date()
    const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).toISOString()
    const fimHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1).toISOString()

    const pedidosHoje = pedidos.filter(p => {
      const data = p.dataCriacao
      return data >= inicioHoje && data < fimHoje
    })

    const pedidosHojeCount = pedidosHoje.length
    const faturamentoHoje = pedidosHoje.reduce((soma, p) => soma + (Number(p.total) || 0), 0)

    // Ticket médio hoje
    const ticketMedioHoje = pedidosHojeCount > 0 ? faturamentoHoje / pedidosHojeCount : 0

    // Status dos pedidos de hoje
    const pedidosPorStatus = {
      novo: pedidosHoje.filter(p => p.status === 'novo').length,
      em_preparo: pedidosHoje.filter(p => p.status === 'em_preparo').length,
      saiu_para_entrega: pedidosHoje.filter(p => p.status === 'saiu_para_entrega').length,
      entregue: pedidosHoje.filter(p => p.status === 'entregue').length,
      cancelado: pedidosHoje.filter(p => p.status === 'cancelado').length,
    }

    return {
      // Catálogo
      produtos: produtos.length,
      produtosAtivos,
      produtosInativos: produtos.length - produtosAtivos,
      categorias: categorias.length + grupos.length,
      opcoes: opcoes.length,
      opcoesAtivas,
      opcoesInativas: opcoes.length - opcoesAtivas,

      // Vendas hoje
      pedidosHoje: pedidosHojeCount,
      faturamentoHoje,
      ticketMedioHoje,
      pedidosPorStatus,
    }
  }, [])

  // Formata moeda brasileira
  const fmtBRL = (valor) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)
  }

  // Lista dos cartões; fica fácil de aumentar depois
  const cartoes = [
    // --- Seção: Catálogo ---
    { secao: 'Catálogo', rotulo: 'Produtos cadastrados', valor: totais.produtos },
    { secao: 'Catálogo', rotulo: 'Disponíveis no cardápio', valor: totais.produtosAtivos, tom: 'ok' },
    { secao: 'Catálogo', rotulo: 'Indisponíveis', valor: totais.produtosInativos, tom: 'erro' },
    { secao: 'Catálogo', rotulo: 'Categorias + Grupos', valor: totais.categorias },
    { secao: 'Catálogo', rotulo: 'Opções cadastradas', valor: totais.opcoes },
    { secao: 'Catálogo', rotulo: 'Opções ativas', valor: totais.opcoesAtivas, tom: 'ok' },
    { secao: 'Catálogo', rotulo: 'Opções pausadas', valor: totais.opcoesInativas, tom: 'erro' },

    // --- Seção: Vendas de Hoje ---
    { secao: 'Vendas de Hoje', rotulo: 'Pedidos hoje', valor: totais.pedidosHoje, destaque: true },
    { secao: 'Vendas de Hoje', rotulo: 'Faturamento hoje', valor: fmtBRL(totais.faturamentoHoje), destaque: true, tom: 'ok' },
    { secao: 'Vendas de Hoje', rotulo: 'Ticket médio', valor: fmtBRL(totais.ticketMedioHoje) },
    { secao: 'Vendas de Hoje', rotulo: 'Novos', valor: totais.pedidosPorStatus.novo },
    { secao: 'Vendas de Hoje', rotulo: 'Em preparo', valor: totais.pedidosPorStatus.em_preparo },
    { secao: 'Vendas de Hoje', rotulo: 'Saiu p/ entrega', valor: totais.pedidosPorStatus.saiu_para_entrega },
    { secao: 'Vendas de Hoje', rotulo: 'Entregues', valor: totais.pedidosPorStatus.entregue, tom: 'ok' },
    { secao: 'Vendas de Hoje', rotulo: 'Cancelados', valor: totais.pedidosPorStatus.cancelado, tom: 'erro' },
  ]

  // Agrupa por seção
  const secoes = useMemo(() => {
    const mapa = {}
    cartoes.forEach(c => {
      if (!mapa[c.secao]) mapa[c.secao] = []
      mapa[c.secao].push(c)
    })
    return mapa
  }, [cartoes])

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <h1 className={styles.titulo}>Dashboard</h1>
        <p className={styles.sub}>Visão geral do cardápio e vendas do dia</p>
      </header>

      {Object.entries(secoes).map(([secao, cards]) => (
        <section key={secao} className={styles.secao}>
          <h2 className={styles.secaoTitulo}>{secao}</h2>
          <div className={styles.grade}>
            {cards.map((c, index) => (
              <div
                key={index}
                className={`${styles.cartao} ${c.tom ? styles[c.tom] : ''} ${c.destaque ? styles.destaque : ''}`}
              >
                <span className={styles.rotulo}>{c.rotulo}</span>
                <strong className={styles.valor}>{c.valor}</strong>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}