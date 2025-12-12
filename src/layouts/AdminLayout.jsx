import React, { useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { addToast, Spinner } from '@heroui/react'
import { IoCloseCircle } from 'react-icons/io5'
import Header from '../components/Header'
import Footer from '../components/Footer'
import ProfileDrawer from '../components/ProfileDrawer'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { getProfile } from '../service/user'
import { getToastConfig } from '../utils/configs'
import { useDisclosure } from '@heroui/react'
import NotFoundPage from '../pages/shared/NotFoundPage'
import DashboardPage from '../pages/admin/DashboardPage'
import ProductsPage from '../pages/admin/ProductsPage'
import CategoriesPage from '../pages/admin/CategoriesPage'
import InventoryPage from '../pages/admin/InventoryPage'
import OrdersPage from '../pages/shared/OrdersPage'
import PaymentsPage from '../pages/shared/PaymentsPage'
import ShipmentsPage from '../pages/shared/ShipmentsPage'
import UsersPage from '../pages/admin/UsersPage'
import CustomersPage from '../pages/shared/CustomersPage'
import SalesPage from '../pages/shared/SalesPage'
import ProfilePage from '../pages/shared/ProfilePage'

const AdminLayout = () => {
    const { logout } = useAuth()
    const { cartItemCount } = useCart()
    const location = useLocation()
    const { isOpen: isProfileOpen, onOpen: onProfileOpen, onClose: onProfileClose } = useDisclosure()
    const [isLoading, setIsLoading] = useState(true)
    const [user, setUser] = useState({
        id: '',
        name: '',
        email: '',
        phoneNumber: '',
        roleName: '',
        status: undefined,
    })
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    useEffect(() => {
        const fetch = async () => {
            try {
                setIsLoading(true)
                const response = await getProfile()

                setUser({
                    id: response.result.id,
                    name: response.result.name,
                    email: response.result.email,
                    phoneNumber: response.result.phoneNumber,
                    roleName: response.result.roleName,
                    status: response.result.status,
                })
            } catch (e) {
                console.error(e)

                if (e.response && e.response.data) {
                    const { title, description, type } = e.response.data
                    const toastConfig = getToastConfig(type)

                    addToast({
                        title: title,
                        description: description,
                        color: toastConfig.color,
                        icon: toastConfig.icon,
                    })
                } else if (e.message) {
                    addToast({
                        title: 'Error de conexión',
                        description: e.message || 'No se pudo conectar con el servidor.',
                        color: 'danger',
                        icon: <IoCloseCircle className="size-6" />,
                    })
                } else {
                    addToast({
                        title: 'Error al iniciar sesión',
                        description: 'Ocurrió un error al procesar la solicitud. Por favor, inténtelo de nuevo más tarde.',
                        color: 'danger',
                        icon: <IoCloseCircle className="size-6" />,
                    })
                }
            } finally {
                setIsLoading(false)
            }
        }

        fetch()
    }, [])

    if (isLoading) {
        return (
            <div className="w-screen h-dvh bg-background flex items-center justify-center">
                <Spinner size="sm" color="current" variant="simple" />
            </div>
        )
    }

    return (
        <div className="flex flex-col min-h-screen bg-primary-50">
            <Header onMenuClick={() => setIsMenuOpen(!isMenuOpen)} cartItemCount={0} />

            <main className="flex-1">
                <Routes>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/Products" element={<ProductsPage />} />
                    <Route path="/Categories" element={<CategoriesPage />} />
                    <Route path="/Inventory" element={<InventoryPage />} />
                    <Route path="/Orders" element={<OrdersPage />} />
                    <Route path="/Payments" element={<PaymentsPage />} />
                    <Route path="/Shipments" element={<ShipmentsPage />} />
                    <Route path="/Customers" element={<CustomersPage />} />
                    <Route path="/Sales" element={<SalesPage />} />
                    <Route path="/Users" element={<UsersPage />} />
                    <Route path="/Profile" element={<ProfilePage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </main>

            <Footer />
            <ProfileDrawer isOpen={isProfileOpen} onClose={onProfileClose} />
        </div>
    )
}

export default AdminLayout
