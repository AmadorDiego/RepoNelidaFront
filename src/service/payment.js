import { api } from './config/api'

export const createPayment = async (data) => {
    try {
        const response = await api.post('/payment/create', data)
        return response.data
    } catch (error) {
        console.error('[createPayment] Error:', error.response?.data || error.message)
        throw error
    }
}

export const getPayments = async (page = 0, size = 10, status = null) => {
    try {
        const params = new URLSearchParams({ page, size, sort: 'paymentDate,desc' })
        if (status) params.append('status', status)
        const response = await api.get(`/payment/read?${params}`)
        return response.data
    } catch (error) {
        console.error('[getPayments] Error:', error.response?.data || error.message)
        throw error
    }
}

export const updatePaymentStatus = async (id, data) => {
    try {
        const response = await api.patch(`/payment/updateStatus/${id}`, data)
        return response.data
    } catch (error) {
        console.error('[updatePaymentStatus] Error:', error.response?.data || error.message)
        throw error
    }
}

