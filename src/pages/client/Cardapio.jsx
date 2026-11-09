import { useNavigate, useOutletContext } from "react-router-dom"
import ProductCard from "../../components/molecules/ProductCard"
import { useState, useRef } from "react"
import {
    listar,
    COLECOES,
} from "../../services/storage.js"
import styles from "./Cardapio.module.css"


export default function Cardapio() {
      const navigate = useNavigate()
      const { unidadeId } = useOutletContext()
      const produtos = listar(COLECOES.PRODUTOS)
      const [tamanhoSelecionado, setTamanhoSelecionado] = useState("todos")
      const filtrosRef = useRef(null)

      const arrastando = useRef(false)
      const inicioX = useRef(0)
      const scrollInicial = useRef(0)

      function iniciarArraste(e) {
        arrastando.current = true
        inicioX.current = e.pageX
        scrollInicial.current = filtrosRef.current.scrollLeft
      }

      function moverArraste(e) {
        if (!arrastando.current) return

        const distancia = e.pageX - inicioX.current

        filtrosRef.current.scrollLeft = scrollInicial.current - distancia
      }

      function pararArraste() {
        arrastando.current = false
      }

      const tamanhosDisponiveis = [
          ...new Map(
              produtos
                  .filter(produto => produto.unidadeId === unidadeId)
                  .flatMap(produto => produto.tamanhos)
                  .filter(tamanho => tamanho.ativo)
                  .map(tamanho => [tamanho.id, tamanho])
          ).values()
      ]


     const tamanhosFiltrados = (produto) =>
        produto.tamanhos.filter(
            tamanho =>
            tamanho.ativo &&
            (
                tamanhoSelecionado === "todos" ||
                tamanho.id === tamanhoSelecionado
            )
        )
      
      const produtosUnidade = produtos.filter(
          produto =>
              produto.unidadeId === unidadeId &&
              produto.ativo &&
              tamanhosFiltrados(produto).length > 0
      )

  return (
        <main className={styles.container}>
          <h1>Cardápio</h1>

          <div 
              className={styles.filtrosTamanho}
              ref={filtrosRef}
              onMouseDown={iniciarArraste}
              onMouseMove={moverArraste}
              onMouseUp={pararArraste}
              onMouseLeave={pararArraste}
          >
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
