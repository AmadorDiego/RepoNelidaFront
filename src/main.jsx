import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useHref } from 'react-router-dom'
import { HeroUIProvider, Spinner, ToastProvider } from '@heroui/react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { CartProvider } from './contexts/CartContext'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import PasswordSetPage from './pages/PasswordSetPage'
import AppLayout from './layouts/AppLayout'
import './index.css'
import { IoClose } from 'react-icons/io5'

const ProtectedRoute = ({ children }) => {
    const { userToken } = useAuth()
    if (!userToken) {
        return <Navigate to="/Login" replace />
    }
    return children
}

const PublicRoute = ({ children }) => {
    const { userToken } = useAuth()
    if (userToken) {
        return <Navigate to="/" replace />
    }
    return children
}

const RootNavigator = () => {
    const navigate = useNavigate()
    const { isLoading } = useAuth()

    if (isLoading) {
        return (
            <div className="w-screen h-dvh bg-background flex items-center justify-center">
                <Spinner size="sm" color="current" variant="simple" />
            </div>
        )
    }

    return (
        <HeroUIProvider locale="es-MX" navigate={navigate} useHref={useHref}>
            <ToastProvider
                placement="bottom-left"
                toastOffset={60}
                maxVisibleToasts={4}
                toastProps={{
                    variant: 'flat',
                    radius: 'sm',
                    closeIcon: <IoClose className="size-6" />,
                    shouldShowTimeoutProgress: true,
                    classNames: {
                        title: 'pr-6',
                        description: 'pr-6',
                        closeButton: 'opacity-100 absolute right-4 top-1/2 -translate-y-1/2 ml-4',
                        progressIndicator: 'h-1 rounded-full opacity-100',
                        base: 'border-0',
                    },
                }}
            />
            <Routes>
                <Route
                    path="/Login"
                    element={
                        <PublicRoute>
                            <LoginPage />
                        </PublicRoute>
                    }
                />
                <Route
                    path="/Register"
                    element={
                        <PublicRoute>
                            <RegisterPage />
                        </PublicRoute>
                    }
                />
                <Route
                    path="/ForgotPassword"
                    element={
                        <PublicRoute>
                            <ForgotPasswordPage />
                        </PublicRoute>
                    }
                />
                <Route path="/SetPassword" element={<PasswordSetPage mode="setup" />} />
                <Route path="/ResetPassword" element={<PasswordSetPage mode="reset" />} />
                <Route
                    path="/*"
                    element={
                        <ProtectedRoute>
                            <AppLayout />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </HeroUIProvider>
    )
}

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <CartProvider>
                    <RootNavigator />
                </CartProvider>
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>,
)
