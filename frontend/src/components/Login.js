import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function Login(){
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [err,setErr] = useState(null)
  const nav = useNavigate()

  async function submit(e){
    e.preventDefault()
    try{
      const res = await api.login({ email, password })
      if(res.data && res.data.user){
        // store minimal info locally
        localStorage.setItem('user', JSON.stringify(res.data.user))
        nav('/')
      }
    }catch(err){
      setErr(err.response?.data?.error || 'Login failed')
    }
  }

  return (
    <div className="col-md-6 offset-md-3">
      <h3>Login</h3>
      {err && <div className="alert alert-danger">{err}</div>}
      <form onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} className="form-control" />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="form-control" />
        </div>
        <button className="btn btn-primary">Login</button>
      </form>
    </div>
  )
}
