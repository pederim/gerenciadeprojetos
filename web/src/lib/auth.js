
import React, { createContext, useContext, useEffect, useState } from 'react'
import { api, setToken } from './api'

const Ctx = createContext(null)

export function AuthProvider({ children }){
  const [user, setUser] = useState(null)
  const [token, setTok] = useState(localStorage.getItem('token') || '')

  useEffect(()=>{ if(token) setToken(token); else setToken('') }, [token])
  useEffect(()=>{
    const raw = localStorage.getItem('user')
    if (raw) { try { const u = JSON.parse(raw); setUser(u); setToken(localStorage.getItem('token') || '') } catch {} }
  }, [])

  function login(payload){
    setTok(payload.token)
    setUser(payload.user)
    localStorage.setItem('token', payload.token)
    localStorage.setItem('user', JSON.stringify(payload.user))
    setToken(payload.token)
  }
  function logout(){
    setTok('')
    setUser(null)
    localStorage.clear()
    setToken('')
  }

  return <Ctx.Provider value={{ user, token, login, logout }}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)
export { api }
