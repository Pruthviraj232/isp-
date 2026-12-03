import React, { useEffect, useState } from 'react'
import api from '../api'

export default function Dashboard(){
  const [recs,setRecs] = useState([])
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(()=>{
    if(user && user.id){
      api.getRecommendations(user.id).then(r=>{
        setRecs(r.data.recommendations || [])
      }).catch(()=>{})
    }
  },[])

  return (
    <div>
      <h2>Welcome to Retail Genie</h2>
      <p className="lead">AI-powered personalized recommendations for you.</p>
      <h4>Recommended for you</h4>
      <div className="row">
        {recs.length===0 && <div className="col-12">No recommendations yet</div>}
        {recs.map(r=> (
          <div key={r.id} className="col-md-3 mb-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">{r.name}</h5>
                <p className="card-text">{r.category} — ${r.price}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
