import { useState, useEffect } from 'react'
import { listar, salvarItem, COLECOES } from '../../services/storage'
import styles from './Configuracoes.module.css'

export default function Configuracoes() {
  const [unidades, setUnidades] = useState([])
  const [unidadeSel, setUnidadeSel] = useState('beira-rio')
  const [whatsapp, setWhatsapp] = useState('')
  const [logo, setLogo] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const u = listar(COLECOES.UNIDADES).filter(u => u.ativa)
    setUnidades(u)
    if (u.length) setUnidadeSel(u[0].id)
  }, [])

  useEffect(() => {
    const u = unidades.find(x => x.id === unidadeSel)
    if (u) {
      setWhatsapp(u.whatsapp || '')
      setLogo(u.logo || '')
    }
  }, [unidadeSel, unidades])

  const handleSave = () => {
    const atualizadas = unidades.map(u =>
      u.id === unidadeSel ? { ...u, whatsapp, logo } : u
    )
    atualizadas.forEach(u => salvarItem(COLECOES.UNIDADES, u))
    setMsg('Salvo com sucesso!')
    setTimeout(() => setMsg(''), 3000)
  }

  const apenasNumeros = v => v.replace(/\D/g, '')

  return (
    <section className={styles.container}>
      <h1 className={styles.title}>Configurações</h1>

      <div className={styles.selectUnidade}>
        <label>
          Unidade
          <select value={unidadeSel} onChange={e => setUnidadeSel(e.target.value)}>
            {unidades.map(u => <option key={u.id} value={u.id}>{u.nome}</option>)}
          </select>
        </label>
      </div>

      <fieldset className={styles.fieldset}>
        <legend>WhatsApp da unidade (para receber pedidos)</legend>
        <div className={styles.inputWrapper}>
          <input
            type="tel"
            value={whatsapp}
            onChange={e => setWhatsapp(apenasNumeros(e.target.value))}
            placeholder="5511999999999"
            maxLength={13}
            className={styles.input}
          />
          <p className={styles.hint}>Apenas números: DDD + 9 dígitos (ex: 5511999999999)</p>
        </div>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend>Logo da loja (URL ou base64)</legend>
        <div className={styles.inputWrapper}>
          <input
            type="text"
            value={logo}
            onChange={e => setLogo(e.target.value)}
            placeholder="https://... ou data:image/png;base64,..."
            className={styles.input}
          />
        </div>
        <div className={styles.logoPreviewWrapper}>
          {logo ? (
            <img src={logo} alt="Logo da loja" className={styles.logoPreview} />
          ) : (
            <div className={styles.logoPlaceholder}>Sem logo</div>
          )}
        </div>
      </fieldset>

      {msg && <div className={styles.msg}>{msg}</div>}

      <div className={styles.actions}>
        <button className={styles.btnSave} onClick={handleSave}>Salvar</button>
      </div>
    </section>
  )
}