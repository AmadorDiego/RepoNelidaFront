import { api } from './config/api'

export const createOrder = async (data = {}) => {
    try {
        const response = await api.post('/order/create', data)
        return response.data
    } catch (error) {
        console.error('[createOrder] Error:', error.response?.data || error.message)
        throw error
    }
}

export const getOrders = async (page = 0, size = 10, status = null) => {
    try {
        const params = new URLSearchParams({ page, size, sort: 'orderDate,desc' })
        if (status) params.append('status', status)
        const response = await api.get(`/order/read?${params}`)
        return response.data
    } catch (error) {
        console.error('[getOrders] Error:', error.response?.data || error.message)
        throw error
    }
}

export const getOrder = async (id) => {
    try {
        const response = await api.get(`/order/readOne/${id}`)
        return response.data
    } catch (error) {
        console.error('[getOrder] Error:', error.response?.data || error.message)
        throw error
    }
}

export const updateOrderStatus = async (id, status) => {
    try {
        const response = await api.put(`/order/updateStatus/${id}`, { status })
        return response.data
    } catch (error) {
        console.error('[updateOrderStatus] Error:', error.response?.data || error.message)
        throw error
    }
}

