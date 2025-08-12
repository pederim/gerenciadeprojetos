
import axios from 'axios'
export const API_URL = 'http://localhost:4000'
export const api = axios.create({ baseURL: API_URL + '/api' })
export function setToken(token){ api.defaults.headers.common['Authorization'] = token ? 'Bearer ' + token : '' }
