import { createContext, useContext, useEffect, useState } from 'react'
import { jwtDecode } from 'jwt-decode'
import { setSessionExpiredCallback } from '../service/config/api'
import { loginRequest } from '../service/auth'

const AuthContext = createContext()

export const useAuth = () => {
    return useContext(AuthContext)
}

export const AuthProvider = ({ children }) => {
    const [userToken, setUserToken] = useState(null)
    const [userRole, setUserRole] = useState(null)
    const [isLoading, setIsLoading] = useState(true)

    const setSessionFromToken = (token) => {
        const decodedToken = jwtDecode(token)
        const roleFromToken = decodedToken.role

        if (!roleFromToken) {
            throw new Error('Token recibido no contiene un rol.')
        }

        localStorage.setItem('userToken', token)
        setUserToken(token)
        setUserRole(roleFromToken)
        return roleFromToken
    }

    const handleLogout = () => {
        // 1. Usamos localStorage (sincrónico, no necesita await)
        localStorage.removeItem('userToken')

        setUserToken(null)
        setUserRole(null)
    }

    // Conectamos el interceptor de 401
    useEffect(() => {
        setSessionExpiredCallback(handleLogout)
    }, [])

    useEffect(() => {
        const bootstrapAsync = () => {
            let token
            try {
                // 2. Usamos localStorage (sincrónico)
                token = localStorage.getItem('userToken')

                if (token) {
                    const decodedToken = jwtDecode(token)
                    const roleFromToken = decodedToken.role

                    if (roleFromToken) {
                        setUserToken(token)
                        setUserRole(roleFromToken)
                    } else {
                        throw new Error('Token inválido o malformado')
                    }
                }
            } catch (e) {
                console.error('Error al restaurar token', e)
                // 3. Usamos localStorage (sincrónico)
                localStorage.removeItem('userToken')
            }
            setIsLoading(false)
        }

        bootstrapAsync()
    }, [])

    const authContextValue = {
        login: async (email, password) => {
            try {
                const responseData = await loginRequest({ email, password })
                const token = responseData.result.jwt
                setSessionFromToken(token)
                return responseData
            } catch (error) {
                throw error
            }
        },
        logout: handleLogout,
        setSessionFromToken,
        userToken,
        userRole,
        isLoading,
    }

    return <AuthContext.Provider value={authContextValue}>{children}</AuthContext.Provider>
}
