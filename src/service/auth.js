import { api } from './config/api'

export const loginRequest = async (credentials) => {
    const body = {
        email: credentials.email,
        password: credentials.password,
    }

    try {
        const response = await api.post('/auth/login', body)
        return response.data // Objeto "Message" de Spring Boot
    } catch (error) {
        console.error(
            '[loginRequest] Error en la solicitud de login:',
            error.response?.data || error.message,
        )
        throw error
    }
}

export const setPasswordRequest = async ({ token, password }) => {
    try {
        const response = await api.post('/auth/setPassword', { token, password })
        return response.data
    } catch (error) {
        console.error('[setPasswordRequest] Error en la solicitud de establecer contraseña:', error.response?.data || error.message)
        throw error
    }
}

export const registerRequest = async (data) => {
    try {
        const body = {
            name: data.name,
            email: data.email,
            phoneNumber: data.phoneNumber || null,
            password: data.password,
        }
        const response = await api.post('/auth/register', body)
        return response.data
    } catch (error) {
        console.error(
            '[registerRequest] Error en la solicitud de registro:',
            error.response?.data || error.message
        )
        throw error
    }
}

export const forgotPasswordRequest = async (email) => {
    try {
        const body = {
            email: email,
        }
        const response = await api.post('/auth/forgotPassword', body)
        return response.data
    } catch (error) {
        console.error(
            '[forgotPasswordRequest] Error en la solicitud de restablecimiento de contraseña:',
            error.response?.data || error.message
        )
        throw error
    }
}