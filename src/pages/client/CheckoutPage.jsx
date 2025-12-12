import {
    Spinner,
    Card,
    CardBody,
    CardHeader,
    Button,
    ScrollShadow,
    addToast,
    Radio,
    RadioGroup,
    Select,
    SelectItem,
    Input,
    Divider,
    Chip,
    Image,
} from '@heroui/react'
import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    IoCheckmarkCircleOutline,
    IoCloseOutline,
    IoLocationOutline,
    IoStorefrontOutline,
    IoCarOutline,
    IoCardOutline,
    IoCashOutline,
    IoPersonOutline,
    IoCalendarOutline,
    IoLockClosedOutline,
} from 'react-icons/io5'
import { getToastConfig } from '../../utils/configs'
import { getCart } from '../../service/cart'
import { createOrder } from '../../service/order'
import { createShipment } from '../../service/shipment'
import { createPayment } from '../../service/payment'

const MEXICAN_STATES = [
    'Aguascalientes',
    'Baja California',
    'Baja California Sur',
    'Campeche',
    'Chiapas',
    'Chihuahua',
    'Ciudad de México',
    'Coahuila',
    'Colima',
    'Durango',
    'Estado de México',
    'Guanajuato',
    'Guerrero',
    'Hidalgo',
    'Jalisco',
    'Michoacán',
    'Morelos',
    'Nayarit',
    'Nuevo León',
    'Oaxaca',
    'Puebla',
    'Querétaro',
    'Quintana Roo',
    'San Luis Potosí',
    'Sinaloa',
    'Sonora',
    'Tabasco',
    'Tamaulipas',
    'Tlaxcala',
    'Veracruz',
    'Yucatán',
    'Zacatecas',
]

