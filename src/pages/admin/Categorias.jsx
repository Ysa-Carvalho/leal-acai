/**
 * Categorias + Grupos (admin) — lista única ordenada.
 * Visual cardápio: container 720px, chips filtro, cards surface,
 * toggles animados, botões 44px+, toast feedback.
 * createElement → JSX para legibilidade; storage.js only.
 */
import { useState, useMemo } from 'react'
import { listar, salvarItem, removerItem, gerarId, COLECOES } from '../../services/storage'
import styles from './Categorias.module.css'

// Carrega categorias + grupos numa lista única ordenada
function carregar() {
  const cats = listar(COLECOES.CATEGORIAS).map((c) => ({ ...c, tipo: 'categoria' }))
  const grps = listar(COLECOES.GRUPOS).map((g) => ({ ...g, tipo: 'grupo' }))
  return [...cats, ...grps].sort((a, b) => a.ordem - b.ordem)
}

// Verifica se uma categoria/grupo tem produtos vinculados
function temProdutosVinculados(item) {
  const produtos = listar(COLECOES.PRODUTOS)
  return produtos.some((p) => p.categoriaId === item.id)
}

// Coleção alvo por tipo
function colecaoDe(tipo) {
  return tipo === 'categoria' ? COLECOES.CATEGORIAS : COLECOES.GRUPOS
}

// Grava removendo campo 'tipo' (interno)
function gravar(item) {
  const { tipo, ...dados } = item
  salvarItem(colecaoDe(tipo), dados)
}

