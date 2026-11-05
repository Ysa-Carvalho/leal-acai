/**
 * Formulário de criar/editar produto (admin).
 * Visual alinhado ao cardápio: cards surface, inputs color-input, botões 44px+,
 * toggles animados, foco primary, container 720px centralizado.
 * Funcionalidades: preview imagem (URL/base64), tamanhos dinâmicos com
 * limites por grupo + opções bloqueadas (checkboxes por grupo),
 * validação nome duplicado por unidade.
 * A unidade vem do context do AdminTemplate (seletor do topo) — não há seletor no formulário.
 */
import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useParams, useOutletContext } from 'react-router-dom'
import {
  listar,
  buscarPorId,
  salvarItem,
  removerItem,
  COLECOES,
} from '../../services/storage'
import styles from './ProdutoForm.module.css'

// Tamanho vazio inicial com limites padrão
const tamanhoVazio = () => ({
  gramas: '',
  preco: '',
  limites: { cremes: 1, acompanhamentos: 3, frutas: 2, coberturas: 1 },
  opcoesBloqueadas: [],
  ativo: true,
})

// Grupos de opções (ordem fixa)
const GRUPOS_OPCOES = [
  { id: 'cremes', label: 'Cremes' },
  { id: 'acompanhamentos', label: 'Acompanhamentos' },
  { id: 'frutas', label: 'Frutas' },
  { id: 'coberturas', label: 'Coberturas' },
]

