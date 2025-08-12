
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth, api } from '../lib/auth'

export default function Login(){
  const { login } = useAuth()
  const [email, setEmail] = useState('admin@quiz.com')
  const [password, setPassword] = useState('admin123')
  const [err, setErr] = useState('')
  const nav = useNavigate()

  async function onSubmit(e){
    e.preventDefault()
    setErr('')
    try{
      const { data } = await api.post('/auth/login', { email, password })
      login(data)
      if (['PROFESSOR','ADMIN'].includes(data.user.role)) nav('/prof')
      else nav('/aluno')
    }catch(e){
      setErr(e.response?.data?.error || e.message)
    }
  }

  return (
    <div className="grid2">
      <div className="card">
        <h1 className="h1 mb-2">Entrar</h1>
        <form className="space-y-3" onSubmit={onSubmit}>
          <input className="input" placeholder="E-mail" value={email} onChange={e=>setEmail(e.target.value)} />
          <input className="input" type="password" placeholder="Senha" value={password} onChange={e=>setPassword(e.target.value)} />
          {err && <div className="card" style={{background:'#fee2e2', border:'1px solid #fecaca'}}>{err}</div>}
          <button className="btn">Entrar</button>
        </form>
        <p className="text-sm mt-2 opacity-70">Testes: admin@quiz.com/admin123 · prof@quiz.com/prof123 · aluno@quiz.com/aluno123</p>
      </div>
      <div className="card">
        <h2 className="h2">Quiz Administration</h2>
        <p>Crie quizzes, atribua a turmas, responda e gere relatórios.</p>
      </div>
    </div>
  )
}
