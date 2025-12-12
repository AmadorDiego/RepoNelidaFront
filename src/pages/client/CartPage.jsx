import {
    Spinner,
    Card,
    CardBody,
    Button,
    ScrollShadow,
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerBody,
    DrawerFooter,
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    useDisclosure,
    addToast,
    Image,
    Divider,
    Chip,
} from '@heroui/react'
import { useState } from 'react'
import useSWR from 'swr'
import {
    IoTrashOutline,
    IoCheckmarkCircleOutline,
    IoCartOutline,
    IoPricetagOutline,
    IoArrowForwardOutline,
    IoAlertCircleOutline,
    IoCloseOutline,
} from 'react-icons/io5'
import { apiFetcher } from '../../service/config/apiFetcher'
import { getToastConfig } from '../../utils/configs'
import Input from '../../components/Input'
import { updateCart, clearCart } from '../../service/cart'
import { useNavigate } from 'react-router-dom'
import { getProductImageUrl } from '../../service/product'

const CartPage = () => {
    const navigate = useNavigate()
    const { isOpen: isDrawerOpen, onOpen: onDrawerOpen, onClose: onDrawerClose } = useDisclosure()
    const { isOpen: isModalOpen, onOpen: onModalOpen, onClose: onModalClose } = useDisclosure()
    const [isLoading, setIsLoading] = useState(false)
    const [editingItem, setEditingItem] = useState(null)
    const [newQuantity, setNewQuantity] = useState('')

    const swrKey = '/cart/read'
    const { data: message, error, isLoading: swrLoading, mutate: mutateCart } = useSWR(swrKey, apiFetcher)

    // --- HANDLERS (Sin cambios) ---
    const handleOpenEdit = (item) => {
        setEditingItem(item)
        setNewQuantity(item.quantity.toString())
        onDrawerOpen()
    }

    const handleOpenClear = () => onModalOpen()

    const handleUpdateQuantity = async () => {
        if (!editingItem || !newQuantity || parseInt(newQuantity) < 0) return
        try {
            setIsLoading(true)
            const qty = parseInt(newQuantity)
            await updateCart({ productId: editingItem.productId, newQuantity: qty })
            addToast({
                title: qty === 0 ? 'Producto eliminado' : 'Cantidad actualizada',
                description: qty === 0 ? 'El producto se eliminó del carrito' : 'El carrito se actualizó correctamente',
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            onDrawerClose()
            setEditingItem(null)
            mutateCart()
        } catch (error) {
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({ title: 'Error', description: error.response?.data?.description, color: toastConfig.color, icon: toastConfig.icon })
        } finally {
            setIsLoading(false)
        }
    }

    const handleClearCart = async () => {
        try {
            setIsLoading(true)
            await clearCart()
            addToast({ title: 'Carrito vaciado', color: 'success', icon: <IoCheckmarkCircleOutline className="size-6" /> })
            onModalClose()
            mutateCart()
        } catch (error) {
            addToast({ title: 'Error', description: 'No se pudo vaciar el carrito', color: 'danger', icon: <IoAlertCircleOutline /> })
        } finally {
            setIsLoading(false)
        }
    }

    if (error) return <div className="p-8 text-center text-default-500">Error al cargar el carrito.</div>

    const cartData = message?.result
    const items = cartData?.items || []
    const total = cartData?.total || 0

    if (swrLoading && !cartData) {
        return (
            <div className="h-screen flex items-center justify-center">
                <Spinner size="lg" color="primary" />
            </div>
        )
    }

    return (
        <div className="w-full min-h-[calc(100vh-80px)] px-[4%] sm:px-[8%] py-8">
            {/* Header del Carrito */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Mi Carrito</h1>
                    <p className="text-default-500 mt-2">
                        {items.length === 0 ? 'No tienes productos' : `Tienes ${items.length} productos listos para comprar`}
                    </p>
                </div>
                {items.length > 0 && (
                    <Button color="danger" variant="light" radius="sm" startContent={<IoTrashOutline className="size-5" />} onPress={handleOpenClear}>
                        Vaciar todo
                    </Button>
                )}
            </div>

            {items.length > 0 ? (
                // ESTRUCTURA GRID (Igual que CheckoutPage)
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* COLUMNA IZQUIERDA: LISTA DE PRODUCTOS (Ocupa 8 de 12 columnas) */}
                    <div className="lg:col-span-8 flex flex-col gap-6">
                        {items.map((item) => {
                            const imageUrl = item.imageUrl
                                ? item.imageUrl.startsWith('http')
                                    ? item.imageUrl
                                    : getProductImageUrl(item.productId)
                                : 'https://via.placeholder.com/300x400'
                            return (
                                <div
                                    key={item.id}
                                    // Tarjeta principal: Flex horizontal en desktop, vertical en móvil. Sin gap.
                                    className="group flex flex-col sm:flex-row bg-background rounded-xl shadow-sm border border-default-200 overflow-hidden hover:border-primary/50 transition-all"
                                >
                                    {/* --- SECCIÓN DE IMAGEN DESTACADA --- */}
                                    {/* - Móvil: Ancho completo, altura fija (h-64).
                                        - Desktop (sm:): Ancho fijo grande (w-56), altura automática para llenar la tarjeta.
                                        - relative + absolute inset-0: Para que la imagen llene el contenedor perfectamente.
                                    */}
                                    <div className="shrink-0 relative w-full h-64 sm:w-50 sm:h-auto">
                                        <Image
                                            alt={item.productName}
                                            // object-cover es clave aquí para que la imagen llene el espacio sin deformarse
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            src={imageUrl}
                                            // radius="none" es importante para que la imagen toque los bordes de la tarjeta
                                            radius="none"
                                            // Wrapper absoluto para llenar el div contenedor
                                            classNames={{ wrapper: 'absolute inset-0 w-full h-full' }}
                                        />
                                        {/* Overlay sutil para dar profundidad */}
                                    </div>

                                    {/* --- SECCIÓN DE INFORMACIÓN --- */}
                                    {/* Padding generoso (p-6) para separar el texto de los bordes */}
                                    <div className="flex flex-col flex-1 justify-between p-5 sm:p-6 bg-background/50 backdrop-blur-sm">
                                        <div>
                                            <div className="flex justify-between items-start gap-4">
                                                <h3 className="font-bold text-xl line-clamp-2 text-foreground">{item.productName}</h3>
                                                <p className="font-bold text-xl text-primary whitespace-nowrap">${item.subtotal?.toFixed(2)}</p>
                                            </div>
                                            <p className="text-default-500 text-sm mt-2 font-medium">Unitario: ${item.unitPrice?.toFixed(2)}</p>
                                        </div>

                                        <div className="flex items-center justify-between mt-6 pt-4 border-t border-default-100/50">
                                            {/* Chip de cantidad */}
                                            <Chip variant="faded" size="md" radius="sm" classNames={{ content: 'font-semibold text-default-700' }}>
                                                Cant: {item.quantity}
                                            </Chip>

                                            {/* Botón de editar */}
                                            <Button
                                                size="sm"
                                                variant="flat"
                                                radius="sm"
                                                color="primary"
                                                className="font-medium"
                                                startContent={<IoPricetagOutline className="size-4" />}
                                                onPress={() => handleOpenEdit(item)}
                                            >
                                                Editar cantidad
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    {/* COLUMNA DERECHA: RESUMEN STICKY (Ocupa 4 de 12 columnas) */}
                    {/* Mantiene el estilo "Glassmorphism" de tu Header */}
                    <div className="lg:col-span-4 relative">
                        <div className="sticky top-24">
                            <Card
                                shadow="sm"
                                radius="lg"
                                // Estilos copiados de tu Header:
                                className="bg-background border-default-200/50"
                            >
                                <CardBody className="p-6 flex flex-col gap-6">
                                    <h2 className="text-xl font-bold">Resumen del pedido</h2>

                                    <div className="flex flex-col gap-4 py-4 border-y border-default-200/50">
                                        <div className="flex justify-between text-default-500">
                                            <span>Subtotal ({items.length} productos)</span>
                                            <span className="font-medium text-foreground">${total?.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-default-500">
                                            <span>Envío</span>
                                            <span className="text-success font-medium">Gratis</span>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-end">
                                        <div>
                                            <span className="text-lg font-bold block">Total</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-3xl font-black text-primary">${total?.toFixed(2)}</span>
                                            <p className="text-tiny text-default-400">MXN</p>
                                        </div>
                                    </div>

                                    <Button
                                        color="primary"
                                        size="lg"
                                        radius="sm"
                                        className="w-full font-bold shadow-lg shadow-primary/20 bg-linear-to-tr from-primary to-primary-600"
                                        onPress={() => navigate('/Checkout')}
                                        startContent={<IoArrowForwardOutline className="size-6" />}
                                    >
                                        Proceder al Pago
                                    </Button>

                                    <div className="flex justify-center items-center gap-2 text-tiny text-default-400">
                                        <IoCheckmarkCircleOutline />
                                        <span>Transacción Segura</span>
                                    </div>
                                </CardBody>
                            </Card>
                        </div>
                    </div>
                </div>
            ) : (
                // ESTADO VACÍO
                <div className="flex flex-col items-center justify-center h-[50vh] gap-6 animate-appearance-in">
                    <div className="bg-default-100 p-8 rounded-full border-4 border-default-50">
                        <IoCartOutline className="size-20 text-default-300" />
                    </div>
                    <div className="text-center max-w-md">
                        <h2 className="text-3xl font-bold text-default-800">Tu carrito está vacío</h2>
                        <p className="text-default-500 mt-3 text-lg">
                            Parece que aún no has añadido nada. ¡Explora nuestro catálogo y encuentra algo increíble!
                        </p>
                    </div>
                    <Button color="primary" size="lg" radius="sm" className="font-semibold px-8 mt-4" onPress={() => navigate('/Products')}>
                        Ver Productos
                    </Button>
                </div>
            )}

            {/* --- DRAWERS Y MODALS (Sin cambios visuales mayores, solo funcionales) --- */}
            <Drawer isOpen={isDrawerOpen} onClose={onDrawerClose} placement="right" size="md" backdrop="blur" className="bg-background">
                <DrawerContent>
                    <DrawerHeader className="border-b border-default-100 px-6 py-5 bg-background/80 backdrop-blur-md z-10">
                        <div className="flex justify-between items-center w-full">
                            <div>
                                <h2 className="text-xl font-bold">Modificar cantidad</h2>
                            </div>
                            <Button isIconOnly variant="light" onPress={onDrawerClose} radius="full" size="sm">
                                <IoCloseOutline className="size-6" />
                            </Button>
                        </div>
                    </DrawerHeader>
                    <DrawerBody className="px-6 py-8">
                        {editingItem && (
                            <div className="flex flex-col gap-8">
                                {/* Preview del producto en el Drawer */}
                                <div className="flex gap-4 rounded-xl">
                                    <Image
                                        src={
                                            editingItem.imageUrl
                                                ? editingItem.imageUrl.startsWith('http')
                                                    ? editingItem.imageUrl
                                                    : getProductImageUrl(editingItem.productId)
                                                : 'https://via.placeholder.com/150'
                                        }
                                        className="w-24 h-24 object-cover rounded-lg shadow-sm"
                                    />
                                    <div className="flex flex-col justify-center">
                                        <p className="font-bold text-lg line-clamp-2">{editingItem.productName}</p>
                                        <p className="text-sm text-primary font-semibold mt-1">${editingItem.unitPrice?.toFixed(2)} / ud</p>
                                    </div>
                                </div>

                                <Input
                                    label="Cantidad deseada"
                                    placeholder="Ej: 0 para eliminar"
                                    value={newQuantity}
                                    onValueChange={setNewQuantity}
                                    type="number"
                                    min="0"
                                    variant="flat"
                                    description={
                                        <span className="text-default-400">
                                            Ingrese <b>0</b> para eliminar el producto del carrito.
                                        </span>
                                    }
                                    startContent={<IoPricetagOutline className="text-default-400" />}
                                />
                            </div>
                        )}
                    </DrawerBody>
                    <DrawerFooter className="border-t border-default-100 px-6 py-4 bg-default-50">
                        <Button color="danger" variant="light" onPress={onDrawerClose} radius="sm" size="lg">
                            Cancelar
                        </Button>
                        <Button color="primary" onPress={handleUpdateQuantity} isLoading={isLoading} radius="sm" size="lg" className="font-semibold">
                            Confirmar cambio
                        </Button>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>

            <Modal isOpen={isModalOpen} onClose={onModalClose} placement="center" backdrop="blur">
                <ModalContent>
                    <ModalHeader className="text-xl font-bold">¿Vaciar carrito?</ModalHeader>
                    <ModalBody>
                        <p className="text-default-600 text-lg">
                            Estás a punto de eliminar los <b>{items.length} productos</b> de tu carrito. Esta acción no se puede deshacer.
                        </p>
                    </ModalBody>
                    <ModalFooter>
                        <Button color="default" variant="light" onPress={onModalClose} radius="sm">
                            Cancelar
                        </Button>
                        <Button color="danger" onPress={handleClearCart} isLoading={isLoading} radius="sm" startContent={<IoTrashOutline />}>
                            Sí, vaciar todo
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </div>
    )
}

export default CartPage
