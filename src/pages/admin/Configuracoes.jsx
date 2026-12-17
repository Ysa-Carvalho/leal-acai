/**
 * Configurações das unidades (admin).
 * Visual cardápio: cards surface, inputs color-input, toggles animados,
 * botões 44px+, container 720px centralizado.
 * Dados: unidades (nome, WhatsApp, endereço, horário, ativa) + loja (nome, logo, info).
 * Persiste em storage.js (coleção UNIDADES + coleção 'configuracoes' para loja).
 * WhatsApp salvo só números (55DD...). Endereço/horário criados ao salvar (sem mexer no seed).
 * A unidade exibida vem do context do AdminTemplate (seletor do topo).
 * Mantém TODAS as unidades no state para persistir mudanças ao trocar de unidade.
 * Botão Salvar no final do formulário (não fixo).
 */
import { useState, useEffect } from 'react'
import { useOutletContext, useNavigate } from 'react-router-dom'
import { listar, buscarPorId, salvarItem, setLogadoAdmin, COLECOES } from '../../services/storage'
import styles from './Configuracoes.module.css'

// Coleção para dados da loja (não existe no storage.js, usamos string direta)
const COLECAO_LOJA = 'configuracoes'

// Helpers
const apenasNumeros = (v) => v.replace(/\D/g, '')

// Formata WhatsApp para exibição (55 11 99999-9999)
const formatarWhatsapp = (v) => {
  const n = apenasNumeros(v)
  if (n.length <= 2) return n
  if (n.length <= 4) return `${n.slice(0, 2)} ${n.slice(2)}`
  if (n.length <= 9) return `${n.slice(0, 2)} ${n.slice(2, 4)} ${n.slice(4)}`
  return `${n.slice(0, 2)} ${n.slice(2, 4)} ${n.slice(4, 9)}-${n.slice(9, 13)}`
}

// Máscara ao digitar (mantém só números no state, formata no input)
const mascararWhatsapp = (v) => {
  const n = apenasNumeros(v)
  return formatarWhatsapp(n)
}

// ---- Componentes de apoio ----
// Ficam FORA da função principal de propósito: se ficarem dentro, o React recria
// cada um a cada letra digitada e o campo perde o cursor.

// Input padrão
const Input = ({ label, type = 'text', value, onChange, placeholder, required, fullWidth, maxLength }) => (
  <label className={`${styles.label} ${fullWidth ? styles.labelFull : ''}`}>
    {label}
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      maxLength={maxLength}
      className={styles.input}
    />
  </label>
)

// Toggle animado
const Toggle = ({ checked, onChange, label, disabled }) => (
  <label className={`${styles.toggle} ${checked ? styles.toggleOn : ''}`} disabled={disabled}>
    <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} />
    <span className={styles.toggleThumb}></span>
    <span className={styles.toggleLabel}>{label}</span>
  </label>
)

// Botão base
const Botao = ({ children, variant = 'primary', onClick, type = 'button', fullWidth }) => (
  <button
    type={type}
    className={`${styles.botao} ${styles[`botao${variant.charAt(0).toUpperCase() + variant.slice(1)}`]} ${fullWidth ? styles.botaoFull : ''}`}
    onClick={onClick}
  >
    {children}
  </button>
)

// Card de loja (dados gerais, não muda ao trocar de unidade)
const LojaCard = ({ loja, updateLoja }) => (
  <div className={styles.fieldset}>
    <h3 className={styles.cardTitle}>
      <span className={styles.legendIcon}>🏪</span>
      Dados da Loja
    </h3>

    <Input
      label="Nome do estabelecimento *"
      value={loja.nome}
      onChange={(e) => updateLoja('nome', e.target.value)}
      placeholder="Ex: Leal Açaí"
      required
    />

    <label className={styles.label}>
      Logo (URL da imagem)
      <div className={styles.imagemWrapper}>
        <input
          type="text"
          value={loja.logo}
          onChange={(e) => updateLoja('logo', e.target.value)}
          className={styles.input}
          placeholder="https://exemplo.com/logo.png"
        />
        {loja.logo && (
          <div className={styles.imagemPreview}>
            <img src={loja.logo} alt="Preview do logo" onError={(e) => { e.target.style.display = 'none'; }} />
            <span className={styles.previewLabel}>Preview</span>
          </div>
        )}
      </div>
      <p className={styles.helpText}>Use uma URL de imagem (não base64). O LocalStorage tem limite ~5 MB.</p>
    </label>

    <label className={`${styles.label} ${styles.labelFull}`}>
      Informações básicas
      <textarea
        value={loja.info}
        onChange={(e) => updateLoja('info', e.target.value)}
        className={styles.textarea}
        placeholder="Descrição curta do estabelecimento..."
        rows={3}
      />
    </label>
  </div>
)

