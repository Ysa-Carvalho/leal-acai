import styles from "./ProductCard.module.css"
import Button from "../../atoms/Button/Button.jsx"

export default function ProductCard({ produto, tamanho, onMontar }) {
    return(
        <article className={styles.card}>
            {produto.imagem ? (
                <img
                    src={produto.imagem}
                    alt={produto.nome}
                    className={styles.imagem}
                />
            ) : (
                <div className={styles.imagemPlaceholder}>
                  Imagem em breve
                </div>
            )
        }
            <div className={styles.conteudo}>
                <h3>
                     {produto.nome} {tamanho.nome}
                </h3>

                <p className={styles.descricao}>
                     {produto.descricao}
                </p>

                <strong className={styles.preco}>
                     {tamanho.preco.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                     })}
                </strong>

                <div className={styles.limites}>
                    <h4>Incluso neste Açaí:</h4>

                    <ul>
                        <li>
                            <strong>{tamanho.limites.cremes}</strong>{" "}
                            {tamanho.limites.cremes === 1 ? "creme" : "cremes"}
                        </li>
                        <li>
                            <strong>{tamanho.limites.acompanhamentos}</strong>{" "}
                            {tamanho.limites.acompanhamentos === 1 ? "acompanhamento" : "acompanhamentos"}
                        </li>
                        <li>
                            <strong>{tamanho.limites.frutas}</strong>{" "}
                            {tamanho.limites.frutas === 1 ? "fruta" : "frutas"}
                        </li>
                        <li>
                            <strong>{tamanho.limites.coberturas}</strong>{" "}
                            {tamanho.limites.coberturas === 1 ? "cobertura" : "coberturas"}
                        </li>
                    </ul>
                </div>

                <Button fullWidth onClick={() => onMontar(produto.id, tamanho.id)}
                >
                  Montar
                </Button>
            </div>
        </article>
    )
}