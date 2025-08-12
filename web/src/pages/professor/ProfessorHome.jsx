
import React from 'react'
import { Link } from 'react-router-dom'
export default function ProfessorHome(){
  return (
    <div className="space-y-3">
      <h1 className="h1">Área do Professor</h1>
      <div className="card space-x-2">
        <Link className="btn" to="/prof/criar-quiz">Criar Quiz</Link>
        <Link className="btn" to="/prof/atribuir">Atribuir Quiz</Link>
        <Link className="btn" to="/prof/relatorios">Relatórios</Link>
      </div>
    </div>
  )
}
