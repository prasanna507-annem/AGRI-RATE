import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

// Don't redirect on 401 for auth check calls — only for protected page calls
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || ''
    const is401 = err.response?.status === 401
    const isAuthRoute = url.includes('/auth/')

    if (is401 && !isAuthRoute) {
      window.location.href = '/login'
    }

    return Promise.reject(err)
  }
)

export default api