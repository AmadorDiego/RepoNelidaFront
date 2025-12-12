import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addToast, Button, Form, Link, ScrollShadow, Spinner } from '@heroui/react'
import {
    IoCloseCircle,
    IoEye,
    IoEyeOff,
    IoPersonAddOutline,
    IoArrowBackOutline,
} from 'react-icons/io5'
import Input from '../components/Input'
import { required, validEmail, validPassword } from '../utils/validators'
import { getToastConfig } from '../utils/configs'
import { registerRequest } from '../service/auth'

const RegisterPage = () => {
    const navigate = useNavigate()
    const [isLoading, setIsLoading] = useState(false)
    const [isVisible, setIsVisible] = useState(false)
    const [isConfirmVisible, setIsConfirmVisible] = useState(false)

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        password: '',
        confirmPassword: '',
    })
    const [fieldErrors, setFieldErrors] = useState({
        name: [],
        email: [],
        phoneNumber: [],
        password: [],
        confirmPassword: [],
    })

    const hasFormErrors = () => {
        return (
            fieldErrors.name.length > 0 ||
            fieldErrors.email.length > 0 ||
            fieldErrors.phoneNumber.length > 0 ||
            fieldErrors.password.length > 0 ||
            fieldErrors.confirmPassword.length > 0 ||
            formData.name.trim() === '' ||
            formData.email.trim() === '' ||
            formData.password.trim() === '' ||
            formData.password !== formData.confirmPassword
        )
    }

    const validators = {
        name: [required],
        email: [required, validEmail],
        phoneNumber: [
            (value) => {
                if (value && value.trim() !== '') {
                    if (!/^\d{10}$/.test(value.trim())) {
                        return 'El número de teléfono debe contener exactamente 10 dígitos'
                    }
                }
                return null
            },
        ],
        password: [required, validPassword],
        confirmPassword: [
            required,
            (value) => {
                if (value !== formData.password) {
                    return 'Las contraseñas no coinciden'
                }
                return null
            },
        ],
    }

    const runValidators = (value, fns) => fns.map((fn) => fn(value)).filter(Boolean)

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }))

        const fns = validators[field] || []
        const errs = runValidators(value, fns)
        setFieldErrors((prev) => ({ ...prev, [field]: errs }))
    }

    const toggleVisibility = () => setIsVisible(!isVisible)
    const toggleConfirmVisibility = () => setIsConfirmVisible(!isConfirmVisible)

    const onSubmit = async (e) => {
        e.preventDefault()

        const nameErrs = runValidators(formData.name, validators.name)
        const emailErrs = runValidators(formData.email, validators.email)
        const phoneErrs = runValidators(formData.phoneNumber, validators.phoneNumber)
        const passwordErrs = runValidators(formData.password, validators.password)
        const confirmPasswordErrs = runValidators(formData.confirmPassword, validators.confirmPassword)

        if (nameErrs.length > 0 || emailErrs.length > 0 || phoneErrs.length > 0 || passwordErrs.length > 0 || confirmPasswordErrs.length > 0) {
            setFieldErrors({
                name: nameErrs,
                email: emailErrs,
                phoneNumber: phoneErrs,
                password: passwordErrs,
                confirmPassword: confirmPasswordErrs,
            })
            addToast({
                title: 'Campos inválidos',
                description: 'Por favor, corrija los errores en el formulario.',
                color: 'danger',
                icon: <IoCloseCircle className="size-6" />,
            })
            return
        }

        if (formData.password !== formData.confirmPassword) {
            setFieldErrors((prev) => ({
                ...prev,
                confirmPassword: ['Las contraseñas no coinciden'],
            }))
            addToast({
                title: 'Contraseñas no coinciden',
                description: 'Las contraseñas deben ser iguales.',
                color: 'danger',
                icon: <IoCloseCircle className="size-6" />,
            })
            return
        }

        setFieldErrors({ name: [], email: [], phoneNumber: [], password: [], confirmPassword: [] })

        try {
            setIsLoading(true)
            const response = await registerRequest({
                name: formData.name,
                email: formData.email,
                phoneNumber: formData.phoneNumber || null,
                password: formData.password,
            })

            if (response && response.type) {
                const toastConfig = getToastConfig(response.type)

                addToast({
                    title: response.title,
                    description: response.description,
                    color: toastConfig.color,
                    icon: toastConfig.icon,
                })

                // Redirigir al login después de un breve delay
                setTimeout(() => {
                    navigate('/Login')
                }, 1500)
            }
        } catch (e) {
            console.error(e)

            if (e.response && e.response.data) {
                const { result, title, description, type } = e.response.data
                const toastConfig = getToastConfig(type)

                if (result && Array.isArray(result)) {
                    const newFieldErrors = { name: [], email: [], phoneNumber: [], password: [], confirmPassword: [] }

                    result.forEach((validationError) => {
                        const field = validationError.field
                        const descriptions = validationError.descriptions || []

                        if (newFieldErrors.hasOwnProperty(field)) {
                            newFieldErrors[field] = descriptions
                        }
                    })

                    setFieldErrors(newFieldErrors)
                }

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
                    title: 'Error al registrarse',
                    description: 'Ocurrió un error al procesar la solicitud. Por favor, inténtelo de nuevo más tarde.',
                    color: 'danger',
                    icon: <IoCloseCircle className="size-6" />,
                })
            }
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 w-screen h-dvh">
            <ScrollShadow
                className="hidden lg:block w-full h-full bg-default-100 hexagonal-pattern scrollbar scrollbar-hide hover:scrollbar-default"
                size={20}
                offset={-200}
            ></ScrollShadow>
            <ScrollShadow className="w-full h-full scrollbar" size={20} offset={-200}>
                <div className="flex flex-col justify-center items-center min-h-full w-full px-4">
                    <div className="flex flex-col max-w-[340px] w-full gap-10 py-8">
                        <div className="flex flex-col gap-2">
                            <h1>Crear cuenta</h1>
                            <p className="dark:text-neutral-300 text-neutral-700">
                                ¡Bienvenido! Por favor, complete el formulario para crear su cuenta.
                            </p>
                        </div>
                        <Form className="flex gap-6 w-full" onSubmit={onSubmit}>
                            <Input
                                label={
                                    <div className="flex justify-between">
                                        <div className="flex gap-1">
                                            <p>Nombre completo</p>
                                            <p className="text-primary group-data-[invalid=true]:text-danger!">*</p>
                                        </div>
                                    </div>
                                }
                                isClearable
                                isInvalid={fieldErrors.name.length > 0}
                                value={formData.name}
                                onValueChange={(value) => handleInputChange('name', value)}
                                name="name"
                                type="text"
                                autoComplete="name"
                                placeholder="Ingrese su nombre completo"
                                maxLength={100}
                                required
                                endContent={
                                    <div className="flex justify-center items-center size-11">
                                        <IoCloseCircle className="size-6 text-primary! group-data-[invalid=true]:text-danger!" />
                                    </div>
                                }
                                errorMessage={() => (
                                    <div className="flex text-danger">
                                        <ul>
                                            {fieldErrors.name.map((error, i) => (
                                                <li key={i}>{error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            />
                            <Input
                                label={
                                    <div className="flex justify-between">
                                        <div className="flex gap-1">
                                            <p>Correo electrónico</p>
                                            <p className="text-primary group-data-[invalid=true]:text-danger!">*</p>
                                        </div>
                                    </div>
                                }
                                isClearable
                                isInvalid={fieldErrors.email.length > 0}
                                value={formData.email}
                                onValueChange={(value) => handleInputChange('email', value)}
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="Ingrese su correo electrónico"
                                maxLength={255}
                                required
                                spellCheck="false"
                                autoCapitalize="none"
                                endContent={
                                    <div className="flex justify-center items-center size-11">
                                        <IoCloseCircle className="size-6 text-primary! group-data-[invalid=true]:text-danger!" />
                                    </div>
                                }
                                errorMessage={() => (
                                    <div className="flex text-danger">
                                        <ul>
                                            {fieldErrors.email.map((error, i) => (
                                                <li key={i}>{error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            />
                            <Input
                                label={
                                    <div className="flex justify-between">
                                        <div className="flex gap-1">
                                            <p>Teléfono (opcional)</p>
                                        </div>
                                    </div>
                                }
                                isClearable
                                isInvalid={fieldErrors.phoneNumber.length > 0}
                                value={formData.phoneNumber}
                                onValueChange={(value) => handleInputChange('phoneNumber', value)}
                                name="phoneNumber"
                                type="tel"
                                autoComplete="tel"
                                placeholder="Ingrese su número de teléfono (10 dígitos)"
                                maxLength={10}
                                endContent={
                                    <div className="flex justify-center items-center size-11">
                                        <IoCloseCircle className="size-6 text-primary! group-data-[invalid=true]:text-danger!" />
                                    </div>
                                }
                                errorMessage={() => (
                                    <div className="flex text-danger">
                                        <ul>
                                            {fieldErrors.phoneNumber.map((error, i) => (
                                                <li key={i}>{error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            />
                            <Input
                                label={
                                    <div className="flex justify-between">
                                        <div className="flex items-center gap-1">
                                            <p>Contraseña</p>
                                            <p className="text-primary group-data-[invalid=true]:text-danger!">*</p>
                                        </div>
                                    </div>
                                }
                                isInvalid={fieldErrors.password.length > 0}
                                value={formData.password}
                                onValueChange={(value) => handleInputChange('password', value)}
                                name="password"
                                type={isVisible ? 'text' : 'password'}
                                autoComplete="new-password"
                                placeholder="Ingrese su contraseña"
                                maxLength={255}
                                required
                                endContent={
                                    <Button
                                        isIconOnly
                                        onPress={toggleVisibility}
                                        radius="sm"
                                        size="lg"
                                        className="bg-transparent"
                                        disableRipple
                                        aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                    >
                                        {isVisible ? (
                                            <IoEyeOff className="size-6 text-primary group-data-[invalid=true]:text-danger" />
                                        ) : (
                                            <IoEye className="size-6 text-primary group-data-[invalid=true]:text-danger" />
                                        )}
                                    </Button>
                                }
                                errorMessage={() => (
                                    <div className="flex text-danger">
                                        <ul>
                                            {fieldErrors.password.map((error, i) => (
                                                <li key={i}>{error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            />
                            <Input
                                label={
                                    <div className="flex justify-between">
                                        <div className="flex items-center gap-1">
                                            <p>Confirmar contraseña</p>
                                            <p className="text-primary group-data-[invalid=true]:text-danger!">*</p>
                                        </div>
                                    </div>
                                }
                                isInvalid={fieldErrors.confirmPassword.length > 0}
                                value={formData.confirmPassword}
                                onValueChange={(value) => handleInputChange('confirmPassword', value)}
                                name="confirmPassword"
                                type={isConfirmVisible ? 'text' : 'password'}
                                autoComplete="new-password"
                                placeholder="Confirme su contraseña"
                                maxLength={255}
                                required
                                endContent={
                                    <Button
                                        isIconOnly
                                        onPress={toggleConfirmVisibility}
                                        radius="sm"
                                        size="lg"
                                        className="bg-transparent"
                                        disableRipple
                                        aria-label={isConfirmVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                    >
                                        {isConfirmVisible ? (
                                            <IoEyeOff className="size-6 text-primary group-data-[invalid=true]:text-danger" />
                                        ) : (
                                            <IoEye className="size-6 text-primary group-data-[invalid=true]:text-danger" />
                                        )}
                                    </Button>
                                }
                                errorMessage={() => (
                                    <div className="flex text-danger">
                                        <ul>
                                            {fieldErrors.confirmPassword.map((error, i) => (
                                                <li key={i}>{error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            />
                            <div className="flex flex-col gap-2">
                                <Button
                                    type="submit"
                                    color="primary"
                                    isLoading={isLoading}
                                    fullWidth
                                    size="lg"
                                    radius="sm"
                                    className="font-semibold"
                                    spinner={<Spinner size="sm" color="current" variant="simple" />}
                                    startContent={!isLoading && <IoPersonAddOutline className="size-6" />}
                                    isDisabled={hasFormErrors() || isLoading}
                                >
                                    {isLoading ? 'Registrando...' : 'Crear cuenta'}
                                </Button>
                                <div className="flex items-center justify-center gap-2 text-sm">
                                    <p className="text-default-500">¿Ya tienes una cuenta?</p>
                                    <Link
                                        className="font-semibold cursor-pointer"
                                        color="primary"
                                        underline="hover"
                                        onPress={() => navigate('/Login')}
                                    >
                                        Iniciar sesión
                                    </Link>
                                </div>
                            </div>
                        </Form>
                    </div>
                </div>
            </ScrollShadow>
        </div>
    )
}

export default RegisterPage

