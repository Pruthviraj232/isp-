import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Register(){
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [name,setName] = useState('')
  const [msg,setMsg] = useState(null)
  const nav = useNavigate()

  async function submit(e){
    e.preventDefault()
    try{
      const res = await api.register({ email, password, name })
      setMsg('Registration successful. Please login.')
      setTimeout(()=>nav('/login'), 1200)
    }catch(err){
      setMsg(err.response?.data?.error || 'Registration failed')
    }
  }

  return (
    <div className="col-md-6 offset-md-3">
      <h3>Register</h3>
      {msg && <div className="alert alert-info">{msg}</div>}
      <form onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label">Name</label>
          <input value={name} onChange={e=>setName(e.target.value)} className="form-control" />
        </div>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} className="form-control" />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="form-control" />
        </div>
        <button className="btn btn-primary">Register</button>
      </form>
    </div>
  )
}
