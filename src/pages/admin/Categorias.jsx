// Tela de Categorias do admin.
// Junta categorias e grupos (cremes, frutas...) numa lista só, como no briefing.
// Todo acesso a dados passa pelo storage.js (nunca localStorage direto).
// Escrito com createElement (sem tags) para não quebrar ao copiar e colar.
import { createElement as h, useState } from 'react'
import { listar, salvarItem, removerItem, gerarId, COLECOES } from '../../services/storage'
import styles from './Categorias.module.css'

// Lê as duas coleções e devolve uma lista só, ordenada.
// "tipo" diz de qual coleção o item veio (para saber onde salvar depois).
function carregar() {
  const cats = listar(COLECOES.CATEGORIAS).map((c) => ({ ...c, tipo: 'categoria' }))
  const grps = listar(COLECOES.GRUPOS).map((g) => ({ ...g, tipo: 'grupo' }))
  return [...cats, ...grps].sort((a, b) => a.ordem - b.ordem)
}

// Devolve o nome da coleção certa para cada tipo
function colecaoDe(tipo) {
  return tipo === 'categoria' ? COLECOES.CATEGORIAS : COLECOES.GRUPOS
}

// Salva um item tirando o campo "tipo", que é só nosso (não vai pro storage)
function gravar(item) {
  const { tipo, ...dados } = item
  salvarItem(colecaoDe(tipo), dados)
}

export default function Categorias() {
  const [lista, setLista] = useState(carregar)
  const [novoNome, setNovoNome] = useState('')
  const [mensagem, setMensagem] = useState('')

  // Recarrega a lista depois de qualquer mudança
  function atualizar(texto) {
    setLista(carregar())
    setMensagem(texto || '')
  }

  // ADICIONAR: cria uma nova seção no fim da lista (como grupo)
  function adicionar(evento) {
    evento.preventDefault()
    const nome = novoNome.trim()
    if (!nome) {
      setMensagem('Digite um nome para a seção.')
      return
    }
    const ultimaOrdem = lista.reduce((maior, i) => Math.max(maior, i.ordem), 0)
    gravar({ tipo: 'grupo', id: gerarId(), nome, ordem: ultimaOrdem + 1, ativa: true })
    setNovoNome('')
    atualizar('Seção adicionada.')
  }

  // RENOMEAR: abre uma caixinha pedindo o novo nome
  function renomear(item) {
    const nome = window.prompt('Novo nome da seção:', item.nome)
    if (nome === null) return
    if (!nome.trim()) {
      setMensagem('O nome não pode ficar vazio.')
      return
    }
    gravar({ ...item, nome: nome.trim() })
    atualizar('Nome atualizado.')
  }

  // LIGAR/DESLIGAR: troca o campo "ativa" (se não existir, conta como ligada)
  function alternar(item) {
    const ligada = item.ativa !== false
    gravar({ ...item, ativa: !ligada })
    atualizar(ligada ? 'Seção ocultada no cardápio.' : 'Seção visível no cardápio.')
  }

  // SUBIR/DESCER: troca a ordem com o vizinho
  function mover(indice, direcao) {
    const outro = lista[indice + direcao]
    if (!outro) return
    const atual = lista[indice]
    gravar({ ...atual, ordem: outro.ordem })
    gravar({ ...outro, ordem: atual.ordem })
    atualizar('Ordem atualizada.')
  }

  // EXCLUIR: pede confirmação antes de apagar
  function excluir(item) {
    if (!window.confirm('Excluir a seção "' + item.nome + '"?')) return
    removerItem(colecaoDe(item.tipo), item.id)
    atualizar('Seção excluída.')
  }

  // Monta o cartão de uma seção, com os botões
  function cartao(item, indice) {
    const ligada = item.ativa !== false
    return h('li', { key: item.tipo + item.id, className: styles.item + (ligada ? '' : ' ' + styles.itemDesligado) },
      h('div', { className: styles.linhaTopo },
        h('span', { className: styles.ordem }, indice + 1),
        h('span', { className: styles.nome }, item.nome),
        h('span', { className: styles.tipo }, item.tipo === 'categoria' ? 'Categoria' : 'Grupo'),
      ),
      h('div', { className: styles.acoes },
        h('button', { type: 'button', className: styles.botaoSec, disabled: indice === 0, onClick: () => mover(indice, -1) }, 'Subir'),
        h('button', { type: 'button', className: styles.botaoSec, disabled: indice === lista.length - 1, onClick: () => mover(indice, 1) }, 'Descer'),
        h('button', { type: 'button', className: styles.botaoSec, onClick: () => renomear(item) }, 'Renomear'),
        h('button', { type: 'button', className: styles.botaoSec, onClick: () => alternar(item) }, ligada ? 'Ocultar' : 'Mostrar'),
        h('button', { type: 'button', className: styles.botaoPerigo, onClick: () => excluir(item) }, 'Excluir'),
      ),
    )
  }

  // Tela completa
  return h('section', null,
    h('h1', { className: styles.titulo }, 'Categorias'),
    h('p', { className: styles.sub }, 'Organize as seções do cardápio'),
    h('form', { className: styles.form, onSubmit: adicionar },
      h('input', {
        className: styles.campo,
        type: 'text',
        placeholder: 'Nome da nova seção',
        value: novoNome,
        onChange: (e) => setNovoNome(e.target.value),
      }),
      h('button', { type: 'submit', className: styles.botao }, 'Adicionar'),
    ),
    mensagem ? h('p', { className: styles.mensagem }, mensagem) : null,
    lista.length === 0
      ? h('p', { className: styles.vazio }, 'Nenhuma seção cadastrada.')
      : h('ul', { className: styles.lista }, lista.map(cartao)),
  )
}