
import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../../lib/auth'

export default function TakeQuiz(){
  const { id } = useParams()
  const quizId = Number(id)
  const [quiz, setQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const nav = useNavigate()

  useEffect(()=>{
    if (!Number.isFinite(quizId) || quizId <= 0) return
    ;(async()=>{
      const { data } = await api.get(`/quizzes/${quizId}`)
      setQuiz(data)
    })()
  },[quizId])

  if (!quiz) return <div className="card">Carregando...</div>

  function setAnswer(qid, value){ setAnswers(a => ({ ...a, [qid]: value })) }

  async function submit(){
    const payload = { answers: Object.entries(answers).map(([questionId, answerText]) => ({ questionId: Number(questionId), answerText })) }
    try {
      const { data } = await api.post(`/quizzes/${quiz.id}/submit`, payload)
      setResult(data)
    } catch (e) {
      alert(e.response?.data?.error || e.message)
      if ((e.response?.data?.error || '').includes('já respondeu')) nav('/aluno/quizzes')
    }
  }

  return (
    <div className="space-y-3">
      <div className="card">
        <h2 className="text-lg font-semibold">{quiz.title}</h2>
        <div className="text-sm text-slate-600">{quiz.category}</div>
      </div>

      {quiz.questions.map(q => (
        <div key={q.id} className="card">
          <div className="font-medium">{q.prompt}</div>
          {q.type === 'MULTIPLE' && (
            <div className="mt-2 space-x-2">
              {(q.options || []).map(opt => (
                <label key={opt.id} className="mr-2">
                  <input type="radio" name={`q${q.id}`} onChange={()=> setAnswer(q.id, opt.id)} /> {opt.id}) {opt.text}
                </label>
              ))}
            </div>
          )}
          {q.type === 'TRUE_FALSE' && (
            <div className="mt-2 space-x-2">
              <label><input type="radio" name={`q${q.id}`} onChange={()=> setAnswer(q.id, 'true')} /> Verdadeiro</label>
              <label className="ml-3"><input type="radio" name={`q${q.id}`} onChange={()=> setAnswer(q.id, 'false')} /> Falso</label>
            </div>
          )}
          {q.type === 'ESSAY' && (
            <textarea className="input mt-2" rows={3} onChange={e=> setAnswer(q.id, e.target.value)} placeholder="Resposta dissertativa..."/>
          )}
        </div>
      ))}

      <button className="btn" onClick={submit}>Enviar respostas</button>

      {result && (
        <div className="card">
          <div>Acertos: {result.correctCount}/{result.totalObjective}</div>
          <div>Nota: {result.score}</div>
        </div>
      )}
    </div>
  )
}
