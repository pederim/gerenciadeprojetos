
import React, { useEffect, useState } from 'react'
import { api } from '../../lib/auth'

export default function AssignQuiz(){
  const [classes, setClasses] = useState([])
  const [quizzes, setQuizzes] = useState([])
  const [selected, setSelected] = useState({ quizId:'', classId:'' })
  const [msg, setMsg] = useState('')

  useEffect(()=>{ (async()=>{
    const { data: cls } = await api.get('/classes'); setClasses(cls)
    const { data: qz } = await api.get('/quizzes'); setQuizzes(qz)
  })() }, [])

  async function assign(){
    try {
      await api.post('/assignments', { quizId: Number(selected.quizId), classId: Number(selected.classId) })
      setMsg('Quiz atribuído!')
    } catch(e){ alert(e.response?.data?.error || e.message) }
  }

  return (
    <div className="space-y-3">
      <h2 className="h2">Atribuir Quiz a Turma</h2>
      <div className="card space-y-2">
        <select className="input" value={selected.quizId} onChange={e=>setSelected(s=>({...s, quizId:e.target.value}))}>
          <option value="">-- Selecione o quiz --</option>
          {quizzes.map(q=> <option key={q.id} value={q.id}>{q.title}</option>)}
        </select>
        <select className="input" value={selected.classId} onChange={e=>setSelected(s=>({...s, classId:e.target.value}))}>
          <option value="">-- Selecione a turma --</option>
          {classes.map(c=> <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
        </select>
        <button disabled={!selected.quizId || !selected.classId} className="btn" onClick={assign}>Atribuir</button>
        {msg && <div className="card">{msg}</div>}
      </div>
    </div>
  )
}
