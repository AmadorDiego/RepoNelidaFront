import { useAuth } from '../contexts/AuthContext'
import { GlobalSearchProvider } from '../contexts/GlobalSearchContext'
import AdminLayout from './AdminLayout'
import UserLayout from './UserLayout'
import LogisticsLayout from './LogisticsLayout'

const AppLayout = () => {
    const { userRole } = useAuth()

    // El RootNavigator ya nos protege, así que aquí siempre habrá un rol
    switch (userRole) {
        case 'ADMIN':
            // AdminLayout renderizará la UI de admin (Layout con Outlet)
            return (
                <GlobalSearchProvider>
                    <AdminLayout />
                </GlobalSearchProvider>
            )

        case 'EMPLEADO':
            // LogisticsLayout renderizará la UI de empleado de logística
            return <LogisticsLayout />

        case 'CLIENTE':
            // UserLayout renderizará la UI de cliente (Layout con Outlet)
            return <UserLayout />
        default:
            // Fallback (ej. a la vista de cliente)
            return <UserLayout />
    }
}

export default AppLayout
