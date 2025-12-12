import { api } from './config/api'

export const getInventory = async (page = 0, size = 10, productId = null, location = null) => {
    try {
        const params = new URLSearchParams({ page, size, sort: 'updatedAt,desc' })
        if (productId) params.append('productId', productId)
        if (location) params.append('location', location)
        const response = await api.get(`/inventory/read?${params}`)
        return response.data
    } catch (error) {
        console.error('[getInventory] Error:', error.response?.data || error.message)
        throw error
    }
}

export const createInventory = async (data) => {
    try {
        const response = await api.post('/inventory/create', data)
        return response.data
    } catch (error) {
        console.error('[createInventory] Error:', error.response?.data || error.message)
        throw error
    }
}

export const updateInventory = async (id, data) => {
    try {
        const response = await api.put(`/inventory/update/${id}`, data)
        return response.data
    } catch (error) {
        console.error('[updateInventory] Error:', error.response?.data || error.message)
        throw error
    }
}

