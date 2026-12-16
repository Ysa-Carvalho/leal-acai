/**
 * Tela de lista de produtos (admin).
 * Visual igual ao cardápio do cliente: cartões com imagem, descrição, preço, "Incluso" e ações.
 * - Busca por nome
 * - Filtro por categoria (chips)
 * - Unidade vem do context do AdminTemplate (seletor do topo)
 * - Ações: Editar (outline), Excluir (outline vermelho), Toggle disponível/pausado
 * - Mobile-first: botões/chips mínimos 44px, max-width 720px centralizado
 * - Só variáveis do tokens.css
 */
import { useState, useEffect, useMemo } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  listar,
  removerItem,
  salvarItem,
  COLECOES,
} from '../../services/storage'
import styles from './Produtos.module.css'

// Nomes amigáveis das unidades (para exibição)
const NOMES_UNIDADE = {
  'beira-rio': 'Beira Rio',
  'siqueira': 'Siqueira',
}

export default function Produtos() {
  // Lê a unidade escolhida no topo (via Outlet context do AdminTemplate)
  const { unidadeId } = useOutletContext()
  const nomeUnidade = NOMES_UNIDADE[unidadeId] || unidadeId

  // Estado: todos os produtos (recarrega do storage)
  const [produtos, setProdutos] = useState(() => listar(COLECOES.PRODUTOS))
  // Estado: categorias (para montar chips de filtro)
  const [categorias, setCategorias] = useState(() => listar(COLECOES.CATEGORIAS))
  // Estado: termo de busca
  const [busca, setBusca] = useState('')
  // Estado: categoria ativa no filtro (null = "Todas")
  const [categoriaAtiva, setCategoriaAtiva] = useState(null)
  // Estado: ID do produto sendo excluído (para loading)
  const [excluindoId, setExcluindoId] = useState(null)
  // Estado: toast de feedback
  const [toast, setToast] = useState('')

  // Recarrega listas quando storage muda (outras telas podem ter alterado)
  useEffect(() => {
    setProdutos(listar(COLECOES.PRODUTOS))
    setCategorias(listar(COLECOES.CATEGORIAS))
  }, [])

  // Produtos filtrados por unidade (do topo), busca e categoria
  const produtosFiltrados = useMemo(() => {
    return produtos
      .filter((p) => p.unidadeId === unidadeId)
      .filter((p) => !busca || p.nome.toLowerCase().includes(busca.toLowerCase()))
      .filter((p) => !categoriaAtiva || p.categoriaId === categoriaAtiva)
  }, [produtos, unidadeId, busca, categoriaAtiva])

  // Alterna ativo/pausado do produto
  const toggleAtivo = (produto) => {
    salvarItem(COLECOES.PRODUTOS, { ...produto, ativo: !produto.ativo })
    setProdutos(listar(COLECOES.PRODUTOS))
    setToast(produto.ativo ? 'Produto pausado.' : 'Produto ativado.')
    // Limpa toast depois de 3s
    setTimeout(() => setToast(''), 3000)
  }

  // Exclui produto com confirmação
  const handleDelete = (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este produto?')) return
    setExcluindoId(id)
    removerItem(COLECOES.PRODUTOS, id)
    setProdutos(listar(COLECOES.PRODUTOS))
    setExcluindoId(null)
    setToast('Produto excluído.')
    setTimeout(() => setToast(''), 3000)
  }

  // Pega o menor preço (menor tamanho) para exibir no cartão
  const precoMenor = (tamanhos) => {
    if (!tamanhos?.length) return null
    const precosValidos = tamanhos.map((t) => Number(t.preco)).filter((p) => Number.isFinite(p))
    if (!precosValidos.length) return null
    return Math.min(...precosValidos)
  }

  // Pega tamanhos ativos ordenados por gramas para chips
  const tamanhosAtivos = (tamanhos) => {
    if (!tamanhos?.length) return []
    return tamanhos
      .filter((t) => t.ativo && t.gramas)
      .sort((a, b) => a.gramas - b.gramas)
  }

  // Formata gramas para exibição (ex: 233g, 1kg)
  const formatarGramas = (g) => {
    const num = Number(g)
    if (!Number.isFinite(num)) return '—'
    if (num >= 1000) return `${num / 1000}kg`
    return `${num}g`
  }

  // Monta texto "Incluso" baseado nos limites do primeiro tamanho ativo
  const inclusosTexto = (tamanhos) => {
    const tam = tamanhos?.find((t) => t.ativo) || tamanhos?.[0]
    if (!tam?.limites) return []
    const l = tam.limites
    const partes = []
    if (l.cremes) partes.push(`${l.cremes} Creme${l.cremes > 1 ? 's' : ''}`)
    if (l.acompanhamentos)
      partes.push(`${l.acompanhamentos} Acompanhamento${l.acompanhamentos > 1 ? 's' : ''}`)
    if (l.frutas) partes.push(`${l.frutas} Fruta${l.frutas > 1 ? 's' : ''}`)
    if (l.coberturas) partes.push(`${l.coberturas} Cobertura${l.coberturas > 1 ? 's' : ''}`)
    return partes
  }

  // Renderiza um chip de categoria
  const ChipCategoria = ({ categoria, ativo, onClick }) =>
    (
      <button
        type="button"
        className={`${styles.chip} ${ativo ? styles.chipAtivo : ''}`}
        onClick={onClick}
        aria-pressed={ativo}
      >
        {categoria.nome}
      </button>
    )

  // Renderiza um cartão de produto (estilo cardápio)
  const CartaoProduto = ({ produto }) => {
    const preco = precoMenor(produto.tamanhos)
    const tamanhos = tamanhosAtivos(produto.tamanhos)
    const inclusos = inclusosTexto(produto.tamanhos)
    // A foto fica em cada tamanho; usa a do primeiro tamanho ativo (ou a do produto, se existir)
    const foto = (tamanhos[0]?.imagem || produto.imagem || '').trim()
    const temImagem = Boolean(foto)

    return (
      <li key={produto.id} className={styles.cartao}>
        {/* Imagem quadrada 100x100, alinhada ao topo */}
        <div className={styles.imagemWrap}>
          {temImagem ? (
            <img
              src={foto}
              alt={produto.nome}
              className={styles.imagem}
              loading="lazy"
            />
          ) : (
            <span className={styles.imagemPlaceholder}>Imagem em breve</span>
          )}
        </div>

        {/* Conteúdo do cartão */}
        <div className={styles.conteudo}>
          {/* Título + preço */}
          <div className={styles.topo}>
            <h3 className={styles.titulo}>{produto.nome}</h3>
            {preco !== null && (
              <span className={styles.preco}>{produto.precoPrefixo || 'A partir de'} R$ {preco.toFixed(2).replace('.', ',')}</span>
            )}
          </div>

          {/* Chips de tamanho */}
          {tamanhos.length > 0 && (
            <div className={styles.tamanhosChips}>
              {tamanhos.map((t) => (
                <span key={t.gramas} className={styles.tamanhoChip}>
                  {formatarGramas(t.gramas)}
                </span>
              ))}
            </div>
          )}

          {/* Descrição */}
          {produto.descricao && (
            <p className={styles.descricao}>{produto.descricao}</p>
          )}

          {/* Box "Incluso neste Açaí:" */}
          {inclusos.length > 0 && (
            <div className={styles.incluso}>
              <span className={styles.inclusoTitulo}>Incluso no menor tamanho:</span>
              <ul className={styles.inclusoLista}>
                {inclusos.map((item, i) => (
                  <li key={i} className={styles.inclusoItem}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Ações: Editar | Excluir | Toggle */}
          <div className={styles.acoes}>
            <Link
              to={`/admin/produtos/${produto.id}/editar`}
              className={`${styles.botao} ${styles.botaoSecundario}`}
            >
              Editar
            </Link>
            <button
              type="button"
              className={`${styles.botao} ${styles.botaoPerigo}`}
              onClick={() => handleDelete(produto.id)}
              disabled={excluindoId === produto.id}
            >
              {excluindoId === produto.id ? 'Excluindo…' : 'Excluir'}
            </button>
            <label className={`${styles.toggle} ${produto.ativo ? styles.toggleAtivo : ''}`}>
              <input
                type="checkbox"
                checked={produto.ativo}
                onChange={() => toggleAtivo(produto)}
              />
              <span className={styles.toggleThumb}></span>
              <span className={styles.toggleLabel}>
                {produto.ativo ? 'Disponível' : 'Pausado'}
              </span>
            </label>
          </div>
        </div>
      </li>
    )
  }

  return (
    <section className={styles.container}>
      {/* Cabeçalho da página: título com nome da unidade + botão novo */}
      <header className={styles.header}>
        <h1 className={styles.tituloPagina}>Produtos · {nomeUnidade}</h1>
        <Link to="/admin/produtos/novo" className={`${styles.botao} ${styles.botaoPrimario}`}>
          Novo Produto
        </Link>
      </header>

      {/* Campo de busca */}
      <div className={styles.buscaWrap}>
        <input
          type="search"
          className={styles.busca}
          placeholder="Pesquisar produto…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          aria-label="Pesquisar produto"
        />
      </div>

      {/* Filtros por categoria (chips) */}
      {categorias.length > 0 && (
        <div className={styles.filtros} role="group" aria-label="Filtrar por categoria">
          <ChipCategoria
            categoria={{ nome: 'Todas', id: null }}
            ativo={categoriaAtiva === null}
            onClick={() => setCategoriaAtiva(null)}
          />
          {categorias
            .filter((c) => c.ativa !== false)
            .map((cat) => (
              <ChipCategoria
                key={cat.id}
                categoria={cat}
                ativo={categoriaAtiva === cat.id}
                onClick={() => setCategoriaAtiva(categoriaAtiva === cat.id ? null : cat.id)}
              />
            ))}
        </div>
      )}

      {/* Lista de cartões */}
      <ul className={styles.lista} role="list">
        {produtosFiltrados.length === 0 ? (
          <li className={styles.vazio}>
            {busca || categoriaAtiva
              ? 'Nenhum produto encontrado com esse filtro.'
              : 'Nenhum produto cadastrado nesta unidade.'}
          </li>
        ) : (
          produtosFiltrados.map((produto) => <CartaoProduto key={produto.id} produto={produto} />)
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