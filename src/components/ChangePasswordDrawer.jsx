import React, { useState } from 'react'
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
import { IoCloseOutline, IoCheckmarkCircleOutline, IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5'
import { getProfile, updateUser } from '../service/user'
import { getToastConfig } from '../utils/configs'
import { required, minLength } from '../utils/validators'

const ChangePasswordDrawer = ({ isOpen, onClose, onPasswordChanged }) => {
    const [isChanging, setIsChanging] = useState(false)
    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    })
    const [fieldErrors, setFieldErrors] = useState({
        currentPassword: [],
        newPassword: [],
        confirmPassword: [],
    })
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    })

    const runValidators = (value, fns) => fns.map((fn) => fn(value)).filter(Boolean)

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
        const validators = {
            currentPassword: [required],
            newPassword: [required, minLength(8)],
            confirmPassword: [required],
        }
        const fns = validators[field] || []
        let errs = runValidators(value, fns)

        // Validación adicional para confirmPassword
        if (field === 'confirmPassword' || field === 'newPassword') {
            const newPwd = field === 'newPassword' ? value : formData.newPassword
            const confirmPwd = field === 'confirmPassword' ? value : formData.confirmPassword
            if (field === 'confirmPassword' && confirmPwd && newPwd !== confirmPwd) {
                errs.push('Las contraseñas no coinciden')
            }
        }

        setFieldErrors((prev) => ({ ...prev, [field]: errs }))
    }

    const handleSubmit = async () => {
        const currentErrs = runValidators(formData.currentPassword, [required])
        const newErrs = runValidators(formData.newPassword, [required, minLength(8)])
        const confirmErrs = runValidators(formData.confirmPassword, [required])

        // Verificar que las contraseñas coincidan
        if (formData.newPassword !== formData.confirmPassword) {
            confirmErrs.push('Las contraseñas no coinciden')
        }

        if (currentErrs.length > 0 || newErrs.length > 0 || confirmErrs.length > 0) {
            setFieldErrors({
                currentPassword: currentErrs,
                newPassword: newErrs,
                confirmPassword: confirmErrs,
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
            setIsChanging(true)
            // Nota: El backend actual no tiene un endpoint específico para cambiar contraseña
            // Por ahora, mostramos un mensaje de que esta funcionalidad está en desarrollo
            // En producción, deberías implementar un endpoint /user/changePassword
            const toastConfig = getToastConfig('WARNING')
            addToast({
                title: 'Funcionalidad en desarrollo',
                description: 'El cambio de contraseña estará disponible próximamente',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
            // TODO: Implementar cuando el backend tenga el endpoint
            // await changePassword({ currentPassword: formData.currentPassword, newPassword: formData.newPassword })
            if (onPasswordChanged) onPasswordChanged()
            onClose()
        } catch (error) {
            console.error('Error changing password:', error)
            const toastConfig = getToastConfig('ERROR')
            addToast({
                title: 'Error',
                description: 'No se pudo cambiar la contraseña',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
        } finally {
            setIsChanging(false)
        }
    }

    const hasErrors = () => {
        return (
            fieldErrors.currentPassword.length > 0 ||
            fieldErrors.newPassword.length > 0 ||
            fieldErrors.confirmPassword.length > 0 ||
            !formData.currentPassword.trim() ||
            !formData.newPassword.trim() ||
            !formData.confirmPassword.trim() ||
            formData.newPassword !== formData.confirmPassword
        )
    }

    return (
        <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="md">
            <DrawerContent>
                <DrawerHeader className="flex flex-col gap-1 pb-6">
                    <div className="flex justify-between items-center w-full">
                        <h2 className="text-2xl font-medium">Cambiar contraseña</h2>
                        <Button isIconOnly variant="light" onPress={onClose} className="bg-transparent">
                            <IoCloseOutline className="size-6" />
                        </Button>
                    </div>
                    <p className="text-sm text-default-500 font-normal">Actualice su contraseña de acceso</p>
                </DrawerHeader>
                <DrawerBody className="px-6 py-6">
                    <div className="flex flex-col gap-6">
                        <Input
                            label="Contraseña actual"
                            placeholder="Ingrese su contraseña actual"
                            type={showPasswords.current ? 'text' : 'password'}
                            value={formData.currentPassword}
                            onValueChange={(value) => handleInputChange('currentPassword', value)}
                            isRequired
                            isInvalid={fieldErrors.currentPassword.length > 0}
                            errorMessage={fieldErrors.currentPassword.join(', ')}
                            endContent={
                                <button
                                    className="focus:outline-none"
                                    type="button"
                                    onClick={() => setShowPasswords((prev) => ({ ...prev, current: !prev.current }))}
                                >
                                    {showPasswords.current ? (
                                        <IoEyeOffOutline className="size-5 text-default-400" />
                                    ) : (
                                        <IoEyeOutline className="size-5 text-default-400" />
                                    )}
                                </button>
                            }
                            classNames={{
                                input: 'text-base',
                                label: 'text-base font-medium',
                            }}
                        />
                        <Input
                            label="Nueva contraseña"
                            placeholder="Mínimo 8 caracteres"
                            type={showPasswords.new ? 'text' : 'password'}
                            value={formData.newPassword}
                            onValueChange={(value) => handleInputChange('newPassword', value)}
                            isRequired
                            isInvalid={fieldErrors.newPassword.length > 0}
                            errorMessage={fieldErrors.newPassword.join(', ')}
                            endContent={
                                <button
                                    className="focus:outline-none"
                                    type="button"
                                    onClick={() => setShowPasswords((prev) => ({ ...prev, new: !prev.new }))}
                                >
                                    {showPasswords.new ? (
                                        <IoEyeOffOutline className="size-5 text-default-400" />
                                    ) : (
                                        <IoEyeOutline className="size-5 text-default-400" />
                                    )}
                                </button>
                            }
                            classNames={{
                                input: 'text-base',
                                label: 'text-base font-medium',
                            }}
                        />
                        <Input
                            label="Confirmar nueva contraseña"
                            placeholder="Confirme su nueva contraseña"
                            type={showPasswords.confirm ? 'text' : 'password'}
                            value={formData.confirmPassword}
                            onValueChange={(value) => handleInputChange('confirmPassword', value)}
                            isRequired
                            isInvalid={fieldErrors.confirmPassword.length > 0}
                            errorMessage={fieldErrors.confirmPassword.join(', ')}
                            endContent={
                                <button
                                    className="focus:outline-none"
                                    type="button"
                                    onClick={() => setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))}
                                >
                                    {showPasswords.confirm ? (
                                        <IoEyeOffOutline className="size-5 text-default-400" />
                                    ) : (
                                        <IoEyeOutline className="size-5 text-default-400" />
                                    )}
                                </button>
                            }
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
                        isDisabled={isChanging || hasErrors()}
                        startContent={isChanging ? <Spinner size="sm" color="white" /> : <IoCheckmarkCircleOutline className="size-5" />}
                    >
                        {isChanging ? 'Cambiando...' : 'Cambiar contraseña'}
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    )
}

export default ChangePasswordDrawer

