import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Badge, Avatar } from '@heroui/react'
import {
    IoSearch,
    IoCartOutline,
    IoPersonOutline,
    IoMenuOutline,
    IoLocationOutline,
    IoChevronDownOutline,
    IoHome,
    IoCart,
    IoPerson,
    IoLocation,
} from 'react-icons/io5'
import { useAuth } from '../contexts/AuthContext'
import { useBreakpoint } from '../hooks/useBreakpoint'
import Input from './Input'
import ThemeSwitcher from './ThemeSwitcher'

const Header = ({ onMenuClick, cartItemCount = 0 }) => {
    const navigate = useNavigate()
    const location = useLocation()
    const { userToken, logout, userRole } = useAuth()
    const breakpoint = useBreakpoint(768)
    const [searchValue, setSearchValue] = useState('')

    const handleSearch = (e) => {
        if (e.key === 'Enter' || e.type === 'click') {
            if (searchValue.trim()) {
                navigate(`/Products?search=${encodeURIComponent(searchValue.trim())}`)
            }
        }
    }

    return (
        <header className="sticky top-0 z-50 w-full bg-background/60 backdrop-blur-xl dark:shadow-large shadow-small">
            {/* Top Bar - Ofertas y ubicación */}
            <div className="hidden md:flex items-center justify-between px-[4%] sm:px-[8%] py-2 backdrop-blur-sm text-xs">
                <div className="flex items-center gap-4">
                    <span>🎉 Ofertas especiales todos los días</span>
                </div>
                <div className="flex items-center gap-2 cursor-pointer hover:text-primary-800">
                    <IoLocationOutline className="size-4" />
                    <span className="text-xs">Enviar a: Ciudad de México</span>
                    <IoChevronDownOutline className="size-3" />
                </div>
            </div>

            {/* Main Header */}
            <div className="px-[0%] sm:px-[8%] py-3">
                <div className="flex items-center gap-0 sm:gap-4">
                    {/* Logo */}
                    <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                            <Button isIconOnly variant="light" size="lg" radius="sm" className="bg-transparent" onPress={() => navigate('/')}>
                                <IoHome className="size-6 text-primary" />
                            </Button>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="flex-1 max-w-full">
                        <Input
                            placeholder="Buscar mangas, autores, editoriales..."
                            value={searchValue}
                            onValueChange={setSearchValue}
                            onKeyPress={handleSearch}
                            endContent={
                                <Button isIconOnly variant="light" size="lg" radius="sm" className="bg-transparent" onPress={handleSearch}>
                                    <IoSearch className="size-5 text-primary" />
                                </Button>
                            }
                        />
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-0 sm:gap-4 shrink-0">
                        {userToken && <ThemeSwitcher />}
                        {userToken ? (
                            <>
                                {/* Cart - Solo para CLIENTE */}
                                {userRole === 'CLIENTE' && (
                                    <Button isIconOnly variant="light" size="lg" radius="sm" className="bg-transparent" onPress={() => navigate('/Cart')}>
                                        <Badge content={cartItemCount > 0 ? cartItemCount : null} color="secondary" size="sm" isInvisible={cartItemCount === 0}>
                                            <IoCart className="size-6 text-primary" />
                                        </Badge>
                                    </Button>
                                )}

                                {/* User Menu */}
                                <Dropdown placement="bottom-end">
                                    <DropdownTrigger>
                                        <Button
                                            isIconOnly
                                            variant="light"
                                            className="gap-2"
                                            startContent={<Avatar size="sm" name={userToken ? 'U' : 'G'} className="bg-primary-100 text-primary-700" />}
                                        ></Button>
                                    </DropdownTrigger>
                                    <DropdownMenu aria-label="User menu">
                                        <DropdownItem key="profile" startContent={<IoPerson className="size-5" />} onPress={() => navigate('/Profile')}>
                                            Mi perfil
                                        </DropdownItem>
                                        {userRole === 'CLIENTE' && (
                                            <>
                                                <DropdownItem key="orders" startContent={<IoCart className="size-5" />} onPress={() => navigate('/Orders')}>
                                                    Mis pedidos
                                                </DropdownItem>
                                                <DropdownItem
                                                    key="tracking"
                                                    startContent={<IoLocation className="size-5" />}
                                                    onPress={() => navigate('/Tracking')}
                                                >
                                                    Seguimiento
                                                </DropdownItem>
                                            </>
                                        )}
                                        {(userRole === 'ADMIN' || userRole === 'EMPLEADO') && (
                                            <DropdownItem key="orders" startContent={<IoCart className="size-5" />} onPress={() => navigate('/Orders')}>
                                                Pedidos
                                            </DropdownItem>
                                        )}
                                        {userRole === 'ADMIN' && (
                                            <>
                                                <DropdownItem key="Categories" onPress={() => navigate('/Categories')}>
                                                    Categorias
                                                </DropdownItem>
                                                <DropdownItem key="Payments" onPress={() => navigate('/Payments')}>
                                                    Pagos
                                                </DropdownItem>
                                                <DropdownItem key="Shipments" onPress={() => navigate('/Shipments')}>
                                                    Envíos
                                                </DropdownItem>
                                            </>
                                        )}
                                        <DropdownItem key="logout" color="danger" className="text-danger" onPress={logout}>
                                            Cerrar sesión
                                        </DropdownItem>
                                    </DropdownMenu>
                                </Dropdown>
                            </>
                        ) : (
                            <Button color="primary" variant="flat" onPress={() => navigate('/Login')}>
                                Iniciar sesión
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </header>
    )
}

export default Header
