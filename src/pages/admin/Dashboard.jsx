// Dashboard do admin: mostra os totais do cardápio.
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

    // Produto "ativo" é o que tem ativo === true no seed
    const produtosAtivos = produtos.filter((p) => p.ativo).length
    const opcoesAtivas = opcoes.filter((o) => o.ativa).length

    return {
      produtos: produtos.length,
      produtosAtivos,
      produtosInativos: produtos.length - produtosAtivos,
      // Categorias e grupos juntos, como no briefing (Copos, Cremes, etc.)
      categorias: categorias.length + grupos.length,
      opcoes: opcoes.length,
      opcoesAtivas,
      opcoesInativas: opcoes.length - opcoesAtivas,
    }
  }, [])

  // Lista dos cartões; fica fácil de aumentar depois
  const cartoes = [
    { rotulo: 'Produtos', valor: totais.produtos },
    { rotulo: 'Categorias', valor: totais.categorias },
    { rotulo: 'Disponíveis', valor: totais.produtosAtivos, tom: 'ok' },
    { rotulo: 'Indisponíveis', valor: totais.produtosInativos, tom: 'erro' },
    { rotulo: 'Opções ativas', valor: totais.opcoesAtivas, tom: 'ok' },
    { rotulo: 'Opções pausadas', valor: totais.opcoesInativas, tom: 'erro' },
  ]

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <h1>Dashboard</h1>
        <p>Visão geral do cardápio</p>
      </header>

      {/* Grade de cartões: 2 colunas no celular, 3 em telas maiores */}
      <div className={styles.grade}>
        {cartoes.map((c, index) => (
          <div 
            key={index} 
            className={`${styles.cartao} ${c.tom ? styles[c.tom] : ''}`}
          >
            <span className={styles.rotulo}>{c.rotulo}</span>
            <strong className={styles.valor}>{c.valor}</strong>
          </div>
        ))}
      </div>
    </div>
  )
}