import { useState } from 'react'
import { useNavigate, Link as RouterLink } from 'react-router-dom'
import { addToast, Button, Form, Link, ScrollShadow, Spinner } from '@heroui/react'
import { IoCheckmarkCircleOutline, IoCloseCircle, IoMailOutline, IoArrowBackOutline } from 'react-icons/io5'
import Input from '../components/Input'
import { required, validEmail } from '../utils/validators'
import { getToastConfig } from '../utils/configs'
import { forgotPasswordRequest } from '../service/auth'

const ForgotPasswordPage = () => {
    const navigate = useNavigate()
    const [isLoading, setIsLoading] = useState(false)
    const [emailSent, setEmailSent] = useState(false)

    const [formData, setFormData] = useState({
        email: '',
    })
    const [fieldErrors, setFieldErrors] = useState({
        email: [],
    })

    const validators = {
        email: [required, validEmail],
    }

    const runValidators = (value, fns) => fns.map((fn) => fn(value)).filter(Boolean)

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }))

        const fns = validators[field] || []
        const errs = runValidators(value, fns)
        setFieldErrors((prev) => ({ ...prev, [field]: errs }))
    }

    const hasFormErrors = () => {
        return fieldErrors.email.length > 0 || formData.email.trim() === ''
    }

    const onSubmit = async (e) => {
        e.preventDefault()

        const emailErrs = runValidators(formData.email, validators.email)

        if (emailErrs.length > 0) {
            setFieldErrors({ email: emailErrs })
            addToast({
                title: 'Campo inválido',
                description: 'Por favor, corrija el error en el formulario.',
                color: 'danger',
                icon: <IoCloseCircle className="size-6" />,
            })
            return
        }

        setFieldErrors({ email: [] })

        try {
            setIsLoading(true)
            const response = await forgotPasswordRequest(formData.email.trim())

            if (response && response.type) {
                const toastConfig = getToastConfig(response.type)

                addToast({
                    title: response.title || 'Correo enviado',
                    description: response.description || 'Revisa tu correo electrónico para restablecer tu contraseña.',
                    color: toastConfig.color,
                    icon: toastConfig.icon,
                })

                setEmailSent(true)
            }
        } catch (e) {
            console.error(e)

            if (e.response && e.response.data) {
                const { result, title, description, type } = e.response.data
                const toastConfig = getToastConfig(type)

                if (result && Array.isArray(result)) {
                    const newFieldErrors = { email: [] }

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
                    title: title || 'Error',
                    description: description || 'No se pudo procesar la solicitud.',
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
                    title: 'Error',
                    description: 'Ocurrió un error al procesar la solicitud. Por favor, inténtelo de nuevo más tarde.',
                    color: 'danger',
                    icon: <IoCloseCircle className="size-6" />,
                })
            }
        } finally {
            setIsLoading(false)
        }
    }

    if (emailSent) {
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
                            <div className="flex flex-col gap-2 text-center">
                                <div className="flex justify-center mb-4">
                                    <div className="bg-success/10 p-4 rounded-full">
                                        <IoCheckmarkCircleOutline className="size-16 text-success" />
                                    </div>
                                </div>
                                <h1>Correo enviado</h1>
                                <p className="dark:text-neutral-300 text-neutral-700">
                                    Hemos enviado un enlace de restablecimiento de contraseña a <strong>{formData.email}</strong>. Por favor, revisa tu correo electrónico y haz clic en el enlace para continuar.
                                </p>
                                <p className="text-sm text-default-500 mt-4">
                                    Si no recibes el correo en unos minutos, revisa tu carpeta de spam o solicita uno nuevo.
                                </p>
                            </div>
                            <div className="flex flex-col gap-2">
                                <Button
                                    color="primary"
                                    fullWidth
                                    size="lg"
                                    radius="sm"
                                    className="font-semibold"
                                    startContent={<IoArrowBackOutline className="size-6" />}
                                    onPress={() => navigate('/Login')}
                                >
                                    Volver al inicio de sesión
                                </Button>
                                <Button
                                    variant="light"
                                    fullWidth
                                    size="lg"
                                    radius="sm"
                                    onPress={() => {
                                        setEmailSent(false)
                                        setFormData({ email: '' })
                                        setFieldErrors({ email: [] })
                                    }}
                                >
                                    Solicitar otro correo
                                </Button>
                            </div>
                        </div>
                    </div>
                </ScrollShadow>
            </div>
        )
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
                            <h1>¿Olvidaste tu contraseña?</h1>
                            <p className="dark:text-neutral-300 text-neutral-700">
                                No te preocupes. Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
                            </p>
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
                                        <IoMailOutline className="size-6 text-primary! group-data-[invalid=true]:text-danger!" />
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
                                    startContent={!isLoading && <IoMailOutline className="size-6" />}
                                    isDisabled={hasFormErrors() || isLoading}
                                >
                                    {isLoading ? 'Enviando...' : 'Enviar enlace'}
                                </Button>
                                <div className="flex items-center justify-center gap-2 text-sm">
                                    <p className="text-default-500">¿Recordaste tu contraseña?</p>
                                    <Link 
                                        className="font-semibold cursor-pointer" 
                                        color="primary" 
                                        underline="hover"
                                        onPress={() => navigate('/Login')}
                                    >
                                        Volver al inicio de sesión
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

export default ForgotPasswordPage

