import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import SeletorUnidade from "../components/organisms/SeletorUnidade/SeletorUnidade";
import {
  listar,
  getUnidadeSelecionada,
  setUnidadeSelecionada,
  COLECOES,
} from "../services/storage";

export default function ClientTemplate() {
  const [unidadeSalva, setUnidadeSalva] = useState(() =>
    getUnidadeSelecionada(),
  );

  const unidades = listar(COLECOES.UNIDADES).filter((u) => u.ativa);
  const unidadeAtual = unidades.find((u) => u.id === unidadeSalva);

  // Enquanto a pessoa não escolheu, o cardápio de trás mostra a primeira unidade
  const unidadeId = unidadeAtual?.id ?? unidades[0]?.id;

  function escolherUnidade(id) {
    setUnidadeSelecionada(id);
    setUnidadeSalva(id);
  }

  return (
    <div>
      <header>
        <Link to="/">Cardápio</Link>
        <Link to="/carrinho">Carrinho</Link>
        <SeletorUnidade
          unidades={unidades}
          unidadeAtual={unidadeAtual}
          onEscolher={escolherUnidade}
        />
      </header>
      <main>
        <Outlet key={unidadeId} context={{ unidadeId }} />
      </main>
    </div>
  );
}
