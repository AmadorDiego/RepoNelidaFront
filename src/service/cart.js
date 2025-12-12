import { api } from './config/api'

export const getCart = async () => {
    try {
        const response = await api.get('/cart/read')
        return response.data
    } catch (error) {
        console.error('[getCart] Error:', error.response?.data || error.message)
        throw error
    }
}

export const addToCart = async (data) => {
    try {
        const response = await api.post('/cart/add', data)
        return response.data
    } catch (error) {
        console.error('[addToCart] Error:', error.response?.data || error.message)
        throw error
    }
}

export const updateCart = async (data) => {
    try {
        const response = await api.put('/cart/update', data)
        return response.data
    } catch (error) {
        console.error('[updateCart] Error:', error.response?.data || error.message)
        throw error
    }
}

export const clearCart = async () => {
    try {
        const response = await api.delete('/cart/clear')
        return response.data
    } catch (error) {
        console.error('[clearCart] Error:', error.response?.data || error.message)
        throw error
    }
}

