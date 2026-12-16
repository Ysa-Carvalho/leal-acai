import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { getCarrinho, salvarCarrinho } from "../../services/storage.js";
import { detalharItem, formatarPreco } from "../../utils/carrinho.js";
import Button from "../../components/atoms/Button/Button.jsx";

import styles from "./Carrinho.module.css";

export default function Carrinho() {
  const { atualizarQuantidadeCarrinho } = useOutletContext();
  const [itens, setItens] = useState(() => getCarrinho());
  const navigate = useNavigate();
  const itensDetalhados = itens
    .map((item) => detalharItem(item))
    .filter((item) => item !== null);

  function atualizarCarrinho(novaLista) {
    salvarCarrinho(novaLista);
    setItens(novaLista);
    atualizarQuantidadeCarrinho();
  }

  function aumentarQuantidade(itemId) {
    const novaLista = itens.map((item) =>
      item.idItem === itemId
        ? { ...item, quantidade: item.quantidade + 1 }
        : item,
    );
    atualizarCarrinho(novaLista);
  }

  function diminuirQuantidade(itemId) {
    const novaLista = itens.map((item) =>
      item.idItem === itemId && item.quantidade > 1
        ? { ...item, quantidade: item.quantidade - 1 }
        : item,
    );
    atualizarCarrinho(novaLista);
  }

  function removerItem(itemId) {
    const novaLista = itens.filter((item) => item.idItem !== itemId);
    atualizarCarrinho(novaLista);
  }

  const total = itensDetalhados.reduce((soma, item) => soma + item.subtotal, 0);

  if (itensDetalhados.length === 0) {
    return (
      <section className={styles.container}>
        <h1>Meu carrinho</h1>

        <p>
          <strong>Seu carrinho está vazio</strong>
        </p>

        <Link to="/">Voltar ao cardápio</Link>
      </section>
    );
  }
  return (
    <section className={styles.container}>
      <h1>Meu carrinho</h1>

      {itensDetalhados.map((item) => (
        <article key={item.idItem} className={styles.item}>
          <h2>{item.nomeProduto}</h2>

          <p>Tamanho: {item.nomeTamanho}</p>

          <p>
            Escolhas:{" "}
            {item.escolhas.length > 0 ? item.escolhas.join(", ") : "Nenhuma"}
          </p>

          <p>
            Colher descartável:{" "}
            {item.colherDescartavel === "sim" ? "Sim" : "Não"}
          </p>

          {item.observacao && <p>Observação: {item.observacao}</p>}

          <div>
            <button
              onClick={() => diminuirQuantidade(item.idItem)}
              aria-label="Diminuir quantidade"
            >
              -
            </button>

            <span>{item.quantidade}</span>

            <button
              onClick={() => aumentarQuantidade(item.idItem)}
              aria-label="Aumentar quantidade"
            >
              +
            </button>
          </div>

          <button
            onClick={() => removerItem(item.idItem)}
            aria-label={`Remover ${item.nomeProduto}`}
          >
            Remover
          </button>

          <p>Subtotal: {formatarPreco(item.subtotal)}</p>
        </article>
      ))}
      <h2>Total: {formatarPreco(total)}</h2>

      <Button fullWidth onClick={() => navigate("/finalizar-pedido")}>
        Finalizar pedido
      </Button>
    </section>
  );
}
