
import React from 'react'
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/auth'
import Login from './pages/Login.jsx'
import StudentHome from './pages/student/StudentHome.jsx'
import MyQuizzes from './pages/student/MyQuizzes.jsx'
import Favorites from './pages/student/Favorites.jsx'
import History from './pages/student/History.jsx'
import TakeQuiz from './pages/student/TakeQuiz.jsx'
import ProfessorHome from './pages/professor/ProfessorHome.jsx'
import CreateQuiz from './pages/professor/CreateQuiz.jsx'
import AssignQuiz from './pages/professor/AssignQuiz.jsx'
import Reports from './pages/professor/Reports.jsx'

function NavBar(){
  const { user, logout } = useAuth()
  const nav = useNavigate()
  if(!user) return null
  return (
    <div className="nav">
      <div className="font-semibold">Quiz Admin</div>
      <NavLink to="/" className="link">Home</NavLink>
      {user.role === 'STUDENT' ? (
        <>
          <NavLink to="/aluno/quizzes" className="link">Quizzes</NavLink>
          <NavLink to="/aluno/favoritos" className="link">Favoritos</NavLink>
          <NavLink to="/aluno/historico" className="link">Histórico</NavLink>
        </>
      ) : (
        <>
          <NavLink to="/prof" className="link">Prof</NavLink>
          <NavLink to="/prof/criar-quiz" className="link">Criar Quiz</NavLink>
          <NavLink to="/prof/atribuir" className="link">Atribuir</NavLink>
          <NavLink to="/prof/relatorios" className="link">Relatórios</NavLink>
        </>
      )}
      <div className="ml-auto flex items-center gap-2">
        <span className="badge">{user.role}</span>
        <button className="btn" onClick={()=>{ logout(); nav('/login') }}>Sair</button>
      </div>
    </div>
  )
}

export function App(){
  return (
    <AuthProvider>
      <NavBar/>
      <div className="container">
        <Routes>
          <Route path="/login" element={<Login/>}/>
          <Route path="/" element={<Home/>}/>

          {/* Student */}
          <Route path="/aluno" element={<StudentHome/>}/>
          <Route path="/aluno/quizzes" element={<MyQuizzes/>}/>
          <Route path="/aluno/favoritos" element={<Favorites/>}/>
          <Route path="/aluno/historico" element={<History/>}/>
          <Route path="/aluno/quiz/:id" element={<TakeQuiz/>}/>

          {/* Professor/Admin */}
          <Route path="/prof" element={<ProfessorHome/>}/>
          <Route path="/prof/criar-quiz" element={<CreateQuiz/>}/>
          <Route path="/prof/atribuir" element={<AssignQuiz/>}/>
          <Route path="/prof/relatorios" element={<Reports/>}/>
        </Routes>
      </div>
    </AuthProvider>
  )
}

function Home(){
  const { user } = useAuth()
  if(!user) return <Login/>
  return user.role === 'STUDENT' ? <StudentHome/> : <ProfessorHome/>
}
