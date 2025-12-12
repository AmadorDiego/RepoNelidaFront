import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addToast, Button, Form, Link, ScrollShadow, Spinner } from '@heroui/react'
import { useAuth } from '../contexts/AuthContext'
import {
    IoBuild,
    IoBulb,
    IoCheckmarkCircle,
    IoClose,
    IoCloseCircle,
    IoConstruct,
    IoEye,
    IoEyeOff,
    IoFlash,
    IoHammer,
    IoLogIn,
    IoWarning,
} from 'react-icons/io5'
import Input from '../components/Input'
import { required, validEmail, validPassword } from '../utils/validators'
import { getToastConfig } from '../utils/configs'
//!formData.password -> para valores iniciales nulos

const LoginPage = () => {
    const navigate = useNavigate()
    const [isLoading, setIsLoading] = useState(false)
    const [isVisible, setIsVisible] = useState(false)

    const { login } = useAuth()

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    })
    const [fieldErrors, setFieldErrors] = useState({
        email: [],
        password: [],
    })

    const hasFormErrors = () => {
        return fieldErrors.email.length > 0 || fieldErrors.password.length > 0 || formData.email.trim() === '' || formData.password.trim() === ''
    }

    const validators = {
        email: [required, validEmail],
        password: [required, validPassword],
    }

    const runValidators = (value, fns) => fns.map((fn) => fn(value)).filter(Boolean)

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }))

        const fns = validators[field] || []
        const errs = runValidators(value, fns)
        setFieldErrors((prev) => ({ ...prev, [field]: errs }))
    }

    const toggleVisibility = () => setIsVisible(!isVisible)

    const onSubmit = async (e) => {
        e.preventDefault()

        const emailErrs = runValidators(formData.email, validators.email)
        const passwordErrs = runValidators(formData.password, validators.password)

        if (emailErrs.length > 0 || passwordErrs.length > 0) {
            setFieldErrors({ email: emailErrs, password: passwordErrs })
            addToast({
                title: 'Campos inválidos',
                description: 'Por favor, corrija los errores en el formulario.',
                color: 'danger',
                icon: <IoCloseCircle className="size-6" />,
            })
            return
        }

        setFieldErrors({ email: [], password: [] })

        try {
            setIsLoading(true)
            const response = await login(formData.email, formData.password)

            if (response && response.type) {
                const toastConfig = getToastConfig(response.type)

                addToast({
                    title: response.title,
                    description: response.description,
                    color: toastConfig.color,
                    icon: toastConfig.icon,
                })
            }
        } catch (e) {
            console.error(e)

            if (e.response && e.response.data) {
                const { result, title, description, type } = e.response.data
                const toastConfig = getToastConfig(type)

                if (result && Array.isArray(result)) {
                    const newFieldErrors = { email: [], password: [] }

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
                            <h1>Iniciar sesión</h1>
                            <p className="dark:text-neutral-300 text-neutral-700">¡Bienvenido de vuelta! Por favor, ingrese sus credenciales.</p>
                        </div>
                        <Form className="flex gap-6 w-full" onSubmit={onSubmit}>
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
                                autoComplete="current-password"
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
                            <Link 
                                className="font-semibold rounded-sm cursor-pointer" 
                                color="primary" 
                                underline="hover"
                                onPress={() => navigate('/ForgotPassword')}
                            >
                                ¿Olvidó su contraseña?
                            </Link>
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
                                    startContent={!isLoading && <IoLogIn className="size-6" />}
                                    isDisabled={hasFormErrors() || isLoading}
                                >
                                    {isLoading ? 'Ingresando...' : 'Ingresar'}
                                </Button>
                                <div className="flex items-center justify-center gap-2 text-sm">
                                    <p className="text-default-500">¿No tienes una cuenta?</p>
                                    <Link
                                        className="font-semibold cursor-pointer"
                                        color="primary"
                                        underline="hover"
                                        onPress={() => navigate('/Register')}
                                    >
                                        Crear cuenta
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

export default LoginPage
