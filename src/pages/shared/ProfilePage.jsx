import React, { useState, useEffect } from 'react'
import { Card, CardBody, Button, Avatar, Spinner, Badge, addToast } from '@heroui/react'
import { IoPersonOutline, IoMailOutline, IoCallOutline, IoCheckmarkCircleOutline, IoCameraOutline, IoPencil } from 'react-icons/io5'
import { getProfile, updateUser } from '../../service/user'
import { getToastConfig } from '../../utils/configs'
import { useAuth } from '../../contexts/AuthContext'
import Input from '../../components/Input'

const ProfilePage = () => {
    const { setSessionFromToken, logout } = useAuth()
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [profile, setProfile] = useState(null)

    const [formData, setFormData] = useState({
        id: '',
        name: '',
        email: '',
        phoneNumber: '',
    })

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }))
    }

    const resetForm = (data) => {
        setFormData({
            id: data.id || '',
            name: data.name || '',
            email: data.email || '',
            phoneNumber: data.phoneNumber || '',
        })
    }

    useEffect(() => {
        fetchProfile()
    }, [])

    const fetchProfile = async () => {
        try {
            setIsLoading(true)
            const response = await getProfile()
            if (response?.result) {
                setProfile(response.result)
                resetForm(response.result)
            }
        } catch (error) {
            console.error(error)
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({
                title: error.response?.data?.title || 'Error',
                description: error.response?.data?.description || 'No se pudo cargar el perfil',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
        } finally {
            setIsLoading(false)
        }
    }

    const handleSave = async () => {
        try {
            setIsSaving(true)
            const response = await updateUser(formData.id, {
                name: formData.name,
                email: formData.email,
                phoneNumber: formData.phoneNumber,
            })

            if (response?.result?.jwt) {
                setSessionFromToken(response.result.jwt)
            } else if (response?.type === 'WARNING' && !response?.result) {
                logout()
            }
            addToast({
                title: 'Perfil actualizado',
                description: 'Tu perfil ha sido actualizado exitosamente',
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            await fetchProfile()
        } catch (error) {
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({
                title: error.response?.data?.title || 'Error',
                description: error.response?.data?.description || 'No se pudo actualizar el perfil',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full w-full">
                <Spinner size="lg" color="primary" label="Cargando perfil..." />
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center w-full h-full px-[4%] sm:px-[8%] py-12 overflow-y-auto">
            {/* Contenedor Principal Limitado */}
            <div className="w-full">
                {/* Cabecera de Página Simple */}
                <div className="mb-6 flex flex-col gap-1">
                    <h1 className="text-3xl font-bold tracking-tight">Configuración de Perfil</h1>
                </div>

                <Card className="w-full overflow-visible bg-background" shadow="sm" radius="lg">
                    {/* Banner Decorativo con Gradiente (Usa tus colores del tema) */}
                    <div className="h-40 w-full bg-linear-to-r from-secondary-500 to-primary-500 rounded-t-lg relative overflow-hidden">
                        {/* Elementos decorativos de fondo (opcionales) */}
                        <div className="absolute top-0 right-0 p-10 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2 blur-2xl"></div>
                        <div className="absolute bottom-0 left-0 p-16 bg-black/10 rounded-full -translate-x-1/2 translate-y-1/2 blur-2xl"></div>
                    </div>

                    <CardBody className="px-6 md:px-10 pb-10 overflow-visible">
                        {/* Sección de Avatar Flotante */}
                        <div className="flex flex-col md:flex-row justify-between items-center md:items-end -mt-16 mb-8 gap-4">
                            <div className="relative">
                                <Avatar
                                    src={profile?.avatarUrl} // Si tienes URL, si no, usa el name
                                    name={profile?.name || 'U'}
                                    className="w-32 h-32 text-4xl border-4 border-background shadow-lg"
                                    color="primary"
                                    isBordered
                                />
                            </div>

                            {/* Información Resumida */}
                            <div className="flex-1 text-center md:text-left mb-2">
                                <h2 className="text-2xl font-bold">{profile?.name}</h2>
                                <p className="text-default-500 font-medium">{profile?.roleName || 'Usuario'}</p>
                            </div>
                        </div>

                        {/* Formulario */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Sección: Información Personal */}
                            <div className="col-span-1 md:col-span-2">
                                <h3 className="text-lg font-semibold mb-4 border-b border-divider pb-2">Información Personal</h3>
                            </div>

                            <div className="col-span-1 md:col-span-2">
                                <Input
                                    label="Nombre Completo"
                                    placeholder="Ej. Juan Pérez"
                                    value={formData.name}
                                    onValueChange={(value) => handleInputChange('name', value)}
                                    variant="flat"
                                />
                            </div>

                            {/* Sección: Contacto */}
                            <div className="col-span-1 md:col-span-2 mt-2">
                                <h3 className="text-lg font-semibold mb-4 border-b border-divider pb-2">Contacto</h3>
                            </div>

                            <Input
                                label="Correo Electrónico"
                                value={formData.email}
                                onValueChange={(value) => handleInputChange('email', value)}
                                variant="flat"
                            />

                            <Input
                                label="Teléfono"
                                placeholder="(000) 000-0000"
                                value={formData.phoneNumber}
                                onValueChange={(value) => handleInputChange('phoneNumber', value)}
                                variant="flat"
                            />
                        </div>

                        {/* Botones de Acción */}
                        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-10 pt-4 border-t border-divider">
                            <Button variant="light" color="danger" size="lg" radius="sm" onPress={() => resetForm(profile)} isDisabled={isSaving}>
                                Cancelar cambios
                            </Button>
                            <Button
                                color="primary"
                                size="lg"
                                radius="sm"
                                className="font-semibold shadow-md shadow-primary/20"
                                onPress={handleSave}
                                isLoading={isSaving}
                                startContent={!isSaving && <IoCheckmarkCircleOutline className="text-xl" />}
                            >
                                {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                            </Button>
                        </div>
                    </CardBody>
                </Card>
            </div>
        </div>
    )
}

export default ProfilePage
