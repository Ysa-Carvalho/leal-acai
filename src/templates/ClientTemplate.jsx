import { Link, Outlet } from 'react-router-dom'

export default function ClientTemplate() {
  return (
    <div>
      <header>
        <Link to="/cardapio">Cardápio</Link>
        <Link to="/carrinho">Carrinho</Link>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
