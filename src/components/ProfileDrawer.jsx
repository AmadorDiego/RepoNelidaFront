import React, { useState, useEffect } from 'react'
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerBody,
    DrawerFooter,
    Button,
    Avatar,
    Divider,
    Spinner,
    useDisclosure,
} from '@heroui/react'
import {
    IoPersonOutline,
    IoKeyOutline,
    IoNotificationsOutline,
    IoLogOutOutline,
    IoCreateOutline,
    IoCloseOutline,
    IoCheckmarkCircleOutline,
} from 'react-icons/io5'
import { getProfile, updateUser } from '../service/user'
import { useAuth } from '../contexts/AuthContext'
import { getToastConfig } from '../utils/configs'
import { addToast } from '@heroui/react'
import ThemeSwitcher from './ThemeSwitcher'
import EditProfileDrawer from './EditProfileDrawer'
import ChangePasswordDrawer from './ChangePasswordDrawer'

const ProfileDrawer = ({ isOpen, onClose }) => {
    const { logout, user: authUser } = useAuth()
    const [profile, setProfile] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const { isOpen: isEditOpen, onOpen: onEditOpen, onClose: onEditClose } = useDisclosure()
    const { isOpen: isPasswordOpen, onOpen: onPasswordOpen, onClose: onPasswordClose } = useDisclosure()

    useEffect(() => {
        if (isOpen) {
            fetchProfile()
        }
    }, [isOpen])

    const fetchProfile = async () => {
        try {
            setIsLoading(true)
            const response = await getProfile()
            if (response?.result) {
                setProfile(response.result)
            }
        } catch (error) {
            console.error('Error fetching profile:', error)
            const toastConfig = getToastConfig('ERROR')
            addToast({
                title: 'Error',
                description: 'No se pudo cargar el perfil',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
        } finally {
            setIsLoading(false)
        }
    }

    const handleProfileUpdated = () => {
        fetchProfile()
        onEditClose()
    }

    const handlePasswordChanged = () => {
        onPasswordClose()
        const toastConfig = getToastConfig('SUCCESS')
        addToast({
            title: 'Éxito',
            description: 'Contraseña actualizada correctamente',
            color: toastConfig.color,
            icon: toastConfig.icon,
        })
    }

    const getInitials = (name) => {
        if (!name) return 'U'
        const parts = name.trim().split(' ')
        if (parts.length >= 2) {
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        }
        return name.substring(0, 2).toUpperCase()
    }

    const getStatusColor = (status) => {
        return status ? 'success' : 'danger'
    }

    return (
        <>
            <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="md">
                <DrawerContent>
                    <DrawerHeader className="flex flex-col gap-1 pb-6">
                        <div className="flex justify-between items-center w-full">
                            <h2 className="text-2xl font-medium">Perfil</h2>
                            <Button isIconOnly variant="light" onPress={onClose} className="bg-transparent">
                                <IoCloseOutline className="size-6" />
                            </Button>
                        </div>
                    </DrawerHeader>
                    <DrawerBody className="px-6 py-6">
                        {isLoading ? (
                            <div className="flex justify-center items-center py-12">
                                <Spinner size="lg" />
                            </div>
                        ) : profile ? (
                            <div className="flex flex-col gap-6">
                                {/* Avatar y información básica */}
                                <div className="flex flex-col items-center gap-4 pb-6">
                                    <Avatar
                                        name={profile.name}
                                        size="lg"
                                        className="w-24 h-24 text-2xl font-bold"
                                        classNames={{
                                            base: 'bg-primary',
                                            name: 'text-primary-foreground',
                                        }}
                                    />
                                    <div className="flex flex-col items-center gap-1">
                                        <h3 className="text-xl font-medium text-foreground">{profile.name}</h3>
                                        <p className="text-sm text-default-500">{profile.email}</p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <div className={`h-2 w-2 rounded-full bg-${getStatusColor(profile.status)}`} />
                                            <span className="text-xs font-semibold text-default-500 uppercase tracking-wider">
                                                {profile.roleName || 'Usuario'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <Divider />

                                {/* Información personal */}
                                <div className="flex flex-col gap-4">
                                    <p className="text-xs font-semibold text-default-500 uppercase tracking-wider">Información personal</p>
                                    <div className="flex flex-col gap-3">
                                        <div className="flex items-start justify-between py-2">
                                            <span className="text-sm text-default-500 w-24">Teléfono</span>
                                            <span className="text-sm text-foreground text-right flex-1 font-medium">
                                                {profile.phoneNumber || 'No especificado'}
                                            </span>
                                        </div>
                                        {profile.deliveryAddress && (
                                            <div className="flex items-start justify-between py-2">
                                                <span className="text-sm text-default-500 w-24">Dirección</span>
                                                <span className="text-sm text-foreground text-right flex-1 font-medium">
                                                    {profile.deliveryAddress}
                                                </span>
                                            </div>
                                        )}
                                        {profile.deliveryZone && (
                                            <div className="flex items-start justify-between py-2">
                                                <span className="text-sm text-default-500 w-24">Zona</span>
                                                <span className="text-sm text-foreground text-right flex-1 font-medium">
                                                    {profile.deliveryZone}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <Divider />

                                {/* Opciones */}
                                <div className="flex flex-col gap-2">
                                    <p className="text-xs font-semibold text-default-500 uppercase tracking-wider mb-2">Opciones</p>
                                    <Button
                                        variant="light"
                                        className="justify-start h-12 px-4 bg-default-100 hover:bg-default-200"
                                        startContent={<IoCreateOutline className="size-5" />}
                                        onPress={onEditOpen}
                                    >
                                        Editar perfil
                                    </Button>
                                    <Button
                                        variant="light"
                                        className="justify-start h-12 px-4 bg-default-100 hover:bg-default-200"
                                        startContent={<IoKeyOutline className="size-5" />}
                                        onPress={onPasswordOpen}
                                    >
                                        Cambiar contraseña
                                    </Button>
                                    <div className="py-2">
                                        <ThemeSwitcher />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12">
                                <p className="text-default-500">No se pudo cargar el perfil</p>
                            </div>
                        )}
                    </DrawerBody>
                    <DrawerFooter className="px-6 pb-6">
                        <Button
                            color="danger"
                            variant="light"
                            className="w-full h-12 bg-danger/10 hover:bg-danger/20"
                            startContent={<IoLogOutOutline className="size-5" />}
                            onPress={logout}
                        >
                            Cerrar sesión
                        </Button>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>

            <EditProfileDrawer isOpen={isEditOpen} onClose={onEditClose} profile={profile} onProfileUpdated={handleProfileUpdated} />
            <ChangePasswordDrawer isOpen={isPasswordOpen} onClose={onPasswordClose} onPasswordChanged={handlePasswordChanged} />
        </>
    )
}

export default ProfileDrawer

