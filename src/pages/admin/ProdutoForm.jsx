import { useState, useEffect } from 'react'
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

    // Load categorias for select
    useEffect(() => {
      const cats = listar(COLECOES.CATEGORIAS).filter(c => c.ativa !== false)
      setCategorias(cats)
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
            preco: String(t.preco)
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

          <label className={styles.label}>
            Imagem (URL ou base64)
            <input
              type="text"
              value={form.imagem}
              onChange={e => handleChange('imagem', e.target.value)}
              className={styles.input}
              placeholder="https://... ou data:image/..."
            />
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