// Card de unidade (apenas a selecionada)
const UnidadeCard = ({ unidade, updateUnidade, toggleUnidadeAtiva }) => (
  <div className={styles.fieldset}>
    <h3 className={styles.cardTitle}>
      <span className={styles.legendIcon}>🏪</span>
      {unidade.nome}
    </h3>

    <div className={styles.unidadeHeader}>
      <Toggle
        checked={unidade.ativa !== false}
        onChange={() => toggleUnidadeAtiva(unidade.id)}
        label={unidade.ativa !== false ? 'Unidade ativa' : 'Unidade inativa'}
      />
    </div>

    <Input
      label="Nome da unidade"
      value={unidade.nome}
      onChange={(e) => updateUnidade(unidade.id, 'nome', e.target.value)}
      placeholder="Ex: Beira Rio"
      required
    />

    <Input
      label="WhatsApp para receber pedidos"
      type="tel"
      value={mascararWhatsapp(unidade.whatsapp || '')}
      onChange={(e) => updateUnidade(unidade.id, 'whatsapp', apenasNumeros(e.target.value))}
      placeholder="Ex: 55 11 99999-9999"
      maxLength={15}
    />

    <Input
      label="Endereço completo"
      value={unidade.endereco || ''}
      onChange={(e) => updateUnidade(unidade.id, 'endereco', e.target.value)}
      placeholder="Rua, número, bairro, cidade, CEP"
      fullWidth
    />

    <Input
      label="Horário de funcionamento"
      value={unidade.horario || ''}
      onChange={(e) => updateUnidade(unidade.id, 'horario', e.target.value)}
      placeholder="Ex: Seg-Sex 10h-22h | Sáb-Dom 11h-23h"
      fullWidth
    />
  </div>
)

export default function Configuracoes() {
  const navigate = useNavigate()
  // Unidade selecionada vem do AdminTemplate (seletor do topo)
  const { unidadeId } = useOutletContext()

  const [unidades, setUnidades] = useState(() => listar(COLECOES.UNIDADES))
  // ---- Estado: Dados da loja (comum a todas as unidades) ----
  const [loja, setLoja] = useState(() => {
    const dados = buscarPorId(COLECAO_LOJA, 'loja')
    return dados ? { nome: dados.nome || '', logo: dados.logo || '', info: dados.info || '' } : { nome: '', logo: '', info: '' }
  })
  const [msg, setMsg] = useState('')

  // ---- Salva TODAS as unidades + dados da loja ----
  const handleSave = () => {
    unidades.forEach((u) => salvarItem(COLECOES.UNIDADES, u))
    salvarItem(COLECAO_LOJA, { id: 'loja', ...loja })
    setMsg('Configurações salvas com sucesso!')
    setTimeout(() => setMsg(''), 3000)
  }

  // ---- Handlers unidade ----
  const updateUnidade = (id, field, value) => {
    setUnidades((prev) =>
      prev.map((u) => (u.id === id ? { ...u, [field]: value } : u))
    )
  }

  const toggleUnidadeAtiva = (id) => {
    setUnidades((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ativa: !u.ativa } : u))
    )
  }

  // ---- Handlers loja ----
  const updateLoja = (field, value) => {
    setLoja((prev) => ({ ...prev, [field]: value }))
  }

  // ---- Sair do admin ----
  const handleLogout = () => {
    setLogadoAdmin(false)
    navigate('/admin/login')
  }

  // Unidade atual (filtrada pelo context)
  const unidadeAtual = unidades.find((u) => u.id === unidadeId)

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Configurações</h1>
      </header>

      {/* Toast */}
      {msg && <div className={styles.toast} role="status">{msg}</div>}

      {/* ===== DADOS DA LOJA (comum a todas as unidades) ===== */}
      <div className={styles.secao}>
        <h2 className={styles.secaoTitulo}>Dados da Loja</h2>
        <LojaCard loja={loja} updateLoja={updateLoja} />
      </div>

      {/* ===== UNIDADE SELECIONADA ===== */}
      <div className={styles.secao}>
        <h2 className={styles.secaoTitulo}>Unidade</h2>
        {unidadeAtual ? (
          <UnidadeCard
            unidade={unidadeAtual}
            updateUnidade={updateUnidade}
            toggleUnidadeAtiva={toggleUnidadeAtiva}
          />
        ) : (
          <p className={styles.vazio}>Unidade não encontrada.</p>
        )}

        {/* Botão Salvar no fluxo do formulário (não fixo) */}
        <div className={styles.actions}>
          <Botao variant="primary" onClick={handleSave} fullWidth>
            Salvar configurações
          </Botao>
        </div>
      </div>

      {/* ===== SESSÃO ===== */}
      <div className={styles.secao}>
        <h2 className={styles.secaoTitulo}>Sessão</h2>
        <div className={styles.actions}>
          <Botao variant="secondary" onClick={handleLogout} fullWidth>
            Sair do admin
          </Botao>
        </div>
      </div>

      {/* Espaço para o menu inferior mobile */}
      <div className={styles.actionsSpacer} />
    </section>
  )
}