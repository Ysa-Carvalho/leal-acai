/**
 * Layout principal do admin.
 * Topo fixo com seletor de unidade (pílula) igual ao cardápio do cliente.
 * Sidebar desktop / dock mobile para navegação.
 * Conteúdo centralizado max-width 720px.
 * Só variáveis do tokens.css.
 */
import { useState, useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { getUnidadeSelecionada, setUnidadeSelecionada, listar, COLECOES } from '../services/storage'
import styles from './AdminTemplate.module.css'

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/produtos', label: 'Produtos' },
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

export default function AdminTemplate() {
  const location = useLocation()
  const [unidades, setUnidades] = useState(() => listar(COLECOES.UNIDADES))
  const [unidadeAtual, setUnidadeAtual] = useState(() => getUnidadeSelecionada() || 'beira-rio')
  const [menuAberto, setMenuAberto] = useState(false)

  // Recarrega unidades se storage mudou
  useEffect(() => {
    setUnidades(listar(COLECOES.UNIDADES))
  }, [])

  // Atualiza unidade selecionada no storage
  const trocarUnidade = (novaUnidade) => {
    setUnidadeSelecionada(novaUnidade)
    setUnidadeAtual(novaUnidade)
    setMenuAberto(false)
  }

  // Título da página baseado na rota
  const tituloPagina = links.find((l) => location.pathname.startsWith(l.to))?.label || 'Admin'

  // Unidades ativas para o seletor
  const unidadesAtivas = unidades.filter((u) => u.ativa !== false)

  return (
    <div className={styles.layout}>
      {/* Topo fixo: título + seletor de unidade (pílula) */}
      <header className={styles.topo}>
        <h1 className={styles.tituloTopo}>{tituloPagina}</h1>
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

      {/* Sidebar desktop / Dock mobile */}
      <aside className={styles.sidebar} aria-label="Navegação admin">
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
          <Outlet />
        </div>
      </main>
    </div>
  )
}