import { NavLink, Outlet } from 'react-router-dom'

export default function AdminTemplate() {
  return (
    <div>
      <aside>
        <nav>
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/produtos">Produtos</NavLink>
          <NavLink to="/admin/categorias">Categorias</NavLink>
          <NavLink to="/admin/configuracoes">Configurações</NavLink>
        </nav>
      </aside>
      <main>
        <Outlet />
      </main>
    </div>
  )
}