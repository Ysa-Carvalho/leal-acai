import { NavLink, Outlet } from 'react-router-dom'
import styles from './AdminTemplate.module.css'

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/produtos', label: 'Produtos' },
  { to: '/admin/categorias', label: 'Categorias' },
  { to: '/admin/configuracoes', label: 'Configurações' },
]

function linkClass({ isActive }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link
}

export default function AdminTemplate() {
  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <h2 className={styles.brand}>Leal Açaí · Admin</h2>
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
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  )
}