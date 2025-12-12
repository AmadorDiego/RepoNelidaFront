import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

// Callback para manejar la expiración de sesión (inyectado desde AuthContext)
let onSessionExpired = null

export const setSessionExpiredCallback = (callback) => {
    onSessionExpired = callback
}

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 60000,
    headers: {
        'Content-Type': 'application/json',
    },
})

// Interceptor de Solicitud (Request)
api.interceptors.request.use(
    async (config) => {
        // 2. Usamos localStorage en lugar de SecureStore
        const token = localStorage.getItem('userToken')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    },
)

// Interceptor de Respuesta (Response)
api.interceptors.response.use(
    (response) => response, // Si la respuesta es 2xx, simplemente la devuelve
    (error) => {
        const status = error.response?.status

        if (status === 401) {
            if (onSessionExpired) {
                onSessionExpired()
            }
        }
        return Promise.reject(error)
    },
)

export { api }
