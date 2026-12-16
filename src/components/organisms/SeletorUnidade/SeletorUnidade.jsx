import { useState } from "react";
import Button from "../../atoms/Button/Button";
import { getCarrinho, limparCarrinho } from "../../../services/storage";
import styles from "./SeletorUnidade.module.css";

export default function SeletorUnidade({ unidades, unidadeAtual, onEscolher }) {
  const [aberto, setAberto] = useState(false);

  const primeiroAcesso = !unidadeAtual;
  const mostrarJanela = primeiroAcesso || aberto;

  function escolher(unidade) {
    if (unidadeAtual && unidade.id === unidadeAtual.id) {
      setAberto(false);
      return;
    }

    const temItens = getCarrinho().length > 0;
    if (unidadeAtual && temItens) {
      const confirmou = window.confirm(
        "Trocar de unidade esvazia seu carrinho. Quer continuar?",
      );
      if (!confirmou) return;
    }

    limparCarrinho();
    onEscolher(unidade.id);
    setAberto(false);
  }

  return (
    <>
      {unidadeAtual && (
        <button
          type="button"
          className={styles.botaoTrocar}
          onClick={() => setAberto(true)}
        >
          Unidade: {unidadeAtual.nome} (trocar)
        </button>
      )}

      {mostrarJanela && (
        <div
          className={styles.fundo}
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-seletor-unidade"
        >
          <div className={styles.janela}>
            <h2 id="titulo-seletor-unidade" className={styles.titulo}>
              Escolha sua unidade
            </h2>
            <p className={styles.subtitulo}>
              Selecione a unidade mais perto de você
            </p>

            <div className={styles.lista}>
              {unidades.map((unidade) => (
                <Button
                  key={unidade.id}
                  fullWidth
                  onClick={() => escolher(unidade)}
                >
                  {unidade.nome}
                </Button>
              ))}
            </div>

            {!primeiroAcesso && (
              <Button
                variant="secondary"
                fullWidth
                onClick={() => setAberto(false)}
              >
                Cancelar
              </Button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
