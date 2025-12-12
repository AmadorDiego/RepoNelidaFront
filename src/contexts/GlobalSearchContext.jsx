import React, { createContext, useContext, useState } from 'react'

// 1. Crear el Context
const GlobalSearchContext = createContext()

// 2. Crear el Proveedor (Provider) que manejará el estado
export const GlobalSearchProvider = ({ children }) => {
    const [globalSearch, setGlobalSearch] = useState('')

    return <GlobalSearchContext.Provider value={{ globalSearch, setGlobalSearch }}>{children}</GlobalSearchContext.Provider>
}

// 3. Crear un Hook personalizado para consumir fácilmente el context
export const useGlobalSearch = () => {
    const context = useContext(GlobalSearchContext)
    if (context === undefined) {
        throw new Error('useGlobalSearch debe ser usado dentro de un GlobalSearchProvider')
    }
    return context
}
