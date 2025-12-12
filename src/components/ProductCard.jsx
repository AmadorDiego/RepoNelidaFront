import { Card, CardBody, Button, Chip } from '@heroui/react'
import { IoAddOutline, IoStar, IoStarOutline } from 'react-icons/io5'
import { useNavigate } from 'react-router-dom'

const ProductCard = ({ product, onAddToCart, onViewDetails, userRole = 'CLIENTE' }) => {
    const navigate = useNavigate()
    const imageUrl = product.imageUrl?.startsWith('http')
        ? product.imageUrl
        : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}${product.imageUrl || ''}`

    const handleCardClick = () => {
        if (onViewDetails) {
            onViewDetails(product.id)
        }
    }

    return (
        <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 bg-background" radius="lg" isPressable onPress={handleCardClick}>
            <CardBody className="p-0 overflow-hidden">
                {/* Image Container */}
                <div className="relative w-full h-64 bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    {product.imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            onError={(e) => {
                                e.target.style.display = 'none'
                                e.target.nextSibling.style.display = 'flex'
                            }}
                        />
                    ) : null}
                    <div
                        className="absolute inset-0 bg-linear-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 flex items-center justify-center"
                        style={{ display: product.imageUrl ? 'none' : 'flex' }}
                    >
                        <span className="text-4xl">📚</span>
                    </div>

                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-2">
                        {product.quantity > 0 && product.quantity < 5 && (
                            <Chip size="sm" color="warning" variant="flat">
                                Últimas unidades
                            </Chip>
                        )}
                    </div>
                </div>

                {/* Content */}
                <div className="p-4">
                    {/* Category */}
                    {product.categoryName && <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{product.categoryName}</p>}

                    {/* Title */}
                    <h3 className="font-semibold text-sm line-clamp-2 mb-2 min-h-10 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {product.name}
                    </h3>

                    {/* Author */}
                    {product.author && <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Por: {product.author}</p>}

                    {/* Rating (simulado) */}
                    <div className="flex items-center gap-1 mb-3">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <IoStar key={star} className={`size-3 ${star <= 4 ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`} />
                        ))}
                        <span className="text-xs text-gray-500 ml-1">(24)</span>
                    </div>

                    {/* Price */}
                    <div className="flex items-baseline gap-2 mb-3">
                        <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">${product.price?.toFixed(2)}</span>
                        {product.originalPrice && product.originalPrice > product.price && (
                            <>
                                <span className="text-sm text-gray-400 line-through">${product.originalPrice?.toFixed(2)}</span>
                                <Chip size="sm" color="success" variant="flat">
                                    -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                                </Chip>
                            </>
                        )}
                    </div>

                    {/* Stock */}
                    <div className="flex items-center justify-between">
                        {product.quantity > 0 ? (
                            <span className="text-xs text-green-600 dark:text-green-400 font-medium">✓ En stock ({product.quantity} disponibles)</span>
                        ) : (
                            <span className="text-xs text-red-600 dark:text-red-400 font-medium">Agotado</span>
                        )}
                    </div>

                    {/* Add to Cart Button - Mobile */}
                    {userRole === 'CLIENTE' && (
                        <Button
                            color="primary"
                            size="sm"
                            radius="sm"
                            className="w-full mt-3 md:hidden font-semibold"
                            startContent={<IoAddOutline className="size-4" />}
                            onPress={(e) => {
                                e.stopPropagation()
                                onAddToCart?.(product)
                            }}
                        >
                            Agregar al carrito
                        </Button>
                    )}
                </div>
            </CardBody>
        </Card>
    )
}

export default ProductCard
