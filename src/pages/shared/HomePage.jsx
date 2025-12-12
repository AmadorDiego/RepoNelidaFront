import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardBody, Button, Spinner, Chip, addToast, useDisclosure } from '@heroui/react'
import useSWR from 'swr'
import { IoArrowForwardOutline, IoFlashOutline, IoStarOutline, IoTrendingUpOutline, IoCheckmarkCircleOutline, IoCloseOutline } from 'react-icons/io5'
import { apiFetcher } from '../../service/config/apiFetcher'
import ProductCard from '../../components/ProductCard'
import ProductDetailDrawer from '../../components/ProductDetailDrawer'
import { useAuth } from '../../contexts/AuthContext'
import { useCart } from '../../contexts/CartContext'
import { addToCart } from '../../service/cart'
import { getToastConfig } from '../../utils/configs'

const HomePage = () => {
    const navigate = useNavigate()
    const { userRole } = useAuth()
    const { isOpen: isDetailOpen, onOpen: onDetailOpen, onClose: onDetailClose } = useDisclosure()
    const [selectedProductId, setSelectedProductId] = useState(null)
    const { mutateCart } = useCart()

    // Obtener categorías activas
    const { data: categoriesData } = useSWR('/category/readActive?page=0&size=100', apiFetcher)
    const categories = categoriesData?.result?.content || []

    const handleAddToCart = async (product) => {
        try {
            await addToCart({
                productId: product.id,
                quantity: 1,
            })
            addToast({
                title: 'Producto agregado al carrito',
                description: `${product.name} ha sido agregado exitosamente`,
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            mutateCart?.()
        } catch (error) {
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({
                title: error.response?.data?.title || 'Error',
                description: error.response?.data?.description || 'Ocurrió un error al agregar al carrito',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
        }
    }

    const handleViewDetails = (productId) => {
        setSelectedProductId(productId)
        onDetailOpen()
    }
    const [currentBanner, setCurrentBanner] = useState(0)

    // Obtener productos destacados
    const { data: featuredData, isLoading: featuredLoading } = useSWR('/product/readActive?page=0&size=8&sort=name,asc', apiFetcher)

    // Obtener productos más vendidos (simulado)
    const { data: bestSellersData } = useSWR('/product/readActive?page=0&size=8&sort=price,desc', apiFetcher)

    // Banners de promoción
    const banners = [
        {
            title: 'Nuevos Lanzamientos',
            subtitle: 'Descubre los mangas más recientes',
            image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=1200',
            // Shonen Style: Naranja a Rojo (Energía y Acción)
            // Coincide con tu color Primary
            color: 'from-orange-500 to-red-600',
        },
        {
            title: 'Ofertas Especiales',
            subtitle: 'Hasta 50% de descuento en selección',
            image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200',
            // Kaiju Style: Verde Esmeralda a Verde Bosque (Vibrante y Tóxico)
            // Coincide con tu color Secondary
            color: 'from-green-500 to-emerald-700',
        },
        {
            title: 'Colecciones Exclusivas',
            subtitle: 'Ediciones limitadas disponibles',
            image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=1200',
            // Seinen/Mystery Style: Violeta a Índigo Profundo (Misterio y Premium)
            // Evoca la estética de mangas oscuros o ediciones de lujo
            color: 'from-violet-600 to-indigo-900',
        },
    ]

    // Iconos por categoría (mapeo simple)
    const getCategoryIcon = (categoryName) => {
        const name = categoryName?.toLowerCase() || ''
        if (name.includes('shonen')) return '⚔️'
        if (name.includes('shojo')) return '💖'
        if (name.includes('seinen')) return '🎯'
        if (name.includes('josei')) return '🌸'
        if (name.includes('kodomo')) return '🌟'
        if (name.includes('yaoi') || name.includes('bl')) return '💙'
        return '📚'
    }

    const getCategoryColor = (index) => {
        const colors = [
            'bg-blue-100 dark:bg-blue-900',
            'bg-pink-100 dark:bg-pink-900',
            'bg-purple-100 dark:bg-purple-900',
            'bg-rose-100 dark:bg-rose-900',
            'bg-yellow-100 dark:bg-yellow-900',
            'bg-indigo-100 dark:bg-indigo-900',
            'bg-green-100 dark:bg-green-900',
            'bg-orange-100 dark:bg-orange-900',
        ]
        return colors[index % colors.length]
    }

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentBanner((prev) => (prev + 1) % banners.length)
        }, 5000)
        return () => clearInterval(interval)
    }, [])

    const featuredProducts = featuredData?.result?.content || []
    const bestSellers = bestSellersData?.result?.content || []

    return (
        <div className="w-full min-h-screen bg-primary-50">
            {/* Hero Banner Carousel */}
            <section className="relative w-full h-[400px] md:h-[500px] overflow-hidden">
                {banners.map((banner, index) => (
                    <div key={index} className={`absolute inset-0 transition-opacity duration-1000 ${index === currentBanner ? 'opacity-100' : 'opacity-0'}`}>
                        <div className={`w-full h-full bg-linear-to-r ${banner.color} flex items-center justify-center relative`}>
                            <div className="absolute inset-0 bg-black/20" />
                            <div className="relative z-10 text-center text-white px-4 max-w-3xl">
                                <h1 className="text-4xl md:text-6xl font-bold mb-4">{banner.title}</h1>
                                <p className="text-xl md:text-2xl mb-8">{banner.subtitle}</p>
                                <Button
                                    color="default"
                                    size="lg"
                                    radius="sm"
                                    className="font-semibold text-primary"
                                    endContent={<IoArrowForwardOutline className="size-5" />}
                                    onPress={() => navigate('/Products')}
                                >
                                    Explorar ahora
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
                {/* Banner Indicators */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-20">
                    {banners.map((_, index) => (
                        <button
                            key={index}
                            className={`w-2 h-2 rounded-full transition-all ${index === currentBanner ? 'bg-white w-8' : 'bg-white/50 hover:bg-white/75'}`}
                            onClick={() => setCurrentBanner(index)}
                        />
                    ))}
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Categories Section */}
                <section className="mb-12">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl md:text-3xl font-bold">Categorías populares</h2>
                        <Button variant="light" endContent={<IoArrowForwardOutline className="size-4" />} onPress={() => navigate('/Products')}>
                            Ver todas
                        </Button>
                    </div>
                    {categories.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {categories.slice(0, 6).map((category, index) => (
                                <Card
                                    key={category.id}
                                    isPressable
                                    className="hover:shadow-lg transition-shadow bg-background"
                                    onPress={() => navigate(`/Products?category=${encodeURIComponent(category.name)}`)}
                                >
                                    <CardBody className="p-6 text-center">
                                        <div
                                            className={`w-16 h-16 ${getCategoryColor(index)} rounded-full flex items-center justify-center text-3xl mx-auto mb-3`}
                                        >
                                            {getCategoryIcon(category.name)}
                                        </div>
                                        <p className="font-semibold">{category.name}</p>
                                    </CardBody>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">No hay categorías disponibles</div>
                    )}
                </section>

                {/* Best Sellers */}
                <section className="mb-12">
                    <div className="flex items-center gap-2 mb-6">
                        <h2 className="text-2xl md:text-3xl font-bold">Más vendidos</h2>
                        <Button>Ver todos</Button>
                    </div>
                    {bestSellers.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {bestSellers.slice(0, 8).map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    userRole={userRole}
                                    onAddToCart={handleAddToCart}
                                    onViewDetails={handleViewDetails}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">No hay productos disponibles</div>
                    )}
                </section>

                {/* Featured Products */}
                <section className="mb-12">
                    <div className="flex items-center gap-2 mb-6">
                        <h2 className="text-2xl md:text-3xl font-bold">Productos destacados</h2>
                    </div>
                    {featuredLoading ? (
                        <div className="flex justify-center py-12">
                            <Spinner size="lg" />
                        </div>
                    ) : featuredProducts.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {featuredProducts.slice(0, 8).map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    userRole={userRole}
                                    onAddToCart={handleAddToCart}
                                    onViewDetails={handleViewDetails}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">No hay productos disponibles</div>
                    )}
                    <div className="text-center mt-8">
                        <Button
                            color="primary"
                            variant="ghost"
                            size="lg"
                            endContent={<IoArrowForwardOutline className="size-5" />}
                            onPress={() => navigate('/Products')}
                        >
                            Ver todos los productos
                        </Button>
                    </div>
                </section>

                {/* Promotional Banner */}
                <section className="mb-12">
                    <Card className="bg-linear-to-r from-primary-500 to-primary-700 text-background">
                        <CardBody className="p-8 md:p-12">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="flex-1">
                                    <h3 className="text-3xl md:text-4xl font-bold mb-4">Envío Gratis en compras mayores a $500</h3>
                                    <p className="text-lg text-primary-100 mb-6">Aprovecha esta oferta limitada. Válido hasta fin de mes.</p>
                                    <Button
                                        color="default"
                                        size="lg"
                                        radius="sm"
                                        className="font-semibold text-primary-600"
                                        endContent={<IoArrowForwardOutline className="size-5" />}
                                        onPress={() => navigate('/Products')}
                                    >
                                        Comprar ahora
                                    </Button>
                                </div>
                                <div className="text-6xl md:text-8xl">🚚</div>
                            </div>
                        </CardBody>
                    </Card>
                </section>
            </div>

            {/* Product Detail Drawer */}
            <ProductDetailDrawer isOpen={isDetailOpen} onClose={onDetailClose} productId={selectedProductId} onAddToCartSuccess={() => mutateCart?.()} />
        </div>
    )
}

export default HomePage
