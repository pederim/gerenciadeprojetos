
import React, { useEffect, useState } from 'react'
import { api } from '../../lib/auth'

export default function Reports(){
  const [quizzes, setQuizzes] = useState([])
  const [selected, setSelected] = useState('')
  const [report, setReport] = useState(null)

  useEffect(()=>{ (async()=>{
    const { data } = await api.get('/quizzes'); setQuizzes(data)
  })() }, [])

  async function loadReport(id){
    const { data } = await api.get(`/reports/quiz/${id}`)
    setReport(data)
  }

  return (
    <div className="space-y-3">
      <h2 className="h2">Relatórios</h2>
      <select className="input" value={selected} onChange={e=>{ setSelected(e.target.value); if(e.target.value) loadReport(e.target.value) }}>
        <option value="">-- Selecione o quiz --</option>
        {quizzes.map(q=> <option key={q.id} value={q.id}>{q.title}</option>)}
      </select>
      {report && (
        <div className="card">
          <div>Média: {report.averageScore}</div>
          <div className="mt-2 space-y-2">
            {report.questions.map((q,i)=> (
              <div key={i} className="border p-2 rounded">
                <div className="font-medium">{q.prompt}</div>
                <div className="text-sm">Acertos: {q.correct} · Erros: {q.incorrect}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
