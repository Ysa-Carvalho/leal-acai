import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  listar,
  buscarPorId,
  salvarItem,
  removerItem,
  gerarId,
  COLECOES
} from '../../services/storage'
import styles from './ProdutoForm.module.css'

// Helper: tamanho vazio inicial
const tamanhoVazio = () => ({
  gramas: '',
  preco: '',
  limites: { cremes: 1, acompanhamentos: 3, frutas: 2, coberturas: 1 },
  opcoesBloqueadas: [],
  ativo: true
})

// Grupos de opções disponíveis
const GRUPOS_OPCOES = [
  { id: 'cremes', label: 'Cremes' },
  { id: 'acompanhamentos', label: 'Acompanhamentos' },
  { id: 'frutas', label: 'Frutas' },
  { id: 'coberturas', label: 'Coberturas' }
]

export default function ProdutoForm() {
  const { id } = useParams()           // undefined = novo, string = editar
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  // Form state
  const [form, setForm] = useState({
    unidadeId: 'beira-rio',
    categoriaId: 'acai',
    nome: '',
    descricao: '',
    imagem: '',
    ativo: true,
    tamanhos: [tamanhoVazio()]
  })
  const [categorias, setCategorias] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Opções disponíveis por unidade (para opcoesBloqueadas)
  const [opcoesPorUnidade, setOpcoesPorUnidade] = useState({})

  // Load categorias for select
  useEffect(() => {
    const cats = listar(COLECOES.CATEGORIAS).filter(c => c.ativa !== false)
    setCategorias(cats)
  }, [])

  // Load opções por unidade (para o select de opcoesBloqueadas)
  useEffect(() => {
    const opcoes = listar(COLECOES.OPCOES)
    const porUnidade = {}
    ;['beira-rio', 'siqueira'].forEach(unidadeId => {
      porUnidade[unidadeId] = GRUPOS_OPCOES.map(grupo => ({
        grupoId: grupo.id,
        grupoLabel: grupo.label,
        opcoes: opcoes
          .filter(o => o.unidadeId === unidadeId && o.grupoId === grupo.id && o.ativa)
          .map(o => ({ id: o.id, nome: o.nome }))
      }))
    })
    setOpcoesPorUnidade(porUnidade)
  }, [])

  // Load product if editing
  useEffect(() => {
    if (!isEditing) return
    const produto = buscarPorId(COLECOES.PRODUTOS, id)
    if (produto) {
      setForm({
        unidadeId: produto.unidadeId,
        categoriaId: produto.categoriaId,
        nome: produto.nome,
        descricao: produto.descricao,
        imagem: produto.imagem || '',
        ativo: produto.ativo,
        tamanhos: produto.tamanhos?.length ? produto.tamanhos.map(t => ({
          ...t,
          gramas: String(t.gramas),
          preco: String(t.preco),
          opcoesBloqueadas: t.opcoesBloqueadas || []
        })) : [tamanhoVazio()]
      })
    }
  }, [id])

  // Generic input handler
  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  // Tamanho handlers
  const updateTamanho = (index, field, value) => {
    setForm(prev => {
      const novosTamanhos = [...prev.tamanhos]
      novosTamanhos[index] = { ...novosTamanhos[index], [field]: value }
      return { ...prev, tamanhos: novosTamanhos }
    })
  }

  const updateLimite = (index, grupo, value) => {
    setForm(prev => {
      const novosTamanhos = [...prev.tamanhos]
      novosTamanhos[index] = {
        ...novosTamanhos[index],
        limites: { ...novosTamanhos[index].limites, [grupo]: value }
      }
      return { ...prev, tamanhos: novosTamanhos }
    })
  }

  const updateOpcoesBloqueadas = (index, opcaoId, checked) => {
    setForm(prev => {
      const novosTamanhos = [...prev.tamanhos]
      const atuais = novosTamanhos[index].opcoesBloqueadas || []
      novosTamanhos[index] = {
        ...novosTamanhos[index],
        opcoesBloqueadas: checked
          ? [...atuais, opcaoId]
          : atuais.filter(id => id !== opcaoId)
      }
      return { ...prev, tamanhos: novosTamanhos }
    })
  }

  const addTamanho = () => {
    setForm(prev => ({ ...prev, tamanhos: [...prev.tamanhos, tamanhoVazio()] }))
  }

  const removeTamanho = (index) => {
    if (form.tamanhos.length <= 1) return
    setForm(prev => ({
      ...prev,
      tamanhos: prev.tamanhos.filter((_, i) => i !== index)
    }))
  }

  // Validação: nome duplicado por unidade
  const validarNomeDuplicado = (nome, unidadeId, excluirId = null) => {
    const produtos = listar(COLECOES.PRODUTOS)
    return produtos.some(p =>
      p.unidadeId === unidadeId &&
      p.nome.toLowerCase().trim() === nome.toLowerCase().trim() &&
      p.id !== excluirId
    )
  }

  // Preview da imagem (memoized para não recriar a cada render)
  const imagemPreview = useMemo(() => {
    if (!form.imagem) return null
    // Se for base64, usa direto; se for URL, usa direto
    return form.imagem.startsWith('data:') || form.imagem.startsWith('http')
      ? form.imagem
      : null
  }, [form.imagem])

  // Submit
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    // Validation
    if (!form.nome.trim()) return setError('Nome é obrigatório'), setSaving(false)
    if (!form.tamanhos.some(t => t.gramas && t.preco)) {
      return setError('Pelo menos um tamanho com gramas e preço'), setSaving(false)
    }

    // Validação de nome duplicado por unidade
    if (validarNomeDuplicado(form.nome, form.unidadeId, isEditing ? id : null)) {
      return setError(`Já existe um produto "${form.nome}" nesta unidade`), setSaving(false)
    }

    // Prepare payload (convert strings to numbers)
    const payload = {
      ...form,
      tamanhos: form.tamanhos
        .filter(t => t.gramas && t.preco)
        .map(t => ({
          gramas: Number(t.gramas),
          preco: Number(t.preco),
          limites: t.limites,
          opcoesBloqueadas: t.opcoesBloqueadas || [],
          ativo: t.ativo
        }))
    }

    try {
      salvarItem(COLECOES.PRODUTOS, isEditing ? { ...payload, id } : payload)
      navigate('/admin/produtos')
    } catch (err) {
      console.error(err)
      setError('Erro ao salvar. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  // Delete (only when editing)
  const handleDelete = () => {
    if (!isEditing) return
    if (window.confirm('Excluir este produto permanentemente?')) {
      removerItem(COLECOES.PRODUTOS, id)
      navigate('/admin/produtos')
    }
  }

  // Handler para input de imagem (limpa erro ao digitar)
  const handleImagemChange = (e) => {
    handleChange('imagem', e.target.value)
    if (error) setError('')
  }

  // Render
  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <header className={styles.header}>
        <h1>{isEditing ? 'Editar Produto' : 'Novo Produto'}</h1>
      </header>

      {error && <div className={styles.error}>{error}</div>}

      {/* Basic fields */}
      <fieldset className={styles.fieldset}>
        <legend>Dados Básicos</legend>

        <div className={styles.row}>
          <label className={styles.label}>
            Unidade
            <select
              value={form.unidadeId}
              onChange={e => handleChange('unidadeId', e.target.value)}
              className={styles.select}
            >
              <option value="beira-rio">Beira Rio</option>
              <option value="siqueira">Siqueira</option>
            </select>
          </label>

          <label className={styles.label}>
            Categoria
            <select
              value={form.categoriaId}
              onChange={e => handleChange('categoriaId', e.target.value)}
              className={styles.select}
            >
              {categorias.map(c => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </label>
        </div>

        <label className={styles.label}>
          Nome do Produto
          <input
            type="text"
            value={form.nome}
            onChange={e => handleChange('nome', e.target.value)}
            className={styles.input}
            placeholder="Ex: Açaí na Tigela"
            required
          />
        </label>

        <label className={styles.label}>
          Descrição
          <textarea
            value={form.descricao}
            onChange={e => handleChange('descricao', e.target.value)}
            className={styles.textarea}
            placeholder="Descreva o produto..."
            rows={3}
          />
        </label>

        {/* Imagem com Preview */}
        <label className={styles.label}>
          <div className={styles.imagemWrapper}>
            Imagem (URL ou base64)
            <input
              type="text"
              value={form.imagem}
              onChange={handleImagemChange}
              className={styles.input}
              placeholder="https://... ou data:image/..."
            />
            {imagemPreview && (
              <div className={styles.imagemPreview}>
                <img src={imagemPreview} alt="Preview" />
                <span className={styles.previewLabel}>Preview</span>
              </div>
            )}
          </div>
        </label>

        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={form.ativo}
            onChange={e => handleChange('ativo', e.target.checked)}
          />
          <span>Produto ativo (visível no cardápio)</span>
        </label>
      </fieldset>

      {/* Tamanhos */}
      <fieldset className={styles.fieldset}>
        <div className={styles.fieldsetHeader}>
          <legend>Tamanhos e Limites</legend>
          <button type="button" className={styles.btnAddTamanho} onClick={addTamanho}>
            + Adicionar Tamanho
          </button>
        </div>

        {form.tamanhos.map((t, idx) => (
          <div key={idx} className={styles.tamanhoCard}>
            <div className={styles.tamanhoHeader}>
              <span className={styles.tamanhoTitle}>Tamanho {idx + 1}</span>
              {form.tamanhos.length > 1 && (
                <button
                  type="button"
                  className={styles.btnRemoveTamanho}
                  onClick={() => removeTamanho(idx)}
                  aria-label="Remover tamanho"
                >
                  ✕
                </button>
              )}
            </div>

            <div className={styles.row}>
              <label className={styles.label}>
                Gramas
                <input
                  type="number"
                  min="1"
                  value={t.gramas}
                  onChange={e => updateTamanho(idx, 'gramas', e.target.value)}
                  className={styles.input}
                  placeholder="300"
                />
              </label>

              <label className={styles.label}>
                Preço (R$)
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={t.preco}
                  onChange={e => updateTamanho(idx, 'preco', e.target.value)}
                  className={styles.input}
                  placeholder="12.90"
                />
              </label>
            </div>

            <div className={styles.limites}>
              <strong>Limites por grupo:</strong>
              <div className={styles.limitesGrid}>
                {['cremes', 'acompanhamentos', 'frutas', 'coberturas'].map(grupo => (
                  <label key={grupo} className={styles.limiteLabel}>
                    {grupo.charAt(0).toUpperCase() + grupo.slice(1)}
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={t.limites[grupo]}
                      onChange={e => updateLimite(idx, grupo, Number(e.target.value))}
                      className={styles.limiteInput}
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Opções Bloqueadas por Tamanho */}
            <div className={styles.opcoesBloqueadas}>
              <strong>Opções bloqueadas neste tamanho:</strong>
              {opcoesPorUnidade[form.unidadeId]?.map(({ grupoId, grupoLabel, opcoes }) => (
                opcoes.length > 0 && (
                  <div key={grupoId} className={styles.bloqueadasGrupo}>
                    <span className={styles.bloqueadasGrupoLabel}>{grupoLabel}</span>
                    <div className={styles.bloqueadasCheckboxes}>
                      {opcoes.map(opcao => (
                        <label key={opcao.id} className={styles.bloqueadaCheckbox}>
                          <input
                            type="checkbox"
                            checked={(t.opcoesBloqueadas || []).includes(opcao.id)}
                            onChange={e => updateOpcoesBloqueadas(idx, opcao.id, e.target.checked)}
                          />
                          {opcao.nome}
                        </label>
                      ))}
                    </div>
                  </div>
                )
              ))}
              {!opcoesPorUnidade[form.unidadeId]?.some(g => g.opcoes.length) && (
                <p className={styles.semOpcoes}>Nenhuma opção cadastrada para esta unidade</p>
              )}
            </div>

            <label className={styles.checkbox}>
              <input
                type="checkbox"
                checked={t.ativo}
                onChange={e => updateTamanho(idx, 'ativo', e.target.checked)}
              />
              <span>Tamanho ativo</span>
            </label>
          </div>
        ))}
      </fieldset>

      {/* Actions */}
      <div className={styles.actions}>
        <button type="button" className={styles.btnCancel} onClick={() => navigate('/admin/produtos')}>
          Cancelar
        </button>
        {isEditing && (
          <button type="button" className={styles.btnDelete} onClick={handleDelete}>
            Excluir Produto
          </button>
        )}
        <button type="submit" className={styles.btnSave} disabled={saving}>
          {saving ? 'Salvando...' : (isEditing ? 'Atualizar' : 'Criar')}
        </button>
      </div>
    </form>
  )
}