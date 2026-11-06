import { useParams, useSearchParams, useOutletContext, useNavigate, Navigate } from "react-router-dom"
import { listar, getCarrinho, salvarCarrinho, gerarId, COLECOES } from "../../services/storage.js"
import { useState } from "react"
import Button from "../../components/atoms/Button/Button.jsx"
import { formatarPreco } from "../../utils/carrinho"

import styles from "./Produto.module.css"

export default function Produto() {
const { id } = useParams()
const [searchParams] = useSearchParams()
const tamanhoId = searchParams.get("tamanho")
const { unidadeId } = useOutletContext()
const navigate = useNavigate()
const [cremesSelecionados, setCremesSelecionados] = useState([])
const [acompanhamentosSelecionados, setAcompanhamentosSelecionados] = useState([])
const [frutasSelecionadas, setFrutasSelecionadas] = useState([])
const [coberturasSelecionadas, setCoberturasSelecionadas] = useState([])

const produtos = listar(COLECOES.PRODUTOS)
const opcoes = listar(COLECOES.OPCOES)
const produto = produtos.find(produto => produto.id === id)

const tamanho = produto?.tamanhos.find(
    tamanho => tamanho.id === tamanhoId
)

const cremes = opcoes.filter(
    opcao => opcao.grupoId === "cremes" &&
    opcao.unidadeId === unidadeId &&
    opcao.ativa
)

const acompanhamentos = opcoes.filter(
    opcao => opcao.grupoId === "acompanhamentos" && 
    opcao.unidadeId === unidadeId && 
    opcao.ativa
)

const frutas = opcoes.filter(
    opcao => opcao.grupoId === "frutas" && 
    opcao.unidadeId === unidadeId && 
    opcao.ativa
)

const coberturas = opcoes.filter(
    opcao => opcao.grupoId === "coberturas" &&
     opcao.unidadeId === unidadeId &&
     opcao.ativa
)

function selecionarCreme(id) {
    if (cremesSelecionados.includes(id)) {
        setCremesSelecionados(
            cremesSelecionados.filter(cremeId => cremeId !== id)
        )
        return
    }

    if (tamanho && cremesSelecionados.length < tamanho.limites.cremes) {
        setCremesSelecionados([...cremesSelecionados, id])
    }
}
function selecionarAcompanhamento(id) {
    if (acompanhamentosSelecionados.includes(id)) {
        setAcompanhamentosSelecionados(
            acompanhamentosSelecionados.filter(acompanhamentoId => acompanhamentoId !== id)
        )
        return
    }

    if (tamanho && acompanhamentosSelecionados.length < tamanho.limites.acompanhamentos) {
        setAcompanhamentosSelecionados([...acompanhamentosSelecionados, id])
    }
}
function selecionarFruta(id) {
    if (frutasSelecionadas.includes(id)) {
        setFrutasSelecionadas(
            frutasSelecionadas.filter(frutaId => frutaId !== id)
        )
        return
    }

    if (tamanho && frutasSelecionadas.length < tamanho.limites.frutas) {
        setFrutasSelecionadas([...frutasSelecionadas, id])
    }
}
function selecionarCobertura(id) {
    if (coberturasSelecionadas.includes(id)) {
        setCoberturasSelecionadas(
            coberturasSelecionadas.filter(coberturaId => coberturaId !== id)
        )
        return
    }

    if (tamanho && coberturasSelecionadas.length < tamanho.limites.coberturas) {
        setCoberturasSelecionadas([...coberturasSelecionadas, id])
    }
}

if (!produto || !tamanho || produto.unidadeId !== unidadeId){
    return <Navigate to="/" replace />
}

function adicionarAoCarrinho() {
    const novoItem ={
        idItem: gerarId(),
        produtoId: produto.id,
        tamanhoId: tamanho.id,
        escolhas: {
            cremes: cremesSelecionados,
            acompanhamentos: acompanhamentosSelecionados,
            frutas: frutasSelecionadas,
            coberturas: coberturasSelecionadas,
        },
        quantidade: 1,
        observacao: "",
    }
    salvarCarrinho([...getCarrinho(), novoItem])
    navigate("/carrinho")
}


  return (
        <main className={styles.container}>
           <h1>Personalizar Açaí</h1>
           <p>Produto: {produto?.nome}</p>
           <p>Tamanho: {tamanho?.nome}</p>
           <p>Preço: {formatarPreco(tamanho.preco)}</p>
          
          <h2>Personalização</h2>

          <ul>
              <li>Cremes: {tamanho?.limites.cremes}</li>
              <li>Acompanhamentos: {tamanho?.limites.acompanhamentos}</li>
              <li>Frutas: {tamanho?.limites.frutas}</li>
              <li>Coberturas: {tamanho?.limites.coberturas}</li>
          </ul>
          <h2>Escolha seus cremes</h2>

              <ul>
                  {cremes.map(opcao => (
                      <li key={opcao.id}>
                          <label>
                              <input
                                  type="checkbox"
                                  checked={cremesSelecionados.includes(opcao.id)}
                                  onChange={() => selecionarCreme(opcao.id)}
                              />
                              {opcao.nome}
                          </label>
                      </li>
                  ))}
              </ul>
           <h2>Escolha seus acompanhamentos</h2>

              <ul>
                  {acompanhamentos.map(opcao => (
                      <li key={opcao.id}>
                         <label>
                              <input
                                  type="checkbox"
                                  checked={acompanhamentosSelecionados.includes(opcao.id)}
                                  onChange={() => selecionarAcompanhamento(opcao.id)}
                              />
                          {opcao.nome}
                          </label>
                      </li>
                  ))}
              </ul>

              <h2>Escolha suas frutas</h2>

              <ul>
                  {frutas.map(opcao => (
                      <li key={opcao.id}>
                          <label>
                              <input
                                  type="checkbox"
                                  checked={frutasSelecionadas.includes(opcao.id)}
                                  onChange={() => selecionarFruta(opcao.id)}
                              />
                              {opcao.nome}
                          </label>
                      </li>
                  ))}
              </ul>

            <h2>Escolha suas coberturas</h2>

              <ul>
                  {coberturas.map(opcao => (
                      <li key={opcao.id}>
                          <label>
                              <input
                                  type="checkbox"
                                  checked={coberturasSelecionadas.includes(opcao.id)}
                                  onChange={() => selecionarCobertura(opcao.id)}
                              />
                              {opcao.nome}
                          </label>
                      </li>
                  ))}
              </ul>  
              <Button fullWidth onClick={adicionarAoCarrinho}>
                    Adicionar ao carrinho
              </Button> 

        </main>
    )
}

