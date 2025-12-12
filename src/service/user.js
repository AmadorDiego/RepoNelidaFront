import { api } from './config/api'

export const getProfile = async () => {
    try {
        const response = await api.get('/user/profile')
        return response.data
    } catch (error) {
        console.error('[getProfile] Error en la solicitud:', error.response?.data || error.message)
        throw error
    }
}

export const getUsers = async (page = 0, size = 10) => {
    try {
        const response = await api.get(`/user/read?page=${page}&size=${size}&sort=name,asc`)
        return response.data
    } catch (error) {
        console.error('[getUsers] Error:', error.response?.data || error.message)
        throw error
    }
}

export const getUser = async (id) => {
    try {
        const response = await api.get(`/user/readOne/${id}`)
        return response.data
    } catch (error) {
        console.error('[getUser] Error:', error.response?.data || error.message)
        throw error
    }
}

export const createUser = async (data) => {
    try {
        const response = await api.post('/user/create', data)
        return response.data
    } catch (error) {
        console.error('[createUser] Error:', error.response?.data || error.message)
        throw error
    }
}

export const updateUser = async (id, data) => {
    try {
        const response = await api.put(`/user/update/${id}`, data)
        return response.data
    } catch (error) {
        console.error('[updateUser] Error:', error.response?.data || error.message)
        throw error
    }
}

export const changeUserStatus = async (id) => {
    try {
        const response = await api.patch(`/user/changeStatus/${id}`)
        return response.data
    } catch (error) {
        console.error('[changeUserStatus] Error:', error.response?.data || error.message)
        throw error
    }
}