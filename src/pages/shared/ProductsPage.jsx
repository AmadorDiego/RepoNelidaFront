import {
    Pagination,
    Spinner,
    Button,
    ScrollShadow,
    ButtonGroup,
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerBody,
    DrawerFooter,
    useDisclosure,
    addToast,
    Chip,
    Select,
    SelectItem,
    Divider,
    Card,
    CardBody,
    Image,
} from '@heroui/react'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import useSWR from 'swr'
import {
    IoCheckmarkCircleOutline,
    IoCloseOutline,
    IoCartOutline,
    IoGridOutline,
    IoListOutline,
    IoCubeOutline,
    IoSearchOutline,
    IoBagAddOutline,
} from 'react-icons/io5'
import { apiFetcher } from '../../service/config/apiFetcher'
import { getToastConfig } from '../../utils/configs'
import ProductCard from '../../components/ProductCard'
import ProductDetailDrawer from '../../components/ProductDetailDrawer'
import { useBreakpoint } from '../../hooks/useBreakpoint'
import { addToCart } from '../../service/cart'
import { useAuth } from '../../contexts/AuthContext'
import { useCart } from '../../contexts/CartContext'
import Input from '../../components/Input' // Asegúrate de que este path sea correcto

const ProductsPage = () => {
    const breakpoint = useBreakpoint(1024)
    const { userRole } = useAuth()
    const { mutateCart } = useCart()
    const [searchParams, setSearchParams] = useSearchParams()

    // Estados
    const [page, setPage] = useState(1)
    const [rowsPerPage, setRowsPerPage] = useState(12)
    const [sortOption, setSortOption] = useState({ value: 'name', label: 'Nombre' })
    const [searchValue, setSearchValue] = useState(searchParams.get('search') || '')
    const [viewMode, setViewMode] = useState('grid')
    const [selectedProduct, setSelectedProduct] = useState(null)
    const [selectedProductId, setSelectedProductId] = useState(null)
    const [quantity, setQuantity] = useState('1')
    const [isLoading, setIsLoading] = useState(false)

    // Controles de UI
    const { isOpen: isDrawerOpen, onOpen: onDrawerOpen, onClose: onDrawerClose } = useDisclosure()
    const { isOpen: isDetailOpen, onOpen: onDetailOpen, onClose: onDetailClose } = useDisclosure()

    const sortOptions = [
        { label: 'Nombre A-Z', value: 'name,asc' },
        { label: 'Nombre Z-A', value: 'name,desc' },
        { label: 'Precio: Menor a Mayor', value: 'price,asc' },
        { label: 'Precio: Mayor a Menor', value: 'price,desc' },
        { label: 'Autor A-Z', value: 'author,asc' },
    ]

    useEffect(() => {
        const search = searchParams.get('search')
        if (search) setSearchValue(search)
    }, [searchParams])

    // SWR Config
    const sortDirection = sortOption.value.includes('asc') ? 'asc' : 'desc'
    const sortField = sortOption.value.split(',')[0]
    const swrKey = `/product/readActive?page=${page - 1}&size=${rowsPerPage}&sort=${sortField},${sortDirection}${searchValue ? `&name=${encodeURIComponent(searchValue)}` : ''}`

    const { data: message, error, isLoading: swrLoading, mutate: mutateProducts } = useSWR(swrKey, apiFetcher, { keepPreviousData: true })

    useEffect(() => {
        setPage(1)
    }, [searchValue, rowsPerPage, sortOption])

    // Handlers
    const handleOpenAddToCart = (product) => {
        setSelectedProduct(product)
        setQuantity('1')
        onDrawerOpen()
    }

    const handleViewDetails = (productId) => {
        setSelectedProductId(productId)
        onDetailOpen()
    }

    const handleAddToCart = async () => {
        if (!selectedProduct || !quantity || parseInt(quantity) < 1) return

        try {
            setIsLoading(true)
            await addToCart({
                productId: selectedProduct.id,
                quantity: parseInt(quantity),
            })
            addToast({
                title: 'Agregado al carrito',
                description: 'Producto agregado exitosamente',
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            mutateCart?.()
            onDrawerClose()
            setSelectedProduct(null)
        } catch (error) {
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({
                title: 'Error',
                description: error.response?.data?.description || 'Error al agregar al carrito',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
        } finally {
            setIsLoading(false)
        }
    }

    if (error)
        return (
            <div className="w-full h-full flex items-center justify-center p-10">
                <p className="text-danger">Error al cargar productos.</p>
            </div>
        )

    const pageResult = message?.result
    const pageInfo = pageResult?.page
    const totalPages = pageInfo?.totalPages ?? 0
    const products = pageResult?.content ?? []

    return (
        <>
            <div className="w-full min-h-screen bg-transparent flex flex-col">
                {/* --- HEADER SECTION --- */}
                {/* CONTENEDOR GENERAL - FARMADO EN FILA RESPONSIVA */}
                <div className="px-[4%] sm:px-[8%] pt-8 pb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    {/* --- TÍTULOS --- */}
                    <div className="flex flex-col gap-2">
                        <h1 className="text-3xl font-bold tracking-tight">{searchValue ? `Buscando: "${searchValue}"` : 'Catálogo de Productos'}</h1>
                        <p className="text-default-500">
                            {pageInfo?.totalElements || 0} {pageInfo?.totalElements === 1 ? 'producto encontrado' : 'productos encontrados'}
                        </p>
                    </div>

                    {/* --- TOOLBAR STICKY --- */}
                    <div
                        className="sticky top-0 z-20 flex flex-wrap gap-4 justify-between items-center transition-all
                    w-full sm:w-auto"
                    >
                        {/* Ordenamiento */}
                        <div className="flex items-center gap-3 flex-1 min-w-[300px] max-w-sm">
                            <Select
                                label="Ordenar por"
                                selectedKeys={[sortOption.value]}
                                onChange={(e) => {
                                    const val = e.target.value
                                    const option = sortOptions.find((o) => o.value === val)
                                    if (option) setSortOption(option)
                                }}
                                size="sm"
                                variant="flat"
                                className="w-full"
                                classNames={{ trigger: 'bg-default-100 hover:bg-default-200' }}
                            >
                                {sortOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </Select>
                        </div>

                        {/* Selector de Vista */}
                        <div className="flex items-center gap-3">
                            <ButtonGroup size="md" variant="flat" className="bg-default-100 rounded-lg p-1">
                                <Button
                                    isIconOnly
                                    color={viewMode === 'grid' ? 'primary' : 'default'}
                                    variant={viewMode === 'grid' ? 'solid' : 'light'}
                                    onPress={() => setViewMode('grid')}
                                    radius="sm"
                                >
                                    <IoGridOutline className="size-4" />
                                </Button>
                                <Button
                                    isIconOnly
                                    color={viewMode === 'list' ? 'primary' : 'default'}
                                    variant={viewMode === 'list' ? 'solid' : 'light'}
                                    onPress={() => setViewMode('list')}
                                    radius="sm"
                                >
                                    <IoListOutline className="size-4" />
                                </Button>
                            </ButtonGroup>
                        </div>
                    </div>
                </div>

                {/* --- GRID DE PRODUCTOS --- */}
                <div className="px-[4%] sm:px-[8%] pb-12 flex-1">
                    {swrLoading && products.length === 0 ? (
                        <div className="flex flex-col justify-center items-center py-20 gap-4">
                            <Spinner size="lg" color="primary" />
                            <p className="text-default-400 animate-pulse">Cargando catálogo...</p>
                        </div>
                    ) : products.length > 0 ? (
                        <>
                            <div
                                className={
                                    viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6' : 'flex flex-col gap-4'
                                }
                            >
                                {products.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                        onAddToCart={handleOpenAddToCart}
                                        onViewDetails={handleViewDetails}
                                        userRole={userRole}
                                        // Si tu ProductCard soporta una prop 'layout', podrías pasarle viewMode aquí
                                    />
                                ))}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex justify-center mt-12 mb-8">
                                    <Pagination
                                        showControls
                                        showShadow
                                        color="primary"
                                        page={page}
                                        total={totalPages}
                                        onChange={setPage}
                                        radius="full"
                                        size="lg"
                                        variant="light"
                                    />
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <div className="bg-default-100 p-6 rounded-full mb-4">
                                <IoSearchOutline className="size-12 text-default-400" />
                            </div>
                            <h3 className="text-xl font-bold text-default-700">No encontramos productos</h3>
                            <p className="text-default-500 max-w-md mt-2">
                                No hay resultados para "{searchValue}". Intenta con otra búsqueda o limpia los filtros.
                            </p>
                            {searchValue && (
                                <Button
                                    color="primary"
                                    variant="flat"
                                    className="mt-6"
                                    onPress={() => {
                                        setSearchValue('')
                                        setSearchParams({})
                                    }}
                                >
                                    Ver todos los productos
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* --- DETALLES DRAWER --- */}
            <ProductDetailDrawer isOpen={isDetailOpen} onClose={onDetailClose} productId={selectedProductId} onAddToCartSuccess={() => mutateCart?.()} />

            {/* --- ADD TO CART DRAWER --- */}
            {userRole === 'CLIENTE' && (
                <Drawer isOpen={isDrawerOpen} onClose={onDrawerClose} placement="right" size="sm" backdrop="blur">
                    <DrawerContent>
                        <DrawerHeader className="border-b border-default-100 px-6 py-4 bg-background/80 backdrop-blur-md sticky top-0 z-10">
                            <div className="flex justify-between items-center w-full">
                                <div className="flex items-center gap-2 text-primary">
                                    <IoBagAddOutline className="size-6" />
                                    <h2 className="text-xl font-bold text-foreground">Agregar al Carrito</h2>
                                </div>
                                <Button isIconOnly variant="light" onPress={onDrawerClose} radius="full" size="sm">
                                    <IoCloseOutline className="size-6" />
                                </Button>
                            </div>
                        </DrawerHeader>

                        <DrawerBody className="p-6">
                            {selectedProduct && (
                                <div className="flex flex-col gap-6">
                                    {/* Resumen del Producto */}
                                    <Card shadow="sm" className="border border-default-100 bg-default-50">
                                        <CardBody className="flex flex-row gap-4 items-center p-3">
                                            {/* Placeholder o Imagen si tu objeto product tiene imagen */}
                                            <div className="w-16 h-20 bg-white rounded-lg flex items-center justify-center shrink-0 border border-default-200 overflow-hidden">
                                                {selectedProduct.imageUrl ? (
                                                    <Image src={selectedProduct.imageUrl} className="w-full h-full object-cover" />
                                                ) : (
                                                    <IoCubeOutline className="size-8 text-default-300" />
                                                )}
                                            </div>
                                            <div className="flex flex-col">
                                                <p className="font-bold text-medium line-clamp-2 leading-tight">{selectedProduct.name}</p>
                                                <p className="text-tiny text-default-500 mt-1">{selectedProduct.categoryName}</p>
                                                <Chip size="sm" variant="flat" color="success" className="mt-2 h-6">
                                                    Stock: {selectedProduct.quantity}
                                                </Chip>
                                            </div>
                                        </CardBody>
                                    </Card>

                                    <Divider />

                                    {/* Selección de Cantidad */}
                                    <div className="space-y-4">
                                        <Input
                                            label="Cantidad a comprar"
                                            placeholder="Ej. 1"
                                            value={quantity}
                                            onValueChange={setQuantity}
                                            type="number"
                                            min="1"
                                            max={selectedProduct.quantity?.toString()}
                                            variant="bordered"
                                            labelPlacement="outside"
                                            size="lg"
                                            startContent={
                                                <div className="pointer-events-none flex items-center">
                                                    <span className="text-default-400 text-small">x</span>
                                                </div>
                                            }
                                        />

                                        <div className="flex justify-between items-center bg-primary-50 p-4 rounded-xl">
                                            <span className="text-sm font-medium text-primary-600">Precio Unitario</span>
                                            <span className="font-bold text-primary-700">${selectedProduct.price?.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </DrawerBody>

                        <DrawerFooter className="flex flex-col gap-4 border-t border-default-100 p-6 bg-background">
                            {selectedProduct && (
                                <div className="flex justify-between items-end w-full mb-2">
                                    <span className="text-default-500">Subtotal estimado</span>
                                    <div className="text-right">
                                        <span className="text-2xl font-black text-foreground">
                                            ${(selectedProduct.price * (parseInt(quantity) || 0)).toFixed(2)}
                                        </span>
                                        <span className="text-tiny text-default-400 block">MXN</span>
                                    </div>
                                </div>
                            )}
                            <div className="flex gap-3 w-full">
                                <Button color="danger" variant="light" className="flex-1 font-medium" onPress={onDrawerClose}>
                                    Cancelar
                                </Button>
                                <Button
                                    color="primary"
                                    className="flex-2 font-bold shadow-lg shadow-primary/20"
                                    onPress={handleAddToCart}
                                    isDisabled={isLoading || !quantity || parseInt(quantity) < 1}
                                    isLoading={isLoading}
                                    startContent={!isLoading && <IoCartOutline className="size-5" />}
                                >
                                    Agregar
                                </Button>
                            </div>
                        </DrawerFooter>
                    </DrawerContent>
                </Drawer>
            )}
        </>
    )
}

export default ProductsPage
