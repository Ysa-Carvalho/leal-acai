/**
 * Login do admin: trava simples por senha única, sem backend.
 * Não é segurança de verdade (a senha fica visível no código-fonte) —
 * só evita que alguém caia direto no /admin pelo link do app.
 */
import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import Input from '../../components/atoms/Input/Input'
import Button from '../../components/atoms/Button/Button'
import { estaLogadoAdmin, setLogadoAdmin } from '../../services/storage'
import styles from './Login.module.css'

const SENHA_ADMIN = 'lealacai2026'

export default function Login() {
  const navigate = useNavigate()
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  if (estaLogadoAdmin()) {
    return <Navigate to="/admin" replace />
  }

  function entrar(evento) {
    evento.preventDefault()
    if (senha !== SENHA_ADMIN) {
      setErro('Senha incorreta')
      return
    }
    setLogadoAdmin(true)
    navigate('/admin')
  }

  return (
    <section className={styles.pagina}>
      <form className={styles.cartao} onSubmit={entrar}>
        <img src="/leal-acai-logo.svg" alt="Leal Açaí" className={styles.logo} />
        <h1 className={styles.titulo}>Painel administrativo</h1>
        <p className={styles.subtitulo}>Digite a senha para entrar</p>

        <Input
          id="senha"
          type="password"
          label="Senha"
          placeholder="••••••••"
          value={senha}
          onChange={(e) => {
            setSenha(e.target.value)
            setErro('')
          }}
          error={erro}
          autoFocus
        />

        <Button type="submit" fullWidth>
          Entrar
        </Button>
      </form>
    </section>
  )
}
