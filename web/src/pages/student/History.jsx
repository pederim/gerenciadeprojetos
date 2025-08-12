
import React, { useEffect, useState } from 'react'
import { api } from '../../lib/auth'

export default function History(){
  const [list, setList] = useState([])
  useEffect(()=>{ (async()=>{ const { data } = await api.get('/history'); setList(data) })() },[])
  return (
    <div className="space-y-3">
      <h2 className="h2">Histórico</h2>
      {list.map(a=> <div key={a.id} className="card">#{a.id} · {a.quizTitle} · Nota: {a.score ?? '-'}</div>)}
      {!list.length && <div className="card">Nenhuma tentativa enviada.</div>}
    </div>
  )
}
