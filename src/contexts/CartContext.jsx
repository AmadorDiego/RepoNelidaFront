import { createContext, useContext } from 'react'
import useSWR from 'swr'
import { apiFetcher } from '../service/config/apiFetcher'
import { useAuth } from './AuthContext'

const CartContext = createContext()

export const useCart = () => {
    return useContext(CartContext)
}

export const CartProvider = ({ children }) => {
    const { userToken } = useAuth()
    
    // Solo hacer la petición si el usuario está autenticado
    const { data: cartData, mutate: mutateCart } = useSWR(
        userToken ? '/cart/read' : null,
        apiFetcher,
        {
            revalidateOnFocus: false,
            revalidateOnReconnect: true,
        }
    )

    const cartItems = cartData?.result?.items || []
    const cartItemCount = cartItems.reduce((total, item) => total + (item.quantity || 0), 0)
    const cartTotal = cartData?.result?.total || 0

    return (
        <CartContext.Provider
            value={{
                cartItems,
                cartItemCount,
                cartTotal,
                mutateCart,
            }}
        >
            {children}
        </CartContext.Provider>
    )
}

