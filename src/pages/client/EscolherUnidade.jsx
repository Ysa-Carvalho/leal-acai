import { useNavigate } from "react-router-dom";
import {
  listar,
  setUnidadeSelecionada,
  COLECOES,
} from "../../services/storage";
import Button from "../../components/atoms/Button/Button";

export default function EscolherUnidade() {
  const navigate = useNavigate();
  const unidades = listar(COLECOES.UNIDADES).filter((unidade) => unidade.ativa);

  function escolher(id) {
    setUnidadeSelecionada(id);
    navigate("/cardapio");
  }

  return (
    <main>
      <h1>Escolha sua unidade</h1>
      {unidades.map((unidade) => (
        <Button key={unidade.id} fullWidth onClick={() => escolher(unidade.id)}>
          {unidade.nome}
        </Button>
      ))}
    </main>
  );
}
