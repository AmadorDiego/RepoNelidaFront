import { api } from './config/api'

export const getCategories = async (page = 0, size = 10, name = null) => {
    try {
        const params = new URLSearchParams({ page, size, sort: 'name,asc' })
        if (name) params.append('name', name)
        const response = await api.get(`/category/read?${params}`)
        return response.data
    } catch (error) {
        console.error('[getCategories] Error:', error.response?.data || error.message)
        throw error
    }
}

export const getActiveCategories = async (page = 0, size = 100, name = null) => {
    try {
        const params = new URLSearchParams({ page, size, sort: 'name,asc' })
        if (name) params.append('name', name)
        const response = await api.get(`/category/readActive?${params}`)
        return response.data
    } catch (error) {
        console.error('[getActiveCategories] Error:', error.response?.data || error.message)
        throw error
    }
}

export const getCategory = async (id) => {
    try {
        const response = await api.get(`/category/readOne/${id}`)
        return response.data
    } catch (error) {
        console.error('[getCategory] Error:', error.response?.data || error.message)
        throw error
    }
}

export const createCategory = async (data) => {
    try {
        const response = await api.post('/category/create', data)
        return response.data
    } catch (error) {
        console.error('[createCategory] Error:', error.response?.data || error.message)
        throw error
    }
}

export const updateCategory = async (id, data) => {
    try {
        const response = await api.put(`/category/update/${id}`, data)
        return response.data
    } catch (error) {
        console.error('[updateCategory] Error:', error.response?.data || error.message)
        throw error
    }
}

export const changeCategoryStatus = async (id) => {
    try {
        const response = await api.patch(`/category/changeStatus/${id}`)
        return response.data
    } catch (error) {
        console.error('[changeCategoryStatus] Error:', error.response?.data || error.message)
        throw error
    }
}

