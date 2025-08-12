
import React, { useEffect, useState } from 'react'
import { api } from '../../lib/auth'

export default function Favorites(){
  const [list, setList] = useState([])
  useEffect(()=>{ (async()=>{ const { data } = await api.get('/favorites'); setList(data) })() },[])
  return (
    <div className="space-y-3">
      <h2 className="h2">Favoritos</h2>
      {list.map(q=> <div key={q.id} className="card">{q.title}</div>)}
      {!list.length && <div className="card">Nenhum favorito.</div>}
    </div>
  )
}
