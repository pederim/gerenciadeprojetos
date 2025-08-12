
import React from 'react'
import { Link } from 'react-router-dom'
export default function StudentHome(){
  return (
    <div className="space-y-3">
      <h1 className="h1">Área do Aluno</h1>
      <div className="card space-x-2">
        <Link to="/aluno/quizzes" className="btn">Quizzes atribuídos</Link>
        <Link to="/aluno/favoritos" className="btn">Favoritos</Link>
        <Link to="/aluno/historico" className="btn">Histórico</Link>
      </div>
    </div>
  )
}
