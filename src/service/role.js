import { api } from './config/api'

export const getRoles = async () => {
    try {
        const response = await api.get('/role/read')
        return response.data
    } catch (error) {
        console.error('[getRoles] Error:', error.response?.data || error.message)
        throw error
    }
}

