import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { House, ShoppingCart } from "lucide-react";
import SeletorUnidade from "../components/organisms/SeletorUnidade/SeletorUnidade";
import {
  listar,
  getUnidadeSelecionada,
  setUnidadeSelecionada,
  getCarrinho,
  COLECOES,
} from "../services/storage";

import styles from "./ClientTemplate.module.css";

export default function ClientTemplate() {
  const [unidadeSalva, setUnidadeSalva] = useState(() =>
    getUnidadeSelecionada(),
  );

  const [quantidadeCarrinho, setQuantidadeCarrinho] = useState(() =>
  getCarrinho().reduce(
    (total, item) => total + item.quantidade,
    0
  )
);
function atualizarQuantidadeCarrinho() {
  const total = getCarrinho().reduce(
    (soma, item) => soma + item.quantidade,
    0
  )
  setQuantidadeCarrinho(total)
}

  const unidades = listar(COLECOES.UNIDADES).filter((u) => u.ativa);
  const unidadeAtual = unidades.find((u) => u.id === unidadeSalva);

  // Enquanto a pessoa não escolheu, o cardápio de trás mostra a primeira unidade
  const unidadeId = unidadeAtual?.id ?? unidades[0]?.id;

  function escolherUnidade(id) {
    setUnidadeSelecionada(id);
    setUnidadeSalva(id);
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <img src="/leal-acai-logo.svg" alt="Leal Açaí" className={styles.logo} />

        <SeletorUnidade
          unidades={unidades}
          unidadeAtual={unidadeAtual}
          onEscolher={escolherUnidade}
        />
      </header>
      <main className={styles.conteudo}>
        <Outlet key={unidadeId} context={{ unidadeId, atualizarQuantidadeCarrinho }} />
      </main>
      <nav className={styles.bottomMenu} aria-label="Menu principal">
        <NavLink
           to="/"
           className={({ isActive }) => isActive ? styles.ativo : ""}
        >
           <House size={22} />
           <span>Cardápio</span>
        </NavLink>

        <NavLink
           to="/carrinho"
           className={({ isActive }) => isActive ? styles.ativo : ""}
           aria-label={`Carrinho, ${quantidadeCarrinho} ${quantidadeCarrinho === 1 ? "item" : "itens"}`}
        >
          <span className={styles.iconeCarrinho}>
            <ShoppingCart size={22} />

            {quantidadeCarrinho > 0 && (
              <span className={styles.contadorCarrinho}>
                {quantidadeCarrinho}
              </span>
            )}
          </span>
           <span>Carrinho</span>
        </NavLink>
      </nav>
    </div>
  );
}
