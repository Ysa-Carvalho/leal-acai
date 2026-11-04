import { useNavigate, useOutletContext } from "react-router-dom"
import ProductCard from "../../components/molecules/ProductCard"
import { useState } from "react"
import {
    listar,
    COLECOES,
} from "../../services/storage.js"
import styles from "./Cardapio.module.css"


export default function Cardapio() {
      const navigate = useNavigate()
      const { unidadeId } = useOutletContext()
      const produtos = listar(COLECOES.PRODUTOS)
      const [pesquisa, setPesquisa] = useState("")
      const [tamanhoSelecionado, setTamanhoSelecionado] = useState("todos")

      const tamanhosDisponiveis = [
          ...new Map(
              produtos
                  .filter(produto => produto.unidadeId === unidadeId)
                  .flatMap(produto => produto.tamanhos)
                  .filter(tamanho => tamanho.ativo)
                  .map(tamanho => [tamanho.id, tamanho])
          ).values()
      ]

      const normalizarTexto = (texto) => {
          return texto
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .toLowerCase()
      }

      const tamanhosFiltrados = (produto) =>
      produto.tamanhos.filter(tamanho =>
          tamanho.ativo &&
          (
              tamanhoSelecionado === "todos" ||
              tamanho.id === tamanhoSelecionado
          ) &&
          (
              normalizarTexto(produto.nome).includes(normalizarTexto(pesquisa)) ||
              normalizarTexto(tamanho.nome).includes(normalizarTexto(pesquisa))
          )
      )
      
      const produtosUnidade = produtos.filter(
          produto =>
              produto.unidadeId === unidadeId &&
              produto.ativo &&
              tamanhosFiltrados(produto).length > 0
      )

  return (
        <main>
          <h1>Cardápio</h1>

          <input
              type="text"
              className={styles.pesquisa}
              placeholder="Pesquisar açaí..."
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
          />

          <div className={styles.filtrosTamanho}>
              <button
                  className={tamanhoSelecionado === "todos" ? styles.ativo : ""}
                  onClick={() => setTamanhoSelecionado("todos")}
              >
                  Todos
              </button>

              {tamanhosDisponiveis.map(tamanho => (
                  <button
                      key={tamanho.id}
                      className={tamanhoSelecionado === tamanho.id ? styles.ativo : ""}
                      onClick={() => setTamanhoSelecionado(tamanho.id)}
                  >
                      {tamanho.nome}
                  </button>
              ))}
          </div>

          <div>
               {produtosUnidade.map(produto => 
                    tamanhosFiltrados(produto)
                         .map(tamanho => (
                             <ProductCard
                                  key={tamanho.id}
                                  produto={produto}
                                  tamanho={tamanho}
                                  onMontar={(produtoId, tamanhoId) =>
                                    navigate(`/produto/${produtoId}?tamanho=${tamanhoId}`)

                                  }
                            />
                         ))
               )}
          </div>
        </main>
  )
}
