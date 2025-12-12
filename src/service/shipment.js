import { api } from './config/api'

export const createShipment = async (data) => {
    try {
        const response = await api.post('/shipment/create', data)
        return response.data
    } catch (error) {
        console.error('[createShipment] Error:', error.response?.data || error.message)
        throw error
    }
}

export const getShipments = async (page = 0, size = 10, trackingCode = null, status = null, zone = null) => {
    try {
        const params = new URLSearchParams({ page, size, sort: 'createdAt,desc' })
        if (trackingCode) params.append('trackingCode', trackingCode)
        if (status) params.append('status', status)
        if (zone) params.append('zone', zone)
        const response = await api.get(`/shipment/read?${params}`)
        return response.data
    } catch (error) {
        console.error('[getShipments] Error:', error.response?.data || error.message)
        throw error
    }
}

export const updateShipmentStatus = async (id, status) => {
    try {
        const response = await api.put(`/shipment/updateStatus/${id}`, { status })
        return response.data
    } catch (error) {
        console.error('[updateShipmentStatus] Error:', error.response?.data || error.message)
        throw error
    }
}

