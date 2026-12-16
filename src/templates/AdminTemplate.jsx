/**
 * Layout principal do admin.
 * Topo fixo com seletor de unidade (pílula) — a escolha fica em estado React (não mexe no cliente).
 * Sidebar desktop / Menu fixo mobile (bottom) para navegação.
 * Conteúdo centralizado max-width 720px.
 * Só variáveis do tokens.css.
 * Telas de novo/editar produto NÃO aparecem no menu inferior.
 * Passa a unidade escolhida para as páginas via Outlet context + key (força remount na troca).
 */
import { useState, useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { listar, COLECOES } from '../services/storage'
import styles from './AdminTemplate.module.css'

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/produtos', label: 'Produtos' },
  { to: '/admin/pedidos', label: 'Pedidos' },
  { to: '/admin/categorias', label: 'Categorias' },
  { to: '/admin/configuracoes', label: 'Configurações' },
]

const NOMES_UNIDADE = {
  'beira-rio': 'Beira Rio',
  'siqueira': 'Siqueira',
}

function linkClass({ isActive }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link
}

// Título da página baseado na rota (inclui sub-rotas de produto)
function obterTituloPagina(pathname) {
  if (pathname === '/admin') return 'Dashboard'
  if (pathname.startsWith('/admin/produtos/novo')) return 'Novo produto'
  if (pathname.startsWith('/admin/produtos/') && pathname.includes('/editar')) return 'Editar produto'
  if (pathname.startsWith('/admin/produtos')) return 'Produtos'
  if (pathname.startsWith('/admin/pedidos')) return 'Pedidos'
  if (pathname.startsWith('/admin/categorias')) return 'Categorias'
  if (pathname.startsWith('/admin/configuracoes')) return 'Configurações'
  return 'Admin'
}

// Verifica se a rota atual deve mostrar o menu inferior
function mostrarMenuInferior(pathname) {
  // Não mostrar nas telas de novo/editar produto
  if (pathname.startsWith('/admin/produtos/novo')) return false
  if (pathname.startsWith('/admin/produtos/') && pathname.includes('/editar')) return false
  // Mostrar nas principais
  return links.some((l) => pathname.startsWith(l.to))
}

export default function AdminTemplate() {
  const location = useLocation()
  const [unidades, setUnidades] = useState(() => listar(COLECOES.UNIDADES))
  // Unidade do admin fica SÓ em estado React (não usa getUnidadeSelecionada/setUnidadeSelecionada)
  const [unidadeAtual, setUnidadeAtual] = useState(() => {
    const lista = listar(COLECOES.UNIDADES)
    const ativas = lista.filter((u) => u.ativa !== false)
    return ativas[0]?.id || 'beira-rio'
  })
  const [menuAberto, setMenuAberto] = useState(false)

  // Recarrega unidades se storage mudou
  useEffect(() => {
    setUnidades(listar(COLECOES.UNIDADES))
  }, [])

  // Troca a unidade no estado do admin e fecha o menu
  const trocarUnidade = (novaUnidade) => {
    setUnidadeAtual(novaUnidade)
    setMenuAberto(false)
  }

  // Título da página dinâmico vindo da rota
  const tituloPagina = obterTituloPagina(location.pathname)

  // Unidades ativas para o seletor
  const unidadesAtivas = unidades.filter((u) => u.ativa !== false)

  // Verifica se deve mostrar o menu inferior
  const showBottomMenu = mostrarMenuInferior(location.pathname)

  return (
    <div className={styles.layout}>
      {/* Topo fixo: título + seletor de unidade (pílula) */}
      <header className={styles.topo}>
        <div className={styles.topoTitulo}>
          <img src="/leal-acai-logo.svg" alt="Leal Açaí" className={styles.logoTopo} />
          <h1 className={styles.tituloTopo}>{tituloPagina}</h1>
        </div>
        {unidadesAtivas.length > 1 && (
          <div className={styles.seletorWrap}>
            <button
              type="button"
              className={styles.seletorUnidade}
              onClick={() => setMenuAberto(!menuAberto)}
              aria-expanded={menuAberto}
              aria-haspopup="listbox"
              aria-label={`Unidade atual: ${NOMES_UNIDADE[unidadeAtual] || unidadeAtual}. Clique para trocar.`}
            >
              <span className={styles.seletorTexto}>
                Unidade: <strong>{NOMES_UNIDADE[unidadeAtual] || unidadeAtual}</strong>
              </span>
              <span className={styles.seletorSeta} aria-hidden="true">▾</span>
            </button>
            {menuAberto && (
              <ul className={styles.seletorMenu} role="listbox" aria-label="Escolher unidade">
                {unidadesAtivas.map((u) => (
                  <li key={u.id} role="option" aria-selected={unidadeAtual === u.id}>
                    <button
                      type="button"
                      className={`${styles.seletorOpcao} ${unidadeAtual === u.id ? styles.seletorOpcaoAtiva : ''}`}
                      onClick={() => trocarUnidade(u.id)}
                    >
                      {NOMES_UNIDADE[u.id] || u.nome}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </header>

      {/* Fecha menu se clicar fora */}
      <div
        className={menuAberto ? styles.overlayAberto : styles.overlayFechado}
        onClick={() => setMenuAberto(false)}
        aria-hidden="true"
      />

      {/* Sidebar desktop (apenas telas grandes) */}
      <aside className={styles.sidebar} aria-label="Navegação admin">
        <img src="/leal-acai-logo.svg" alt="Leal Açaí" className={styles.logoSidebar} />
        <nav className={styles.nav}>
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Conteúdo principal: max-width 720px centralizado */}
      <main className={styles.content}>
        <div className={styles.container}>
          {/* key=unidadeAtual força remount das páginas filhas ao trocar a unidade */}
          <Outlet key={unidadeAtual} context={{ unidadeId: unidadeAtual }} />
        </div>
      </main>

      {/* Menu fixo inferior (mobile) - 4 itens, não aparece em novo/editar produto */}
      {showBottomMenu && (
        <nav className={styles.bottomMenu} aria-label="Navegação principal">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `${styles.bottomMenuItem} ${isActive ? styles.bottomMenuItemActive : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  )
}