export default function Categorias() {
  const [lista, setLista] = useState(carregar)
  const [novoNome, setNovoNome] = useState('')
  const [novoTipo, setNovoTipo] = useState('categoria') // 'categoria' | 'grupo'
  const [filtro, setFiltro] = useState('todos') // 'todos' | 'categoria' | 'grupo'
  const [toast, setToast] = useState('')

  // Recarrega lista + toast
  const atualizar = (texto) => {
    setLista(carregar())
    if (texto) {
      setToast(texto)
      setTimeout(() => setToast(''), 3000)
    }
  }

  // Filtra lista
  const listaFiltrada = useMemo(() => {
    if (filtro === 'todos') return lista
    return lista.filter((item) => item.tipo === filtro)
  }, [lista, filtro])

  // --- Handlers ---
  const adicionar = (e) => {
    e.preventDefault()
    const nome = novoNome.trim()
    if (!nome) return setToast('Digite um nome para a seção.')
    const ultimaOrdem = lista.reduce((maior, i) => Math.max(maior, i.ordem), 0)
    gravar({ tipo: novoTipo, id: gerarId(), nome, ordem: ultimaOrdem + 1, ativa: true })
    setNovoNome('')
    atualizar(`${novoTipo === 'categoria' ? 'Categoria' : 'Grupo'} adicionado.`)
  }

  const renomear = (item) => {
    const nome = window.prompt('Novo nome da seção:', item.nome)
    if (nome === null) return
    if (!nome.trim()) return setToast('O nome não pode ficar vazio.')
    gravar({ ...item, nome: nome.trim() })
    atualizar('Nome atualizado.')
  }

  const alternar = (item) => {
    const ligada = item.ativa !== false
    gravar({ ...item, ativa: !ligada })
    atualizar(ligada ? 'Seção ocultada no cardápio.' : 'Seção visível no cardápio.')
  }

  const mover = (indiceFiltrado, direcao) => {
    const outro = listaFiltrada[indiceFiltrado + direcao]
    if (!outro) return
    const atual = listaFiltrada[indiceFiltrado]
    // Encontra índices na lista original (ordenada)
    const idxAtual = lista.findIndex((i) => i.tipo === atual.tipo && i.id === atual.id)
    const idxOutro = lista.findIndex((i) => i.tipo === outro.tipo && i.id === outro.id)
    if (idxAtual === -1 || idxOutro === -1) return
    const listaAtualizada = [...lista]
    ;[listaAtualizada[idxAtual].ordem, listaAtualizada[idxOutro].ordem] = [listaAtualizada[idxOutro].ordem, listaAtualizada[idxAtual].ordem]
    gravar(listaAtualizada[idxAtual])
    gravar(listaAtualizada[idxOutro])
    atualizar('Ordem atualizada.')
  }

  const excluir = (item) => {
    // Verifica produtos vinculados
    if (temProdutosVinculados(item)) {
      if (!window.confirm(`A seção "${item.nome}" tem produtos vinculados. Excluir mesmo assim?`)) return
    } else if (!window.confirm(`Excluir a seção "${item.nome}"?`)) return
    removerItem(colecaoDe(item.tipo), item.id)
    atualizar('Seção excluída.')
  }

  // Toast
  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  // Chip filtro
  const ChipFiltro = ({ label, value, active, onClick }) => (
    <button
      type="button"
      className={`${styles.chip} ${active ? styles.chipAtivo : ''}`}
      onClick={onClick}
      aria-pressed={active}
    >
      {label}
    </button>
  )

  // Toggle animado
  const Toggle = ({ checked, onChange, label, disabled }) => (
    <label className={`${styles.toggle} ${checked ? styles.toggleOn : ''}`} disabled={disabled}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} />
      <span className={styles.toggleThumb}></span>
      <span className={styles.toggleLabel}>{label}</span>
    </label>
  )

  // Botão base
  const Botao = ({ children, variant = 'secondary', onClick, disabled, className = '', type = 'button' }) => (
    <button
      type={type}
      className={`${styles.botao} ${styles[`botao${variant.charAt(0).toUpperCase() + variant.slice(1)}`]} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )

  // Card de seção (categoria ou grupo)
  const CardSecao = ({ item, idxFiltrado }) => {
    const ligada = item.ativa !== false
    const isPrimeiro = idxFiltrado === 0
    const isUltimo = idxFiltrado === listaFiltrada.length - 1

    return (
      <li key={item.tipo + item.id} className={`${styles.card} ${!ligada ? styles.cardOff : ''}`}>
        <div className={styles.cardTopo}>
          <span className={styles.cardOrdem}>{idxFiltrado + 1}</span>
          <div className={styles.cardInfo}>
            <strong className={styles.cardNome}>{item.nome}</strong>
            <span className={styles.cardTipo}>{item.tipo === 'categoria' ? 'Categoria' : 'Grupo'}</span>
          </div>
          <Toggle
            checked={ligada}
            onChange={() => alternar(item)}
            label={ligada ? 'Visível' : 'Oculto'}
          />
        </div>
        <div className={styles.cardAcoes}>
          <Botao variant="secondary" size="sm" onClick={() => mover(idxFiltrado, -1)} disabled={isPrimeiro}>
            Subir
          </Botao>
          <Botao variant="secondary" size="sm" onClick={() => mover(idxFiltrado, 1)} disabled={isUltimo}>
            Descer
          </Botao>
          <Botao variant="secondary" size="sm" onClick={() => renomear(item)}>
            Renomear
          </Botao>
          <Botao variant="danger" size="sm" onClick={() => excluir(item)}>
            Excluir
          </Botao>
        </div>
      </li>
    )
  }

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.titulo}>Categorias</h1>
        <p className={styles.sub}>Organize as seções do cardápio (categorias + grupos)</p>
      </header>

      {/* Toast */}
      {toast && <div className={styles.toast} role="status">{toast}</div>}

      {/* Form nova seção */}
      <form className={styles.form} onSubmit={adicionar}>
        <div className={styles.formRow}>
          <label className={styles.label}>
            <select
              value={novoTipo}
              onChange={(e) => setNovoTipo(e.target.value)}
              className={styles.select}
            >
              <option value="categoria">Categoria</option>
              <option value="grupo">Grupo</option>
            </select>
          </label>
          <label className={styles.label}>
            <input
              type="text"
              value={novoNome}
              onChange={(e) => setNovoNome(e.target.value)}
              placeholder="Nome (ex: Sobremesas, Bebidas...)"
              className={styles.input}
              required
            />
          </label>
        </div>
        <Botao variant="primary" type="submit" fullWidth>
          Adicionar Seção
        </Botao>
      </form>

      {/* Chips de filtro */}
      <div className={styles.filtros} role="group" aria-label="Filtrar por tipo">
        <ChipFiltro label="Todas" value="todos" active={filtro === 'todos'} onClick={() => setFiltro('todos')} />
        <ChipFiltro label="Categorias" value="categoria" active={filtro === 'categoria'} onClick={() => setFiltro('categoria')} />
        <ChipFiltro label="Grupos" value="grupo" active={filtro === 'grupo'} onClick={() => setFiltro('grupo')} />
      </div>

      {/* Lista de cards */}
      <ul className={styles.lista} role="list">
        {listaFiltrada.length === 0 ? (
          <li className={styles.vazio}>Nenhuma seção encontrada.</li>
        ) : (
          listaFiltrada.map((item, idxFiltrado) => (
            <CardSecao key={item.tipo + item.id} item={item} idxFiltrado={idxFiltrado} />
          ))
        )}
      </ul>
    </section>
  )
}