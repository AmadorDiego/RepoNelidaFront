import { Drawer, DrawerContent, DrawerHeader, DrawerBody, DrawerFooter, Button, Chip, Spinner, Divider } from '@heroui/react'
import { useState, useEffect } from 'react'
import {
    IoCloseOutline,
    IoCartOutline,
    IoAddOutline,
    IoRemoveOutline,
    IoStar,
    IoStarOutline,
    IoBookOutline,
    IoPersonOutline,
    IoPricetagOutline,
    IoCubeOutline,
} from 'react-icons/io5'
import { getProduct } from '../service/product'
import { addToCart } from '../service/cart'
import { addToast } from '@heroui/react'
import { getToastConfig } from '../utils/configs'
import { IoCheckmarkCircleOutline } from 'react-icons/io5'

const ProductDetailDrawer = ({ isOpen, onClose, productId, onAddToCartSuccess }) => {
    const [product, setProduct] = useState(null)
    const [quantity, setQuantity] = useState(1)
    const [isLoading, setIsLoading] = useState(false)
    const [isFetching, setIsFetching] = useState(false)

    useEffect(() => {
        if (isOpen && productId) {
            fetchProduct()
        } else {
            setProduct(null)
            setQuantity(1)
        }
    }, [isOpen, productId])

    const fetchProduct = async () => {
        try {
            setIsFetching(true)
            const response = await getProduct(productId)
            setProduct(response.result)
        } catch (error) {
            addToast({
                title: 'Error',
                description: 'No se pudo cargar la información del producto',
                color: 'danger',
                icon: <IoCloseOutline className="size-6" />,
            })
            onClose()
        } finally {
            setIsFetching(false)
        }
    }

    const handleAddToCart = async () => {
        if (!product || quantity < 1 || quantity > product.quantity) {
            addToast({
                title: 'Cantidad inválida',
                description: `La cantidad debe estar entre 1 y ${product.quantity}`,
                color: 'danger',
                icon: <IoCloseOutline className="size-6" />,
            })
            return
        }

        try {
            setIsLoading(true)
            await addToCart({
                productId: product.id,
                quantity: quantity,
            })
            addToast({
                title: 'Producto agregado al carrito',
                description: `${product.name} ha sido agregado exitosamente`,
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            onAddToCartSuccess?.()
            onClose()
        } catch (error) {
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({
                title: error.response?.data?.title || 'Error',
                description: error.response?.data?.description || 'Ocurrió un error al agregar al carrito',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
        } finally {
            setIsLoading(false)
        }
    }

    const imageUrl = product?.imageUrl?.startsWith('http')
        ? product.imageUrl
        : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}${product?.imageUrl || ''}`

    return (
        <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="md" hideCloseButton className="bg-background">
            <DrawerContent>
                <DrawerHeader className="flex flex-col gap-1 px-6 pt-6 pb-4">
                    <div className="flex justify-between items-center w-full">
                        <h2 className="text-2xl font-medium">Detalles del Producto</h2>
                        <Button isIconOnly variant="light" onPress={onClose} className="bg-transparent">
                            <IoCloseOutline className="size-6" />
                        </Button>
                    </div>
                </DrawerHeader>
                <DrawerBody className="px-6 py-6">
                    {isFetching ? (
                        <div className="flex justify-center items-center py-20">
                            <Spinner size="lg" />
                        </div>
                    ) : product ? (
                        <div className="flex flex-col gap-6">
                            {/* Image */}
                            <div className="w-full h-96 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                                {product.imageUrl ? (
                                    <img
                                        src={imageUrl}
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.style.display = 'none'
                                            e.target.nextSibling.style.display = 'flex'
                                        }}
                                    />
                                ) : null}
                                <div
                                    className="w-full h-full bg-linear-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 flex items-center justify-center"
                                    style={{ display: product.imageUrl ? 'none' : 'flex' }}
                                >
                                    <span className="text-8xl">📚</span>
                                </div>
                            </div>

                            {/* Basic Info */}
                            <div>
                                {product.categoryName && (
                                    <Chip size="sm" variant="flat" color="primary" className="mb-2">
                                        {product.categoryName}
                                    </Chip>
                                )}
                                <h3 className="text-3xl font-bold mb-2">{product.name}</h3>

                                {/* Rating */}
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <IoStar key={star} className={`size-5 ${star <= 4 ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`} />
                                        ))}
                                    </div>
                                    <span className="text-sm text-gray-500">(24 reseñas)</span>
                                </div>

                                {/* Price */}
                                <div className="flex items-baseline gap-3 mb-4">
                                    <span className="text-4xl font-bold text-primary-600 dark:text-primary-400">${product.price?.toFixed(2)}</span>
                                    {product.originalPrice && product.originalPrice > product.price && (
                                        <>
                                            <span className="text-xl text-gray-400 line-through">${product.originalPrice?.toFixed(2)}</span>
                                            <Chip size="sm" color="success" variant="flat">
                                                -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                                            </Chip>
                                        </>
                                    )}
                                </div>

                                {/* Stock */}
                                {product.quantity > 0 ? (
                                    <Chip size="md" color="success" variant="flat" startContent={<IoCheckmarkCircleOutline className="size-4" />}>
                                        En stock ({product.quantity} disponibles)
                                    </Chip>
                                ) : (
                                    <Chip size="md" color="danger" variant="flat">
                                        Agotado
                                    </Chip>
                                )}
                            </div>

                            <Divider />

                            {/* Product Details */}
                            <div className="flex flex-col gap-4">
                                <h4 className="text-xl font-semibold">Detalles del Producto</h4>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {product.author && (
                                        <div className="flex items-center gap-3">
                                            <IoPersonOutline className="size-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-500">Autor</p>
                                                <p className="font-semibold">{product.author}</p>
                                            </div>
                                        </div>
                                    )}

                                    {product.publisher && (
                                        <div className="flex items-center gap-3">
                                            <IoBookOutline className="size-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-500">Editorial</p>
                                                <p className="font-semibold">{product.publisher}</p>
                                            </div>
                                        </div>
                                    )}

                                    {product.pageCount && (
                                        <div className="flex items-center gap-3">
                                            <IoBookOutline className="size-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-500">Páginas</p>
                                                <p className="font-semibold">{product.pageCount}</p>
                                            </div>
                                        </div>
                                    )}

                                    {product.categoryName && (
                                        <div className="flex items-center gap-3">
                                            <IoCubeOutline className="size-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-500">Categoría</p>
                                                <p className="font-semibold">{product.categoryName}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Synopsis */}
                            {product.synopsis && (
                                <>
                                    <Divider />
                                    <div>
                                        <h4 className="text-xl font-semibold mb-3">Sinopsis</h4>
                                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">{product.synopsis}</p>
                                    </div>
                                </>
                            )}

                            {/* Quantity Selector */}
                            {product.quantity > 0 && (
                                <>
                                    <Divider />
                                    <div>
                                        <h4 className="text-xl font-semibold mb-3">Cantidad</h4>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2 border border-gray-300 dark:border-gray-600 rounded-lg">
                                                <Button
                                                    isIconOnly
                                                    variant="light"
                                                    size="sm"
                                                    isDisabled={quantity <= 1}
                                                    onPress={() => setQuantity(Math.max(1, quantity - 1))}
                                                >
                                                    <IoRemoveOutline className="size-4" />
                                                </Button>
                                                <span className="px-4 py-2 font-semibold min-w-12 text-center">{quantity}</span>
                                                <Button
                                                    isIconOnly
                                                    variant="light"
                                                    size="sm"
                                                    isDisabled={quantity >= product.quantity}
                                                    onPress={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                                                >
                                                    <IoAddOutline className="size-4" />
                                                </Button>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Subtotal</p>
                                                <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                                                    ${(product.price * quantity).toFixed(2)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : null}
                </DrawerBody>
                {product && product.quantity > 0 && (
                    <DrawerFooter className="px-6 pb-6">
                        <div className="flex gap-3 w-full">
                            <Button
                                color="primary"
                                size="lg"
                                className="flex-1 font-semibold"
                                startContent={isLoading ? <Spinner size="sm" color="white" /> : <IoCartOutline className="size-5" />}
                                onPress={handleAddToCart}
                                isDisabled={isLoading || quantity < 1}
                            >
                                {isLoading ? 'Agregando...' : 'Agregar al Carrito'}
                            </Button>
                        </div>
                    </DrawerFooter>
                )}
            </DrawerContent>
        </Drawer>
    )
}

export default ProductDetailDrawer
