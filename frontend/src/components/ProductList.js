import React, { useEffect, useState } from 'react'
import api from '../api'

export default function ProductList(){
  const [products,setProducts] = useState([])

  useEffect(()=>{
    api.listProducts().then(r=>{
      setProducts(r.data.products || [])
    }).catch(()=>{})
  },[])

  return (
    <div>
      <h3>Products</h3>
      <div className="row">
        {products.map(p=> (
          <div className="col-md-4" key={p.id}>
            <div className="card mb-3">
              <div className="card-body">
                <h5>{p.name}</h5>
                <p className="text-muted">{p.category}</p>
                <p>${p.price}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
