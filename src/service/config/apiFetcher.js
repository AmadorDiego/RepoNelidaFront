import { api } from './api'

export const apiFetcher = async (url) => {
    try {
        const response = await api.get(url)
        return response.data
    } catch (error) {
        console.error(`[apiFetcher] Error en la solicitud a ${url}:`, error.response?.data || error.message)
        throw error
    }
}
