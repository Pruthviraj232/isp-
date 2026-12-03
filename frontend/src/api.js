import axios from 'axios'

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000'

export async function register(data) {
  return axios.post(`${API_BASE}/api/register`, data, { withCredentials: true })
}

export async function login(data) {
  return axios.post(`${API_BASE}/api/login`, data, { withCredentials: true })
}

export async function listProducts(queryParams) {
  return axios.get(`${API_BASE}/api/products`, { params: queryParams, withCredentials: true })
}

export async function getRecommendations(userId) {
  return axios.get(`${API_BASE}/api/recommendations/${userId}`, { withCredentials: true })
}

export async function recordInteraction(payload) {
  return axios.post(`${API_BASE}/api/interactions`, payload, { withCredentials: true })
}

export default { register, login, listProducts, getRecommendations, recordInteraction }
