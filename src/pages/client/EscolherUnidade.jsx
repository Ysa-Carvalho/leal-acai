import { useNavigate } from "react-router-dom";
import {
  listar,
  setUnidadeSelecionada,
  COLECOES,
} from "../../services/storage";
import Button from "../../components/atoms/Button/Button";
import styles from "./EscolherUnidade.module.css";

export default function EscolherUnidade() {
  const navigate = useNavigate();
  const unidades = listar(COLECOES.UNIDADES).filter((unidade) => unidade.ativa);

  function escolher(id) {
    setUnidadeSelecionada(id);
    navigate("/cardapio");
  }

  return (
    <main className={styles.pagina}>
      <section className={styles.cartao}>
        <h1 className={styles.titulo}>Escolha sua unidade</h1>
        <p className={styles.subtitulo}>
          Selecione a unidade mais perto de você
        </p>
        <div className={styles.lista}>
          {unidades.map((unidade) => (
            <Button
              key={unidade.id}
              fullWidth
              onClick={() => escolher(unidade.id)}
            >
              {unidade.nome}
            </Button>
          ))}
        </div>
      </section>
    </main>
  );
}
