
import React, { useState } from 'react'
import { api } from '../../lib/auth'

export default function CreateQuiz(){
  const [title, setTitle] = useState('Novo Quiz')
  const [category, setCategory] = useState('Geral')
  const [status, setStatus] = useState('RASCUNHO')
  const [questions, setQuestions] = useState([])
  const [msg, setMsg] = useState('')

  function addQuestion(){
    setQuestions(qs => qs.concat({ prompt:'', type:'MULTIPLE', options:[{id:'A',text:''},{id:'B',text:''},{id:'C',text:''},{id:'D',text:''}], correct:'A' }))
  }
  function updateQuestion(idx, patch){
    setQuestions(qs => qs.map((q,i) => i===idx ? ({...q, ...patch}) : q))
  }
  async function save(){
    const payload = { title, category, status, questions }
    try {
      const { data } = await api.post('/quizzes', payload)
      setMsg('Quiz criado #' + data.id)
    } catch(e){ alert(e.response?.data?.error || e.message) }
  }

  return (
    <div className="space-y-3">
      <h2 className="h2">Criar Quiz</h2>
      <div className="card grid2">
        <div className="space-y-2">
          <input className="input" placeholder="Título" value={title} onChange={e=>setTitle(e.target.value)} />
          <input className="input" placeholder="Categoria" value={category} onChange={e=>setCategory(e.target.value)} />
          <select className="input" value={status} onChange={e=>setStatus(e.target.value)}>
            <option>RASCUNHO</option>
            <option>PUBLICADO</option>
          </select>
          <button className="btn" onClick={addQuestion}>+ Adicionar questão</button>
          <button className="btn" onClick={save}>Salvar</button>
          {msg && <div className="card">{msg}</div>}
        </div>
        <div className="space-y-3">
          {questions.map((q,idx)=> (
            <div key={idx} className="card">
              <input className="input mb-2" placeholder="Enunciado" value={q.prompt} onChange={e=>updateQuestion(idx,{prompt:e.target.value})} />
              <select className="input mb-2" value={q.type} onChange={e=>updateQuestion(idx,{type:e.target.value})}>
                <option>MULTIPLE</option>
                <option>TRUE_FALSE</option>
                <option>ESSAY</option>
              </select>
              {q.type==='MULTIPLE' && (
                <div className="space-y-1">
                  {q.options.map((opt,i)=> (
                    <div key={i} className="grid grid-cols-6 gap-2">
                      <select className="input col-span-1" value={opt.id} onChange={e=>{
                        const id = e.target.value; updateQuestion(idx, { options: q.options.map((o,j)=> j===i? {...o, id}: o) })
                      }}>
                        <option>A</option><option>B</option><option>C</option><option>D</option>
                      </select>
                      <input className="input col-span-5" placeholder={`Texto opção ${opt.id}`} value={opt.text} onChange={e=>{
                        const text = e.target.value; updateQuestion(idx, { options: q.options.map((o,j)=> j===i? {...o, text}: o) })
                      }}/>
                    </div>
                  ))}
                  <div className="space-x-2">
                    <span>Correta:</span>
                    <select className="input inline-block w-auto" value={q.correct} onChange={e=>updateQuestion(idx,{correct:e.target.value})}>
                      <option>A</option><option>B</option><option>C</option><option>D</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
