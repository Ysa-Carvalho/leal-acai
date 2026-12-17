import { Routes, Route, Navigate } from "react-router-dom";

import ClientTemplate from "./templates/ClientTemplate";
import AdminTemplate from "./templates/AdminTemplate";
import RotaProtegidaAdmin from "./components/RotaProtegidaAdmin";

import Cardapio from "./pages/client/Cardapio";
import Produto from "./pages/client/Produto";
import Carrinho from "./pages/client/Carrinho";
import FinalizarPedido from "./pages/client/FinalizarPedido";

import Login from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import Produtos from "./pages/admin/Produtos";
import Pedidos from "./pages/admin/Pedidos";
import ProdutoForm from "./pages/admin/ProdutoForm";
import Categorias from "./pages/admin/Categorias";
import Configuracoes from "./pages/admin/Configuracoes";

export default function App() {
  return (
    <Routes>
      <Route element={<ClientTemplate />}>
        <Route path="/" element={<Cardapio />} />
        <Route path="/cardapio" element={<Navigate to="/" replace />} />
        <Route path="/produto/:id" element={<Produto />} />
        <Route path="/carrinho" element={<Carrinho />} />
        <Route path="/finalizar-pedido" element={<FinalizarPedido />} />
      </Route>

      <Route path="/admin/login" element={<Login />} />

      <Route path="/admin" element={<RotaProtegidaAdmin />}>
        <Route element={<AdminTemplate />}>
          <Route index element={<Dashboard />} />
          <Route path="produtos" element={<Produtos />} />
          <Route path="produtos/novo" element={<ProdutoForm />} />
          <Route path="produtos/:id/editar" element={<ProdutoForm />} />
          <Route path="pedidos" element={<Pedidos />} />
          <Route path="categorias" element={<Categorias />} />
          <Route path="configuracoes" element={<Configuracoes />} />
        </Route>
      </Route>
    </Routes>
  );
}