const CheckoutPage = () => {
    const navigate = useNavigate()
    const [deliveryOption, setDeliveryOption] = useState('pickup')
    const [paymentMethod, setPaymentMethod] = useState('cash')
    const [isLoading, setIsLoading] = useState(false)
    const [cartData, setCartData] = useState(null)
    const [isLoadingCart, setIsLoadingCart] = useState(true)

    // Estado unificado para tarjeta
    const [cardForm, setCardForm] = useState({
        cardHolder: '',
        cardNumber: '',
        expDate: '',
        cvv: '',
    })
    const [cardErrors, setCardErrors] = useState({})

    // Estado unificado para dirección
    const [addressForm, setAddressForm] = useState({
        street: '',
        number: '',
        neighborhood: '',
        postalCode: '',
        state: '',
        city: '',
        references: '',
    })
    const [addressErrors, setAddressErrors] = useState({})

    useEffect(() => {
        const fetchCart = async () => {
            try {
                setIsLoadingCart(true)
                const response = await getCart()
                setCartData(response.result)
                if (!response.result || !response.result.items || response.result.items.length === 0) {
                    navigate('/Cart')
                }
            } catch (error) {
                addToast({
                    title: 'Error',
                    description: 'No se pudo cargar el carrito',
                    color: 'danger',
                    icon: <IoCloseOutline className="size-6" />,
                })
                navigate('/Cart')
            } finally {
                setIsLoadingCart(false)
            }
        }
        fetchCart()
    }, [navigate])

    // --- LÓGICA DE VALIDACIÓN Y FORMATEO EN TIEMPO REAL ---

    const handleAddressChange = (field, value) => {
        // Actualizar valor
        setAddressForm((prev) => ({ ...prev, [field]: value }))

        // Limpiar error específico en tiempo real si existe
        if (addressErrors[field]) {
            setAddressErrors((prev) => {
                const newErrors = { ...prev }
                delete newErrors[field]
                return newErrors
            })
        }
    }

    const handleCardChange = (field, value) => {
        let formattedValue = value

        // Formateo automático
        if (field === 'cardNumber') {
            // Eliminar todo lo que no sea número
            const clean = value.replace(/\D/g, '').slice(0, 16)
            // Agrupar de 4 en 4
            formattedValue = clean.replace(/(\d{4})(?=\d)/g, '$1 ')
        }

        if (field === 'expDate') {
            const clean = value.replace(/\D/g, '').slice(0, 4)
            if (clean.length >= 3) {
                formattedValue = `${clean.slice(0, 2)}/${clean.slice(2)}`
            } else {
                formattedValue = clean
            }
        }

        if (field === 'cvv') {
            formattedValue = value.replace(/\D/g, '').slice(0, 4)
        }

        setCardForm((prev) => ({ ...prev, [field]: formattedValue }))

        // Limpieza de error en tiempo real
        if (cardErrors[field]) {
            setCardErrors((prev) => {
                const newErrors = { ...prev }
                delete newErrors[field]
                return newErrors
            })
        }
    }

    const validateFullForm = () => {
        let isValid = true
        const newAddressErrors = {}
        const newCardErrors = {}

        // Validar Dirección
        if (deliveryOption === 'delivery') {
            if (!addressForm.street.trim()) newAddressErrors.street = 'Requerido'
            if (!addressForm.number.trim()) newAddressErrors.number = 'Requerido'
            if (!addressForm.neighborhood.trim()) newAddressErrors.neighborhood = 'Requerido'
            if (!addressForm.city.trim()) newAddressErrors.city = 'Requerido'
            if (!addressForm.state) newAddressErrors.state = 'Requerido'
            if (!/^\d{5}$/.test(addressForm.postalCode)) newAddressErrors.postalCode = 'Debe ser de 5 dígitos'
        }

        // Validar Tarjeta
        if (paymentMethod === 'card') {
            if (!cardForm.cardHolder.trim()) newCardErrors.cardHolder = 'Requerido'
            // Remover espacios para contar longitud real
            if (cardForm.cardNumber.replace(/\s/g, '').length < 16) newCardErrors.cardNumber = 'Incompleto'
            if (cardForm.expDate.length < 5) newCardErrors.expDate = 'Incompleto'
            if (cardForm.cvv.length < 3) newCardErrors.cvv = 'Inválido'
        }

        if (Object.keys(newAddressErrors).length > 0) {
            setAddressErrors(newAddressErrors)
            isValid = false
            addToast({ title: 'Faltan datos de dirección', color: 'danger', icon: <IoCloseOutline size={20} /> })
        }

        if (Object.keys(newCardErrors).length > 0) {
            setCardErrors(newCardErrors)
            isValid = false
            addToast({ title: 'Verifique los datos de la tarjeta', color: 'danger', icon: <IoCloseOutline size={20} /> })
        }

        return isValid
    }

    // --- SUBMIT ---

    const handleSubmit = async () => {
        if (!validateFullForm()) return

        try {
            setIsLoading(true)

            // 1. Crear Pedido
            let orderData = {}
            if (deliveryOption === 'delivery') {
                const fullAddress = `${addressForm.street} ${addressForm.number}, ${addressForm.neighborhood}, ${addressForm.postalCode}, ${addressForm.city}, ${addressForm.state}${addressForm.references ? `. Ref: ${addressForm.references}` : ''}`
                orderData = {
                    deliveryAddress: fullAddress,
                    deliveryZone: `${addressForm.city}, ${addressForm.state}`,
                }
            }

            const orderResponse = await createOrder(orderData)
            const orderInfo = orderResponse.result
            const orderId = orderInfo?.id || (typeof orderInfo === 'string' ? null : orderInfo)
            const orderNumber = orderInfo?.orderNumber || orderResponse.result

            if (!orderId) throw new Error('No se recibió ID del pedido')

            // 2. Crear Envío (Si aplica)
            if (deliveryOption === 'delivery') {
                const fullAddress = `${addressForm.street} ${addressForm.number}, ${addressForm.neighborhood}, ${addressForm.postalCode}, ${addressForm.city}, ${addressForm.state}`
                const estimatedDeparture = new Date()
                estimatedDeparture.setDate(estimatedDeparture.getDate() + 1)
                const estimatedDelivery = new Date()
                estimatedDelivery.setDate(estimatedDelivery.getDate() + 4)

                await createShipment({
                    orderId: orderId,
                    deliveryAddress: fullAddress,
                    deliveryZone: `${addressForm.city}, ${addressForm.state}`,
                    estimatedDepartureDate: estimatedDeparture.toISOString().slice(0, 19),
                    estimatedDeliveryDate: estimatedDelivery.toISOString().slice(0, 19),
                })
            }

            // 3. Procesar Pago (Simulación)
            if (paymentMethod === 'card') {
                addToast({ title: 'Procesando pago...', color: 'primary', icon: <Spinner size="sm" /> })
                await new Promise((resolve) => setTimeout(resolve, 2000)) // Simulación delay
                await createPayment({
                    orderId,
                    amount: cartData?.total || 0,
                    paymentMethod: 'Tarjeta',
                })
            }

            addToast({
                title: '¡Pedido Exitoso!',
                description: `Orden #${orderNumber} creada correctamente.`,
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })

            navigate('/Orders')
        } catch (error) {
            console.error(error)
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({
                title: 'Error',
                description: error.message || 'Error al procesar el pedido',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
        } finally {
            setIsLoading(false)
        }
    }

    if (isLoadingCart)
        return (
            <div className="h-screen w-full flex items-center justify-center bg-background">
                <Spinner size="lg" label="Cargando carrito..." color="primary" />
            </div>
        )

    if (!cartData?.items?.length) return null

    return (
        <div className="w-full px-[4%] sm:px-[8%] py-12">
            <h1 className="text-3xl font-bold mb-8">Finalizar Compra</h1>

            {/* Grid Layout: Izquierda (Formularios) - Derecha (Resumen Sticky) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* COLUMNA IZQUIERDA: Formularios */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    {/* 1. SECCIÓN DE ENTREGA */}
                    <Card shadow="sm" className="bg-background">
                        <CardHeader className="flex gap-3 px-6 pt-6">
                            <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                <IoLocationOutline className="size-6" />
                            </div>
                            <div className="flex flex-col">
                                <p className="text-lg font-bold">Método de Entrega</p>
                                <p className="text-small text-default-500">¿Cómo deseas recibir tu pedido?</p>
                            </div>
                        </CardHeader>
                        <CardBody className="px-6 pb-6 pt-2">
                            <RadioGroup
                                value={deliveryOption}
                                onValueChange={(val) => {
                                    setDeliveryOption(val)
                                    setAddressErrors({}) // Limpiar errores al cambiar
                                }}
                                orientation="horizontal"
                                className="mb-4"
                            >
                                <Radio value="pickup" className="max-w-[45%]">
                                    Recoger en Tienda
                                </Radio>
                                <Radio value="delivery" className="max-w-[45%]">
                                    Envío a Domicilio
                                </Radio>
                            </RadioGroup>

                            {deliveryOption === 'delivery' && (
                                <motion_div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 animate-appearance-in">
                                    <Input
                                        label="Calle"
                                        placeholder="Av. Principal"
                                        value={addressForm.street}
                                        onValueChange={(v) => handleAddressChange('street', v)}
                                        isInvalid={!!addressErrors.street}
                                        errorMessage={addressErrors.street}
                                        variant="flat"
                                        className="md:col-span-2"
                                    />
                                    <Input
                                        label="Número Ext/Int"
                                        placeholder="123"
                                        value={addressForm.number}
                                        onValueChange={(v) => handleAddressChange('number', v)}
                                        isInvalid={!!addressErrors.number}
                                        errorMessage={addressErrors.number}
                                        variant="flat"
                                    />
                                    <Input
                                        label="Código Postal"
                                        placeholder="00000"
                                        value={addressForm.postalCode}
                                        onValueChange={(v) => handleAddressChange('postalCode', v.replace(/\D/g, '').slice(0, 5))}
                                        isInvalid={!!addressErrors.postalCode}
                                        errorMessage={addressErrors.postalCode}
                                        variant="flat"
                                        endContent={<span className="text-default-400 text-xs">MX</span>}
                                    />
                                    <Input
                                        label="Colonia"
                                        placeholder="Centro"
                                        value={addressForm.neighborhood}
                                        onValueChange={(v) => handleAddressChange('neighborhood', v)}
                                        isInvalid={!!addressErrors.neighborhood}
                                        errorMessage={addressErrors.neighborhood}
                                        variant="flat"
                                        className="md:col-span-2"
                                    />
                                    <Select
                                        label="Estado"
                                        placeholder="Selecciona"
                                        selectedKeys={addressForm.state ? [addressForm.state] : []}
                                        onSelectionChange={(k) => handleAddressChange('state', Array.from(k)[0])}
                                        isInvalid={!!addressErrors.state}
                                        errorMessage={addressErrors.state}
                                        variant="flat"
                                    >
                                        {MEXICAN_STATES.map((state) => (
                                            <SelectItem key={state} value={state}>
                                                {state}
                                            </SelectItem>
                                        ))}
                                    </Select>
                                    <Input
                                        label="Ciudad"
                                        placeholder="Ciudad"
                                        value={addressForm.city}
                                        onValueChange={(v) => handleAddressChange('city', v)}
                                        isInvalid={!!addressErrors.city}
                                        errorMessage={addressErrors.city}
                                        variant="flat"
                                    />
                                    <Input
                                        label="Referencias (Opcional)"
                                        placeholder="Entre calles, color de casa..."
                                        value={addressForm.references}
                                        onValueChange={(v) => handleAddressChange('references', v)}
                                        variant="flat"
                                        className="md:col-span-2"
                                    />
                                </motion_div>
                            )}
                        </CardBody>
                    </Card>

                    {/* 2. SECCIÓN DE PAGO */}
                    <Card shadow="sm" className="bg-background">
                        <CardHeader className="flex gap-3 px-6 pt-6">
                            <div className="p-2 bg-success/10 rounded-lg text-success">
                                <IoCardOutline className="size-6" />
                            </div>
                            <div className="flex flex-col">
                                <p className="text-lg font-bold">Método de Pago</p>
                                <p className="text-small text-default-500">Selecciona cómo deseas pagar</p>
                            </div>
                        </CardHeader>
                        <CardBody className="px-6 pb-6 pt-2">
                            <RadioGroup color="secondary" value={paymentMethod} onValueChange={setPaymentMethod} orientation="horizontal" className="mb-6">
                                <Radio value="cash" className="mr-4">
                                    Efectivo
                                </Radio>
                                <Radio value="card">Tarjeta Débito/Crédito</Radio>
                            </RadioGroup>

                            {paymentMethod === 'card' && (
                                <div className="animate-appearance-in">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-small font-semibold text-default-500">Datos de la tarjeta</span>
                                        <div className="flex gap-2">
                                            {/* Iconos decorativos de tarjetas */}
                                            <div className="w-8 h-5 bg-default-300 rounded"></div>
                                            <div className="w-8 h-5 bg-default-300 rounded"></div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-12 gap-4">
                                        <div className="col-span-12">
                                            <Input
                                                label="Titular de la tarjeta"
                                                placeholder="NOMBRE COMO APARECE"
                                                value={cardForm.cardHolder}
                                                onValueChange={(v) => handleCardChange('cardHolder', v.toUpperCase())}
                                                isInvalid={!!cardErrors.cardHolder}
                                                errorMessage={cardErrors.cardHolder}
                                                variant="flat"
                                                classNames={{ input: 'uppercase' }}
                                            />
                                        </div>
                                        <div className="col-span-12">
                                            <Input
                                                label="Número de tarjeta"
                                                placeholder="0000 0000 0000 0000"
                                                value={cardForm.cardNumber}
                                                onValueChange={(v) => handleCardChange('cardNumber', v)}
                                                isInvalid={!!cardErrors.cardNumber}
                                                errorMessage={cardErrors.cardNumber}
                                                variant="flat"
                                                maxLength={19}
                                            />
                                        </div>
                                        <div className="col-span-6">
                                            <Input
                                                label="Vencimiento"
                                                placeholder="MM/AA"
                                                value={cardForm.expDate}
                                                onValueChange={(v) => handleCardChange('expDate', v)}
                                                isInvalid={!!cardErrors.expDate}
                                                errorMessage={cardErrors.expDate}
                                                variant="flat"
                                                maxLength={5}
                                            />
                                        </div>
                                        <div className="col-span-6">
                                            <Input
                                                label="CVV"
                                                placeholder="123"
                                                type="password"
                                                value={cardForm.cvv}
                                                onValueChange={(v) => handleCardChange('cvv', v)}
                                                isInvalid={!!cardErrors.cvv}
                                                errorMessage={cardErrors.cvv}
                                                variant="flat"
                                                maxLength={4}
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-4 flex items-center gap-2 text-xs text-default-400">
                                        <IoLockClosedOutline />
                                        <span>Sus datos están encriptados y seguros.</span>
                                    </div>
                                </div>
                            )}
                        </CardBody>
                    </Card>
                </div>

                {/* COLUMNA DERECHA: Resumen (Sticky) */}
                <div className="lg:col-span-1 relative">
                    <Card className="sticky top-4 shadow-lg border-none bg-background backdrop-blur-md rounded-2xl overflow-visible">
                        {/* Header más limpio, sin fondo distinto */}
                        <CardHeader className="px-6 pt-6 pb-2">
                            <h2 className="text-xl font-bold tracking-tight">Resumen del Pedido</h2>
                            <span className="ml-2 text-small text-default-500">({cartData.items.length} artículos)</span>
                        </CardHeader>

                        <CardBody className="p-6">
                            {/* ScrollShadow con más espacio */}
                            <ScrollShadow className="max-h-[400px] -mr-2 pr-4">
                                <div className="flex flex-col gap-6">
                                    {cartData.items.map((item) => {
                                        // Lógica de construcción de URL de imagen (Misma que antes)
                                        const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
                                        const imageUrl = item.imageUrl
                                            ? item.imageUrl.startsWith('http')
                                                ? item.imageUrl
                                                : `${baseUrl}${item.imageUrl.startsWith('/') ? '' : '/'}${item.imageUrl}`
                                            : `${baseUrl}/product/image/${item.productId}`

                                        return (
                                            <div key={item.id} className="flex gap-4 group relative">
                                                {/* CONTENEDOR DE IMAGEN MODERNO: Más grande, sin bordes, esquinas redondeadas */}
                                                <div className="shrink-0 h-24 w-24 rounded-xl overflow-hidden bg-default-100 shadow-sm transition-transform relative">
                                                    <Image
                                                        src={imageUrl}
                                                        isZoomed
                                                        alt={item.productName}
                                                        classNames={{
                                                            wrapper: 'w-full h-full',
                                                            img: 'w-full h-full object-cover',
                                                        }}
                                                        // Un fallback visualmente agradable si falla la imagen
                                                        fallbackSrc="https://via.placeholder.com/150/e0e0e0/ffffff?text=IMG"
                                                    />
                                                </div>

                                                {/* Detalles del producto */}
                                                <div className="flex flex-1 flex-col justify-between py-1">
                                                    <div>
                                                        <div className="flex justify-between items-start gap-2">
                                                            <h3 className="font-semibold text-medium line-clamp-2 leading-snug">{item.productName}</h3>
                                                            {/* Precio alineado arriba con el título */}
                                                            <span className="font-bold text-medium whitespace-nowrap">${item.subtotal?.toFixed(2)}</span>
                                                        </div>
                                                        <p className="text-small text-default-500 mt-1">Cantidad: {item.quantity}</p>
                                                    </div>
                                                    {/* Aquí podrías añadir atributos extra como talla o color si los tuvieras */}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </ScrollShadow>

                            <Divider className="my-6 bg-default-200/50" />

                            {/* Sección de Totales con mayor jerarquía */}
                            <div className="flex flex-col gap-3 mb-8">
                                <div className="flex justify-between text-default-500 text-medium">
                                    <span>Subtotal</span>
                                    <span>${cartData.total?.toFixed(2)}</span>
                                </div>
                                {/* Puedes agregar aquí líneas para Envío o Impuestos si aplica */}

                                <div className="flex justify-between items-end mt-2 pt-2 border-t border-default-100">
                                    <span className="text-lg font-bold">Total a pagar</span>
                                    <div className="flex flex-col items-end leading-none">
                                        <span className="text-3xl font-black text-primary tracking-tight">${cartData.total?.toFixed(2)}</span>
                                        <span className="text-tiny text-default-400 mt-1">MXN</span>
                                    </div>
                                </div>
                            </div>

                            <Button
                                color="primary"
                                size="lg"
                                radius="lg"
                                className="w-full font-bold text-medium shadow-lg shadow-primary/30 bg-linear-to-tr from-primary to-primary-600"
                                onPress={handleSubmit}
                                isLoading={isLoading}
                                startContent={!isLoading && <IoCheckmarkCircleOutline className="size-6" />}
                            >
                                Confirmar y Pagar
                            </Button>
                        </CardBody>
                    </Card>
                </div>
            </div>
        </div>
    )
}

// Pequeño wrapper para animar la aparición de formularios
const motion_div = ({ children, className }) => <div className={`${className} transition-all duration-300 ease-in-out`}>{children}</div>

export default CheckoutPage
