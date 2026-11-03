import { useState, useEffect } from 'react'
  import { Link } from 'react-router-dom'
  import {
    listar,
    buscarPorId,
    removerItem,
    salvarItem,
    COLECOES
  } from '../../services/storage'
  import styles from './Produtos.module.css'

  export default function Produtos() {
    const [produtosByUnidade, setProdutosByUnidade] = useState({
      'beira-rio': [],
      'siqueira': []
    })
    const [activeTab, setActiveTab] = useState('beira-rio')
    const [deletingId, setDeletingId] = useState(null)

    useEffect(() => { carregarProdutos() }, [])

    const carregarProdutos = () => {
      const todos = listar(COLECOES.PRODUTOS)
      setProdutosByUnidade({
        'beira-rio': todos.filter(p => p.unidadeId === 'beira-rio'),
        'siqueira': todos.filter(p => p.unidadeId === 'siqueira')
      })
    }

    const toggleAtivo = (produto) => {
      salvarItem(COLECOES.PRODUTOS, { ...produto, ativo: !produto.ativo })
      carregarProdutos()
    }

    const handleDelete = (id) => {
      if (window.confirm('Tem certeza que deseja excluir este produto?')) {
        removerItem(COLECOES.PRODUTOS, id)
        carregarProdutos()
      }
    }

    const produtos = produtosByUnidade[activeTab] || []

    return (
      <section className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Produtos</h1>
          <Link to="/admin/produtos/novo" className={styles.btnAdd}>Novo Produto</Link>
        </header>

        <div className={styles.tabs} role="tablist">
          <button role="tab" aria-selected={activeTab === 'beira-rio'} className={`${styles.tab} ${activeTab === 'beira-rio' ? styles.active : ''}`} onClick={() => setActiveTab('beira-rio')}>Beira Rio</button>
          <button role="tab" aria-selected={activeTab === 'siqueira'} className={`${styles.tab} ${activeTab === 'siqueira' ? styles.active : ''}`} onClick={() => setActiveTab('siqueira')}>Siqueira</button>
        </div>

        <ul className={styles.list}>
          {produtos.length === 0 ? (
            <li className={styles.empty}>Nenhum produto cadastrado nesta unidade.</li>
          ) : (
            produtos.map(produto => (
              <li key={produto.id} className={styles.item}>
                <div className={styles.info}>
                  <strong>{produto.nome}</strong>
                  <span className={styles.meta}>
                    {produto.tamanhos?.[0] ? `R$ ${produto.tamanhos[0].preco.toFixed(2)}` : 'Sem preço'}
                    {' | '}
                    {produto.tamanhos?.length || 0} tamanho(s)
                  </span>
                </div>
                <div className={styles.actions}>
                  <label className={styles.toggle}>
                    <input type="checkbox" checked={produto.ativo} onChange={() => toggleAtivo(produto)} />
                    <span className={styles.toggleLabel}>{produto.ativo ? 'Ativo' : 'Pausado'}</span>
                  </label>
                  <Link to={`/admin/produtos/${produto.id}/editar`} className={styles.btnEdit}>Editar</Link>
                  <button className={`${styles.btnDelete} ${deletingId === produto.id ? styles.deleting : ''}`} onClick={() => handleDelete(produto.id)} disabled={!!deletingId}>Excluir</button>
                </div>
              </li>
            ))
          )}
        </ul>
      </section>
    )
  }