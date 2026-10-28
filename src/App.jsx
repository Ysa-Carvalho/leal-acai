import { Routes, Route } from "react-router-dom";

import ClientTemplate from "./templates/ClientTemplate";
import AdminTemplate from "./templates/AdminTemplate";

import EscolherUnidade from "./pages/client/EscolherUnidade";
import Cardapio from "./pages/client/Cardapio";
import Produto from "./pages/client/Produto";
import Carrinho from "./pages/client/Carrinho";
import FinalizarPedido from "./pages/client/FinalizarPedido";

import Dashboard from "./pages/admin/Dashboard";
import Produtos from "./pages/admin/Produtos";
import ProdutoForm from "./pages/admin/ProdutoForm";
import Categorias from "./pages/admin/Categorias";
import Configuracoes from "./pages/admin/Configuracoes";

export default function App() {
  return (
    <Routes>
      <Route element={<ClientTemplate />}>
        <Route path="/" element={<EscolherUnidade />} />
        <Route path="/cardapio" element={<Cardapio />} />
        <Route path="/produto/:id" element={<Produto />} />
        <Route path="/carrinho" element={<Carrinho />} />
        <Route path="/finalizar-pedido" element={<FinalizarPedido />} />
      </Route>

      <Route path="/admin" element={<AdminTemplate />}>
        <Route index element={<Dashboard />} />
        <Route path="produtos" element={<Produtos />} />
        <Route path="produtos/novo" element={<ProdutoForm />} />
        <Route path="produtos/:id/editar" element={<ProdutoForm />} />
        <Route path="categorias" element={<Categorias />} />
        <Route path="configuracoes" element={<Configuracoes />} />
      </Route>
    </Routes>
  );
}