export default function ProdutoForm() {
  const { id } = useParams()           // undefined = novo, string = editar
  const navigate = useNavigate()
  const isEditing = Boolean(id)
  // Unidade vem do context do AdminTemplate (seletor do topo)
  const { unidadeId } = useOutletContext()

  // ---- Estado do formulário ----
  const [form, setForm] = useState({
    categoriaId: 'acai',
    nome: '',
    descricao: '',
    imagem: '',
    ativo: true,
    tamanhos: [tamanhoVazio()],
  })
  const [categorias, setCategorias] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  // Opções por unidade (para opcoesBloqueadas)
  const [opcoesPorUnidade, setOpcoesPorUnidade] = useState({})

  // ---- Carrega categorias ativas ----
  useEffect(() => {
    const cats = listar(COLECOES.CATEGORIAS).filter((c) => c.ativa !== false)
    setCategorias(cats)
  }, [])

  // ---- Carrega opções por unidade/grupo (ativas) ----
  useEffect(() => {
    const opcoes = listar(COLECOES.OPCOES)
    const porUnidade = {}
    ;['beira-rio', 'siqueira'].forEach((uid) => {
      porUnidade[uid] = GRUPOS_OPCOES.map((grupo) => ({
        grupoId: grupo.id,
        grupoLabel: grupo.label,
        opcoes: opcoes
          .filter((o) => o.unidadeId === uid && o.grupoId === grupo.id && o.ativa)
          .map((o) => ({ id: o.id, nome: o.nome })),
      }))
    })
    setOpcoesPorUnidade(porUnidade)
  }, [])

  // ---- Carrega produto se editando ----
  useEffect(() => {
    if (!isEditing) return
    const produto = buscarPorId(COLECOES.PRODUTOS, id)
    if (produto) {
      // Segurança: verifica se o produto pertence à unidade atual
      if (produto.unidadeId !== unidadeId) {
        setError('Produto não pertence à unidade selecionada.')
        setTimeout(() => navigate('/admin/produtos'), 1500)
        return
      }
      setForm({
        categoriaId: produto.categoriaId,
        nome: produto.nome,
        descricao: produto.descricao,
        imagem: produto.imagem || '',
        ativo: produto.ativo,
        tamanhos: produto.tamanhos?.length
          ? produto.tamanhos.map((t) => ({
              ...t,
              gramas: String(t.gramas),
              preco: String(t.preco),
              opcoesBloqueadas: t.opcoesBloqueadas || [],
            }))
          : [tamanhoVazio()],
      })
    }
  }, [id, unidadeId])

  // ---- Handlers genéricos ----
  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (error) setError('')
  }

  const updateTamanho = (index, field, value) => {
    setForm((prev) => {
      const novosTamanhos = [...prev.tamanhos]
      novosTamanhos[index] = { ...novosTamanhos[index], [field]: value }
      return { ...prev, tamanhos: novosTamanhos }
    })
  }

  const updateLimite = (index, grupo, value) => {
    setForm((prev) => {
      const novosTamanhos = [...prev.tamanhos]
      novosTamanhos[index] = {
        ...novosTamanhos[index],
        limites: { ...novosTamanhos[index].limites, [grupo]: value },
      }
      return { ...prev, tamanhos: novosTamanhos }
    })
  }

  const updateOpcoesBloqueadas = (index, opcaoId, checked) => {
    setForm((prev) => {
      const novosTamanhos = [...prev.tamanhos]
      const atuais = novosTamanhos[index].opcoesBloqueadas || []
      novosTamanhos[index] = {
        ...novosTamanhos[index],
        opcoesBloqueadas: checked
          ? [...atuais, opcaoId]
          : atuais.filter((id) => id !== opcaoId),
      }
      return { ...prev, tamanhos: novosTamanhos }
    })
  }

  const addTamanho = () => {
    setForm((prev) => ({ ...prev, tamanhos: [...prev.tamanhos, tamanhoVazio()] }))
  }

  const removeTamanho = (index) => {
    if (form.tamanhos.length <= 1) return
    setForm((prev) => ({
      ...prev,
      tamanhos: prev.tamanhos.filter((_, i) => i !== index),
    }))
  }

  // ---- Validação: nome duplicado por unidade ----
  const validarNomeDuplicado = (nome, uid, excluirId = null) => {
    const produtos = listar(COLECOES.PRODUTOS)
    return produtos.some(
      (p) =>
        p.unidadeId === uid &&
        p.nome.toLowerCase().trim() === nome.toLowerCase().trim() &&
        p.id !== excluirId
    )
  }

  // ---- Preview da imagem (memoized) ----
  const imagemPreview = useMemo(() => {
    if (!form.imagem) return null
    return form.imagem.startsWith('data:') || form.imagem.startsWith('http')
      ? form.imagem
      : null
  }, [form.imagem])

  // ---- Submit ----
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    if (!form.nome.trim()) return setError('Nome é obrigatório'), setSaving(false)
    if (!form.tamanhos.some((t) => t.gramas && t.preco)) {
      return setError('Pelo menos um tamanho com gramas e preço'), setSaving(false)
    }

    if (validarNomeDuplicado(form.nome, unidadeId, isEditing ? id : null)) {
      return setError(`Já existe um produto "${form.nome}" nesta unidade`), setSaving(false)
    }

    // Payload: converte strings para numbers
    const payload = {
      ...form,
      unidadeId,
      tamanhos: form.tamanhos
        .filter((t) => t.gramas && t.preco)
        .map((t) => ({
          gramas: Number(t.gramas),
          preco: Number(t.preco),
          limites: t.limites,
          opcoesBloqueadas: t.opcoesBloqueadas || [],
          ativo: t.ativo,
        })),
    }

    try {
      salvarItem(COLECOES.PRODUTOS, isEditing ? { ...payload, id } : payload)
      setToast(isEditing ? 'Produto atualizado!' : 'Produto criado!')
      setTimeout(() => navigate('/admin/produtos'), 800)
    } catch (err) {
      console.error(err)
      setError('Erro ao salvar. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  // ---- Excluir (só edição) ----
  const handleDelete = () => {
    if (!isEditing) return
    // Verifica se o produto pertence à unidade atual antes de excluir
    const produto = buscarPorId(COLECOES.PRODUTOS, id)
    if (produto && produto.unidadeId !== unidadeId) {
      setError('Não pode excluir produto de outra unidade.')
      setTimeout(() => navigate('/admin/produtos'), 1500)
      return
    }
    if (window.confirm('Excluir este produto permanentemente?')) {
      removerItem(COLECOES.PRODUTOS, id)
      navigate('/admin/produtos')
    }
  }

  // ---- Render helpers ----

  // Input com label + erro inline
  const Input = ({ label, type = 'text', value, onChange, placeholder, required, error: inputError, ...props }) => (
    <label className={styles.label}>
      {label}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`${styles.input} ${inputError ? styles.inputError : ''}`}
        {...props}
      />
      {inputError && <span className={styles.inputErrorText}>{inputError}</span>}
    </label>
  )

  // Select com label
  const Select = ({ label, value, onChange, options, required }) => (
    <label className={styles.label}>
      {label}
      <select value={value} onChange={onChange} className={styles.select} required={required}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  )

  // Checkbox toggle animado (para ativo/desativo)
  const Toggle = ({ checked, onChange, label, disabled }) => (
    <label className={`${styles.toggle} ${checked ? styles.toggleOn : ''}`} disabled={disabled}>
      <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} />
      <span className={styles.toggleThumb}></span>
      <span className={styles.toggleLabel}>{label}</span>
    </label>
  )

  // Botão base
  const Botao = ({ children, variant = 'primary', onClick, disabled, type = 'button', className = '' }) => {
    const base = `${styles.botao} ${styles[`botao${variant.charAt(0).toUpperCase() + variant.slice(1)}`]} ${className}`
    return (
      <button type={type} className={base} onClick={onClick} disabled={disabled}>
        {children}
      </button>
    )
  }

  // ---- Render principal ----
  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {/* Toast feedback */}
      {toast && <div className={styles.toast} role="status">{toast}</div>}

      {/* Cabeçalho */}
      <header className={styles.header}>
        <h1>{isEditing ? 'Editar Produto' : 'Novo Produto'}</h1>
      </header>

      {/* Erro global */}
      {error && <div className={styles.error}>{error}</div>}

      {/* ===== DADOS BÁSICOS ===== */}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Dados Básicos</legend>

        <Select
          label="Categoria"
          value={form.categoriaId}
          onChange={(e) => handleChange('categoriaId', e.target.value)}
          options={categorias.map((c) => ({ value: c.id, label: c.nome }))}
          required
        />

        <Input
          label="Nome do Produto"
          value={form.nome}
          onChange={(e) => handleChange('nome', e.target.value)}
          placeholder="Ex: Açaí na Tigela"
          required
          error={error.includes('Nome') || error.includes('duplicado')}
        />

        <label className={styles.label}>
          Descrição
          <textarea
            value={form.descricao}
            onChange={(e) => handleChange('descricao', e.target.value)}
            className={styles.textarea}
            placeholder="Descreva o produto..."
            rows={3}
          />
        </label>

        {/* Imagem com Preview */}
        <label className={styles.label}>
          Imagem (URL ou base64)
          <div className={styles.imagemWrapper}>
            <input
              type="text"
              value={form.imagem}
              onChange={(e) => handleChange('imagem', e.target.value)}
              className={styles.input}
              placeholder="https://... ou data:image/..."
            />
            {imagemPreview && (
              <div className={styles.imagemPreview}>
                <img src={imagemPreview} alt="Preview da imagem" />
                <span className={styles.previewLabel}>Preview</span>
              </div>
            )}
          </div>
        </label>

        <Toggle
          checked={form.ativo}
          onChange={(e) => handleChange('ativo', e.target.checked)}
          label="Produto ativo (visível no cardápio)"
        />
      </fieldset>

      {/* ===== TAMANHOS E LIMITES ===== */}
      <fieldset className={styles.fieldset}>
        <div className={styles.fieldsetHeader}>
          <legend className={styles.legend}>Tamanhos e Limites</legend>
          <Botao variant="secondary" onClick={addTamanho}>
            + Adicionar Tamanho
          </Botao>
        </div>

        {form.tamanhos.map((t, idx) => (
          <div key={idx} className={styles.tamanhoCard}>
            <div className={styles.tamanhoHeader}>
              <span className={styles.tamanhoTitle}>Tamanho {idx + 1}</span>
              {form.tamanhos.length > 1 && (
                <Botao variant="danger" size="sm" onClick={() => removeTamanho(idx)} aria-label="Remover tamanho">
                  ✕
                </Botao>
              )}
            </div>

            <div className={styles.row}>
              <Input
                label="Gramas"
                type="number"
                min="1"
                value={t.gramas}
                onChange={(e) => updateTamanho(idx, 'gramas', e.target.value)}
                placeholder="300"
              />
              <Input
                label="Preço (R$)"
                type="number"
                step="0.01"
                min="0"
                value={t.preco}
                onChange={(e) => updateTamanho(idx, 'preco', e.target.value)}
                placeholder="12.90"
              />
            </div>

            {/* Limites por grupo */}
            <div className={styles.limites}>
              <strong>Limites por grupo:</strong>
              <div className={styles.limitesGrid}>
                {['cremes', 'acompanhamentos', 'frutas', 'coberturas'].map((grupo) => (
                  <label key={grupo} className={styles.limiteLabel}>
                    {grupo.charAt(0).toUpperCase() + grupo.slice(1)}
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={t.limites[grupo]}
                      onChange={(e) => updateLimite(idx, grupo, Number(e.target.value))}
                      className={styles.limiteInput}
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Opções bloqueadas por tamanho */}
            <div className={styles.opcoesBloqueadas}>
              <strong>Opções bloqueadas neste tamanho:</strong>
              {opcoesPorUnidade[unidadeId]?.map(({ grupoId, grupoLabel, opcoes }) =>
                opcoes.length > 0 ? (
                  <div key={grupoId} className={styles.bloqueadasGrupo}>
                    <span className={styles.bloqueadasGrupoLabel}>{grupoLabel}</span>
                    <div className={styles.bloqueadasCheckboxes}>
                      {opcoes.map((opcao) => (
                        <label key={opcao.id} className={styles.bloqueadaCheckbox}>
                          <input
                            type="checkbox"
                            checked={(t.opcoesBloqueadas || []).includes(opcao.id)}
                            onChange={(e) => updateOpcoesBloqueadas(idx, opcao.id, e.target.checked)}
                          />
                          {opcao.nome}
                        </label>
                      ))}
                    </div>
                  </div>
                ) : null
              )}
              {!opcoesPorUnidade[unidadeId]?.some((g) => g.opcoes.length) && (
                <p className={styles.semOpcoes}>Nenhuma opção cadastrada para esta unidade</p>
              )}
            </div>

            <Toggle
              checked={t.ativo}
              onChange={(e) => updateTamanho(idx, 'ativo', e.target.checked)}
              label="Tamanho ativo"
            />
          </div>
        ))}
      </fieldset>

      {/* ===== AÇÕES ===== */}
      <div className={styles.actions}>
        <Botao variant="secondary" onClick={() => navigate('/admin/produtos')}>
          Cancelar
        </Botao>
        {isEditing && <Botao variant="danger" onClick={handleDelete}>Excluir Produto</Botao>}
        <Botao variant="primary" type="submit" disabled={saving}>
          {saving ? 'Salvando...' : isEditing ? 'Atualizar' : 'Criar'}
        </Botao>
      </div>
    </form>
  )
}