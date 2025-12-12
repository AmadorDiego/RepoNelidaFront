import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams, Link as RouterLink } from 'react-router-dom'
import { addToast, Button, Form, Link, ScrollShadow, Spinner } from '@heroui/react'
import { IoCheckmarkCircleOutline, IoCloseCircle, IoEye, IoEyeOff, IoKeyOutline, IoLockClosedOutline } from 'react-icons/io5'
import Input from '../components/Input'
import { required, validPassword } from '../utils/validators'
import { getToastConfig } from '../utils/configs'
import { setPasswordRequest } from '../service/auth'

const PasswordSetPage = ({ mode = 'setup' }) => {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()

    const tokenFromUrl = searchParams.get('token') || ''
    const isResetFlow = mode === 'reset'

    const labels = useMemo(
        () =>
            isResetFlow
                ? {
                      title: 'Restablecer contraseña',
                      subtitle: 'Ingresa tu nueva contraseña para recuperar el acceso.',
                      cta: 'Restablecer contraseña',
                  }
                : {
                      title: 'Establecer contraseña',
                      subtitle: 'Crea una contraseña segura para completar tu acceso.',
                      cta: 'Establecer contraseña',
                  },
        [isResetFlow],
    )

    const [formData, setFormData] = useState({
        token: tokenFromUrl,
        password: '',
        confirmPassword: '',
    })
    const [fieldErrors, setFieldErrors] = useState({
        token: [],
        password: [],
        confirmPassword: [],
    })
    const [isLoading, setIsLoading] = useState(false)
    const [isVisible, setIsVisible] = useState(false)
    const [isConfirmVisible, setIsConfirmVisible] = useState(false)

    useEffect(() => {
        if (tokenFromUrl) {
            setFormData((prev) => ({ ...prev, token: tokenFromUrl }))
        }
    }, [tokenFromUrl])

    const validators = {
        token: [required],
        password: [required, validPassword],
        confirmPassword: [required],
    }

    const runValidators = (value, fns) => fns.map((fn) => fn(value)).filter(Boolean)

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }))

        const fns = validators[field] || []
        let errs = runValidators(value, fns)

        if (field === 'confirmPassword') {
            if (value && value !== formData.password) {
                errs = [...errs, 'Las contraseñas no coinciden']
            }
        }

        setFieldErrors((prev) => ({ ...prev, [field]: errs }))
    }

    const hasFormErrors = () => {
        const hasToken = tokenFromUrl || formData.token.trim()
        const hasEmpty =
            !hasToken || !formData.password.trim() || !formData.confirmPassword.trim() || formData.password !== formData.confirmPassword
        return (
            hasEmpty ||
            (!tokenFromUrl && fieldErrors.token.length > 0) ||
            fieldErrors.password.length > 0 ||
            fieldErrors.confirmPassword.length > 0
        )
    }

    const onSubmit = async (e) => {
        e.preventDefault()

        const tokenToUse = tokenFromUrl || formData.token.trim()
        const tokenErrs = tokenFromUrl ? [] : runValidators(formData.token, validators.token)
        const passwordErrs = runValidators(formData.password, validators.password)
        const confirmErrs = runValidators(formData.confirmPassword, validators.confirmPassword)
        if (formData.password !== formData.confirmPassword) {
            confirmErrs.push('Las contraseñas no coinciden')
        }

        if (tokenErrs.length || passwordErrs.length || confirmErrs.length) {
            setFieldErrors({ token: tokenErrs, password: passwordErrs, confirmPassword: confirmErrs })
            const toastConfig = getToastConfig('WARNING')
            addToast({
                title: 'Campos inválidos',
                description: 'Revisa la información ingresada.',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
            return
        }

        try {
            setIsLoading(true)
            const response = await setPasswordRequest({ token: tokenToUse, password: formData.password })
            const toastConfig = getToastConfig(response?.type || 'SUCCESS')

            addToast({
                title: response?.title || 'Contraseña actualizada',
                description: response?.description || 'Tu contraseña se actualizó correctamente.',
                color: toastConfig.color,
                icon: toastConfig.icon || <IoCheckmarkCircleOutline className="size-6" />,
            })

            setTimeout(() => {
                navigate('/Login')
            }, 1200)
        } catch (error) {
            const payload = error.response?.data
            const toastConfig = getToastConfig(payload?.type || 'ERROR')

            if (payload?.result && Array.isArray(payload.result)) {
                const newFieldErrors = { token: [], password: [], confirmPassword: [] }
                payload.result.forEach((validationError) => {
                    const field = validationError.field
                    const descriptions = validationError.descriptions || []
                    if (newFieldErrors.hasOwnProperty(field)) {
                        newFieldErrors[field] = descriptions
                    }
                })
                setFieldErrors(newFieldErrors)
            }

            addToast({
                title: payload?.title || 'No se pudo actualizar la contraseña',
                description: payload?.description || 'Intenta nuevamente más tarde.',
                color: toastConfig.color,
                icon: toastConfig.icon || <IoCloseCircle className="size-6" />,
            })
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
                            <h1>{labels.title}</h1>
                            <p className="dark:text-neutral-300 text-neutral-700">{labels.subtitle}</p>
                        </div>

                        <Form className="flex gap-6 w-full" onSubmit={onSubmit}>
                            {!tokenFromUrl && (
                                <Input
                                    label="Token de recuperación"
                                    placeholder="Pega tu token"
                                    value={formData.token}
                                    onValueChange={(value) => handleInputChange('token', value)}
                                    isClearable
                                    isInvalid={fieldErrors.token.length > 0}
                                    errorMessage={() => (
                                        <div className="flex text-danger">
                                            <ul>
                                                {fieldErrors.token.map((error, i) => (
                                                    <li key={i}>{error}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    endContent={
                                        <div className="flex items-center justify-center size-11">
                                            <IoKeyOutline className="size-5 text-default-500" />
                                        </div>
                                    }
                                />
                            )}

                            <Input
                                label="Nueva contraseña"
                                placeholder="Mínimo 8 caracteres"
                                type={isVisible ? 'text' : 'password'}
                                value={formData.password}
                                onValueChange={(value) => handleInputChange('password', value)}
                                isInvalid={fieldErrors.password.length > 0}
                                errorMessage={() => (
                                    <div className="flex text-danger">
                                        <ul>
                                            {fieldErrors.password.map((error, i) => (
                                                <li key={i}>{error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                endContent={
                                    <Button
                                        isIconOnly
                                        onPress={() => setIsVisible((prev) => !prev)}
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
                            />

                            <Input
                                label="Confirmar contraseña"
                                placeholder="Repite tu contraseña"
                                type={isConfirmVisible ? 'text' : 'password'}
                                value={formData.confirmPassword}
                                onValueChange={(value) => handleInputChange('confirmPassword', value)}
                                isInvalid={fieldErrors.confirmPassword.length > 0}
                                errorMessage={() => (
                                    <div className="flex text-danger">
                                        <ul>
                                            {fieldErrors.confirmPassword.map((error, i) => (
                                                <li key={i}>{error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                endContent={
                                    <Button
                                        isIconOnly
                                        onPress={() => setIsConfirmVisible((prev) => !prev)}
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
                            />

                            {!tokenFromUrl && (
                                <div className="bg-warning-50 border border-warning-200 text-warning-700 text-sm p-3 rounded-md flex gap-2 items-start">
                                    <IoLockClosedOutline className="size-5 mt-0.5" />
                                    <p>Ingresa el token que recibiste en tu correo electrónico.</p>
                                </div>
                            )}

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
                                    startContent={!isLoading && <IoCheckmarkCircleOutline className="size-6" />}
                                    isDisabled={hasFormErrors() || isLoading}
                                >
                                    {isLoading ? 'Guardando...' : labels.cta}
                                </Button>
                                <div className="flex items-center justify-center gap-2 text-sm">
                                    <p className="text-default-500">¿Ya tienes acceso?</p>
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

export default PasswordSetPage


