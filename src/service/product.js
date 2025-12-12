import { api } from './config/api'

export const getProducts = async (page = 0, size = 10, name = null) => {
    try {
        const params = new URLSearchParams({ page, size, sort: 'name,asc' })
        if (name) params.append('name', name)
        const response = await api.get(`/product/read?${params}`)
        return response.data
    } catch (error) {
        console.error('[getProducts] Error:', error.response?.data || error.message)
        throw error
    }
}

export const getProduct = async (id) => {
    try {
        const response = await api.get(`/product/readOne/${id}`)
        return response.data
    } catch (error) {
        console.error('[getProduct] Error:', error.response?.data || error.message)
        throw error
    }
}

export const createProduct = async (data) => {
    try {
        const response = await api.post('/product/create', data)
        return response.data
    } catch (error) {
        console.error('[createProduct] Error:', error.response?.data || error.message)
        throw error
    }
}

export const updateProduct = async (id, data) => {
    try {
        const response = await api.put(`/product/update/${id}`, data)
        return response.data
    } catch (error) {
        console.error('[updateProduct] Error:', error.response?.data || error.message)
        throw error
    }
}

export const changeProductStatus = async (id) => {
    try {
        const response = await api.patch(`/product/changeStatus/${id}`)
        return response.data
    } catch (error) {
        console.error('[changeProductStatus] Error:', error.response?.data || error.message)
        throw error
    }
}

export const uploadProductImage = async (id, imageFile) => {
    try {
        const formData = new FormData()
        formData.append('image', imageFile)
        const response = await api.post(`/product/uploadImage/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
        return response.data
    } catch (error) {
        console.error('[uploadProductImage] Error:', error.response?.data || error.message)
        throw error
    }
}

export const getProductImageUrl = (productId) => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
    return `${baseUrl}/product/image/${productId}`
}

