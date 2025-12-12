import React, { useState, useEffect } from 'react'
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerBody,
    DrawerFooter,
    Button,
    Input,
    Spinner,
    addToast,
} from '@heroui/react'
import { IoCloseOutline, IoCheckmarkCircleOutline } from 'react-icons/io5'
import { updateUser } from '../service/user'
import { getToastConfig } from '../utils/configs'
import { required, validEmail, validPhone } from '../utils/validators'
import { useAuth } from '../contexts/AuthContext'

const EditProfileDrawer = ({ isOpen, onClose, profile, onProfileUpdated }) => {
    const { setSessionFromToken, logout } = useAuth()
    const [isSaving, setIsSaving] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        deliveryAddress: '',
        deliveryZone: '',
    })
    const [fieldErrors, setFieldErrors] = useState({
        name: [],
        email: [],
        phoneNumber: [],
    })

    useEffect(() => {
        if (profile && isOpen) {
            setFormData({
                name: profile.name || '',
                email: profile.email || '',
                phoneNumber: profile.phoneNumber || '',
                deliveryAddress: profile.deliveryAddress || '',
                deliveryZone: profile.deliveryZone || '',
            })
            setFieldErrors({
                name: [],
                email: [],
                phoneNumber: [],
            })
        }
    }, [profile, isOpen])

    const runValidators = (value, fns) => fns.map((fn) => fn(value)).filter(Boolean)

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
        const validators = {
            name: [required],
            email: [required, validEmail],
            phoneNumber: [validPhone],
        }
        const fns = validators[field] || []
        const errs = runValidators(value, fns)
        setFieldErrors((prev) => ({ ...prev, [field]: errs }))
    }

    const handleSubmit = async () => {
        const nameErrs = runValidators(formData.name, [required])
        const emailErrs = runValidators(formData.email, [required, validEmail])
        const phoneErrs = runValidators(formData.phoneNumber, [validPhone])

        if (nameErrs.length > 0 || emailErrs.length > 0 || phoneErrs.length > 0) {
            setFieldErrors({
                name: nameErrs,
                email: emailErrs,
                phoneNumber: phoneErrs,
            })
            const toastConfig = getToastConfig('WARNING')
            addToast({
                title: 'Campos inválidos',
                description: 'Por favor, corrija los errores en el formulario.',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
            return
        }

        try {
            setIsSaving(true)
            const data = {
                name: formData.name.trim(),
                email: formData.email.trim(),
                phoneNumber: formData.phoneNumber?.trim() || null,
                deliveryAddress: formData.deliveryAddress?.trim() || null,
                deliveryZone: formData.deliveryZone?.trim() || null,
            }

            const response = await updateUser(profile.id, data)
            if (response?.result?.jwt) {
                setSessionFromToken(response.result.jwt)
            } else if (response?.type === 'WARNING' && !response?.result) {
                logout()
            }
            const toastConfig = getToastConfig('SUCCESS')
            addToast({
                title: 'Perfil actualizado',
                description: 'Tu perfil ha sido actualizado exitosamente',
                color: toastConfig.color,
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            if (onProfileUpdated) onProfileUpdated()
            onClose()
        } catch (error) {
            console.error('Error updating profile:', error)
            if (error.response?.data) {
                const { result, title } = error.response.data
                const toastConfig = getToastConfig('ERROR')
                addToast({
                    title: title || 'Error',
                    description: 'No se pudo actualizar el perfil',
                    color: toastConfig.color,
                    icon: toastConfig.icon,
                })

                if (result && Array.isArray(result) && result.length > 0) {
                    const newFieldErrors = {
                        name: [],
                        email: [],
                        phoneNumber: [],
                    }
                    result.forEach((validationError) => {
                        const field = validationError.field
                        const descriptions = validationError.descriptions || []
                        if (newFieldErrors.hasOwnProperty(field)) {
                            newFieldErrors[field] = descriptions
                        }
                    })
                    setFieldErrors(newFieldErrors)
                }
            } else {
                const toastConfig = getToastConfig('ERROR')
                addToast({
                    title: 'Error',
                    description: 'No se pudo actualizar el perfil',
                    color: toastConfig.color,
                    icon: toastConfig.icon,
                })
            }
        } finally {
            setIsSaving(false)
        }
    }

    const hasErrors = () => {
        return (
            fieldErrors.name.length > 0 ||
            fieldErrors.email.length > 0 ||
            fieldErrors.phoneNumber.length > 0 ||
            !formData.name.trim() ||
            !formData.email.trim()
        )
    }

    return (
        <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="md">
            <DrawerContent>
                <DrawerHeader className="flex flex-col gap-1 pb-6">
                    <div className="flex justify-between items-center w-full">
                        <h2 className="text-2xl font-medium">Editar perfil</h2>
                        <Button isIconOnly variant="light" onPress={onClose} className="bg-transparent">
                            <IoCloseOutline className="size-6" />
                        </Button>
                    </div>
                    <p className="text-sm text-default-500 font-normal">Edite la información de su perfil</p>
                </DrawerHeader>
                <DrawerBody className="px-6 py-6">
                    <div className="flex flex-col gap-6">
                        <Input
                            label="Nombre"
                            placeholder="Nombre completo"
                            value={formData.name}
                            onValueChange={(value) => handleInputChange('name', value)}
                            isRequired
                            isInvalid={fieldErrors.name.length > 0}
                            errorMessage={fieldErrors.name.join(', ')}
                            classNames={{
                                input: 'text-base',
                                label: 'text-base font-medium',
                            }}
                        />
                        <Input
                            label="Correo electrónico"
                            placeholder="correo@ejemplo.com"
                            type="email"
                            value={formData.email}
                            onValueChange={(value) => handleInputChange('email', value)}
                            isRequired
                            isInvalid={fieldErrors.email.length > 0}
                            errorMessage={fieldErrors.email.join(', ')}
                            classNames={{
                                input: 'text-base',
                                label: 'text-base font-medium',
                            }}
                        />
                        <Input
                            label="Teléfono"
                            placeholder="Teléfono (Opcional)"
                            value={formData.phoneNumber}
                            onValueChange={(value) => handleInputChange('phoneNumber', value)}
                            isInvalid={fieldErrors.phoneNumber.length > 0}
                            errorMessage={fieldErrors.phoneNumber.join(', ')}
                            classNames={{
                                input: 'text-base',
                                label: 'text-base font-medium',
                            }}
                        />
                        <Input
                            label="Dirección de entrega"
                            placeholder="Dirección (Opcional)"
                            value={formData.deliveryAddress}
                            onValueChange={(value) => handleInputChange('deliveryAddress', value)}
                            classNames={{
                                input: 'text-base',
                                label: 'text-base font-medium',
                            }}
                        />
                        <Input
                            label="Zona de entrega"
                            placeholder="Zona (Opcional)"
                            value={formData.deliveryZone}
                            onValueChange={(value) => handleInputChange('deliveryZone', value)}
                            classNames={{
                                input: 'text-base',
                                label: 'text-base font-medium',
                            }}
                        />
                    </div>
                </DrawerBody>
                <DrawerFooter className="px-6 pb-6">
                    <Button
                        color="primary"
                        className="w-full h-12 font-semibold"
                        onPress={handleSubmit}
                        isDisabled={isSaving || hasErrors()}
                        startContent={isSaving ? <Spinner size="sm" color="white" /> : <IoCheckmarkCircleOutline className="size-5" />}
                    >
                        {isSaving ? 'Guardando...' : 'Guardar'}
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    )
}

export default EditProfileDrawer

