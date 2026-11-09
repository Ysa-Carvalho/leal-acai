import styles from "./ProductCard.module.css"
import Button from "../../atoms/Button/Button.jsx"

export default function ProductCard({ produto, tamanho, onMontar }) {
    const foto = tamanho.imagem || produto.imagem
    return(
        <article className={styles.card}>
           <div className={styles.midia}>
                {foto ? (
                    <img
                    src={foto}
                    alt={`${produto.nome} ${tamanho.nome}`}
                    className={styles.imagem}
                    />
                ) : (
                    <div className={styles.imagemPlaceholder}>
                    Imagem em breve
                    </div>
                )}
                <span className={styles.etiqueta}>{tamanho.nome}</span>
            </div>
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
                        <li className={styles.cremes}>
                            <strong>{tamanho.limites.cremes}</strong>{" "}
                            {tamanho.limites.cremes === 1 ? "creme" : "cremes"}
                        </li>
                        <li className={styles.acompanhamentos}>
                            <strong>{tamanho.limites.acompanhamentos}</strong>{" "}
                            {tamanho.limites.acompanhamentos === 1 ? "acompanhamento" : "acompanhamentos"}
                        </li>
                        <li className={styles.frutas}>
                            <strong>{tamanho.limites.frutas}</strong>{" "}
                            {tamanho.limites.frutas === 1 ? "fruta" : "frutas"}
                        </li>
                        <li className={styles.coberturas}>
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