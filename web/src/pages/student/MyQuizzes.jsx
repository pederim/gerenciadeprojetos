
import React, { useEffect, useState } from 'react'
import { useAuth, api } from '../../lib/auth'
import { Link } from 'react-router-dom'

export default function MyQuizzes(){
  const { user } = useAuth()
  const [list, setList] = useState([])
  useEffect(()=>{ (async()=>{ const { data } = await api.get('/my/quizzes'); setList(data) })() },[])
  return (
    <div className="space-y-3">
      <h2 className="h2">Quizzes da sua turma</h2>
      {list.map(q=> (
        <div key={q.id} className="card">
          <div className="font-semibold">{q.title}</div>
          <div className="text-sm opacity-70">{q.category} · {q.status}</div>
          <div className="mt-2 flex gap-2">
            {!q.alreadyAttempted && <Link className="btn" to={`/aluno/quiz/${q.id}`}>Responder</Link>}
            <button className="btn" onClick={async()=>{
              try{ await api.post(`/quizzes/${q.id}/favorite`); alert('Adicionado aos favoritos') }
              catch(e){ alert(e.response?.data?.error || e.message) }
            }}>Favoritar</button>
          </div>
        </div>
      ))}
      {!list.length && <div className="card">Nenhum quiz atribuído.</div>}
    </div>
  )
}
