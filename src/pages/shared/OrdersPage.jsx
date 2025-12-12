import React, { useState, useEffect, useMemo } from 'react'
import {
    Button,
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerBody,
    DrawerFooter,
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    RadioGroup,
    Radio,
    ScrollShadow,
    Spinner,
    Chip,
    useDisclosure,
    addToast,
    Image,
    Input,
    Divider,
    Card,
    CardHeader,
    CardBody,
    CardFooter,
    Avatar,
} from '@heroui/react'
import {
    IoFilterOutline,
    IoCloseOutline,
    IoCheckmarkCircleOutline,
    IoSearchOutline,
    IoChevronDownOutline,
    IoReceiptOutline,
    IoCalendarOutline,
    IoLocationOutline,
    IoCubeOutline,
    IoTimeOutline,
    IoCashOutline,
    IoPersonOutline,
    IoArrowForwardOutline,
} from 'react-icons/io5'
import { useNavigate } from 'react-router-dom'
import useSWR from 'swr'
import { apiFetcher } from '../../service/config/apiFetcher'
import { getToastConfig } from '../../utils/configs'
import { getOrders, getOrder, updateOrderStatus } from '../../service/order'
import { useAuth } from '../../contexts/AuthContext'

// --- UTILIDADES ---
const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    // Formato más corto y moderno: "12 oct, 14:30"
    return date.toLocaleDateString('es-MX', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

// Componente para filas de detalles en el Drawer
const DetailRow = ({ icon: Icon, label, value, className = '' }) => (
    <div className={`flex items-center justify-between py-2 ${className}`}>
        <div className="flex items-center gap-2 text-default-500">
            {Icon && <Icon className="size-4" />}
            <span className="text-sm">{label}</span>
        </div>
        <p className="text-sm font-medium text-foreground text-right max-w-[60%] truncate">{value || 'N/A'}</p>
    </div>
)

// =====================================================================
// MODAL DE FILTROS (Estilo moderno de "Radio Cards")
// =====================================================================
const FiltersModalContent = ({
    isOpen,
    onClose,
    sortOption,
    setSortOption,
    statusFilter,
    setStatusFilter,
    rowsPerPage,
    setRowsPerPage,
    setPage,
    sortOptions,
    statusOptions,
    rowsOptions,
}) => {
    // Estilos para que los radios parezcan tarjetas seleccionables
    const radioCardClasses = {
        base: 'm-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse max-w-full cursor-pointer rounded-xl gap-4 p-3 border-2 border-transparent data-[selected=true]:border-primary transition-all',
        wrapper: 'group-data-[selected=true]:border-primary',
        label: 'text-small font-medium text-foreground',
        control: 'bg-primary',
    }

    const SectionTitle = ({ children }) => <p className="text-sm font-bold text-default-600 uppercase tracking-wider mb-3">{children}</p>

    return (
        <Modal isOpen={isOpen} onClose={onClose} placement="center" size="md" scrollBehavior="inside" backdrop="blur">
            <ModalContent>
                <ModalHeader className="border-b border-default-100 px-6 py-4">
                    <h2 className="text-xl font-bold">Filtrar y Ordenar</h2>
                </ModalHeader>
                <ModalBody className="px-6 py-6 bg-default-50">
                    <div className="flex flex-col gap-6">
                        <div>
                            <SectionTitle>Ordenar por</SectionTitle>
                            <RadioGroup
                                value={sortOption.value}
                                onValueChange={(val) => setSortOption({ value: val, label: sortOptions.find((o) => o.value === val).label })}
                            >
                                <div className="grid grid-cols-2 gap-2">
                                    {sortOptions.map((opt) => (
                                        <Radio key={opt.value} value={opt.value} classNames={radioCardClasses}>
                                            {opt.label}
                                        </Radio>
                                    ))}
                                </div>
                            </RadioGroup>
                        </div>
                        <div>
                            <SectionTitle>Estado</SectionTitle>
                            <RadioGroup
                                value={statusFilter}
                                onValueChange={(val) => {
                                    setStatusFilter(val)
                                    setPage(1)
                                }}
                            >
                                <div className="flex flex-col gap-2">
                                    <Radio value="all" classNames={radioCardClasses}>
                                        Todos
                                    </Radio>
                                    <div className="grid grid-cols-2 gap-2">
                                        {statusOptions.map((status) => (
                                            <Radio key={status.value} value={status.value} classNames={radioCardClasses}>
                                                {status.label}
                                            </Radio>
                                        ))}
                                    </div>
                                </div>
                            </RadioGroup>
                        </div>
                        <div>
                            <SectionTitle>Resultados por página</SectionTitle>
                            <RadioGroup
                                orientation="horizontal"
                                value={rowsPerPage.toString()}
                                onValueChange={(val) => {
                                    setRowsPerPage(parseInt(val))
                                    setPage(1)
                                }}
                            >
                                <div className="flex gap-2">
                                    {rowsOptions.map((opt) => (
                                        <Radio key={opt.value} value={opt.value.toString()} classNames={radioCardClasses} className="flex-1">
                                            {opt.label}
                                        </Radio>
                                    ))}
                                </div>
                            </RadioGroup>
                        </div>
                    </div>
                </ModalBody>
            </ModalContent>
        </Modal>
    )
}

// =====================================================================
// PANTALLA PRINCIPAL
// =====================================================================
const OrdersPage = () => {
    const { userRole } = useAuth()
    const navigate = useNavigate()
    // Estados de paginación y filtros
    const [page, setPage] = useState(1)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [sortOption, setSortOption] = useState({ value: 'orderDate', label: 'Fecha' })
    const [statusFilter, setStatusFilter] = useState('all')
    const [searchValue, setSearchValue] = useState('')
    // Estados de selección y UI
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

    const { isOpen: isFiltersOpen, onOpen: onFiltersOpen, onClose: onFiltersClose } = useDisclosure()
    const { isOpen: isDrawerOpen, onOpen: onDrawerOpen, onClose: onDrawerClose } = useDisclosure()

    // Constantes de opciones
    const orderStatuses = [
        { value: 'Pendiente', label: 'Pendiente' },
        { value: 'Confirmado', label: 'Confirmado' },
        { value: 'En Preparación', label: 'En Preparación' },
        { value: 'Listo', label: 'Listo' },
        { value: 'En Tránsito', label: 'En Tránsito' },
        { value: 'Entregado', label: 'Entregado' },
        { value: 'Cancelado', label: 'Cancelado' },
    ]
    const sortOptions = [
        { label: 'Fecha Reciente', value: 'orderDate' },
        { label: 'Mayor Total', value: 'total' },
        { label: 'Estado', value: 'status' },
    ]
    const rowsOptions = [
        { label: '10', value: 10 },
        { label: '20', value: 20 },
        { label: '50', value: 50 },
    ]

    // SWR Config
    const sortDirection = sortOption.value === 'orderDate' || sortOption.value === 'total' ? 'desc' : 'asc'
    const statusFilterValue = statusFilter === 'all' ? '' : statusFilter
    const swrKey = `/order/read?page=${page - 1}&size=${rowsPerPage}&sort=${sortOption.value},${sortDirection}${statusFilterValue ? `&status=${statusFilterValue}` : ''}${searchValue ? `&orderNumber=${encodeURIComponent(searchValue)}` : ''}`

    const { data: message, error, isLoading: swrLoading, mutate: mutateOrders } = useSWR(swrKey, apiFetcher, { keepPreviousData: true })

    useEffect(() => {
        setPage(1)
    }, [statusFilter, rowsPerPage, sortOption, searchValue])

    // Handlers
    const handleOpenDetails = async (orderId) => {
        try {
            const response = await getOrder(orderId)
            setSelectedOrder(response.result)
            onDrawerOpen()
        } catch (error) {
            addToast({ title: 'Error', description: 'No se pudo cargar el pedido', color: 'danger', icon: <IoCloseOutline /> })
        }
    }

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            setIsUpdatingStatus(true)
            await updateOrderStatus(orderId, newStatus)
            addToast({
                title: 'Estado actualizado',
                description: `Nuevo estado: ${newStatus}`,
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            mutateOrders()
            const response = await getOrder(orderId)
            setSelectedOrder(response.result)
        } catch (error) {
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({ title: 'Error', description: error.response?.data?.description, color: toastConfig.color, icon: toastConfig.icon })
        } finally {
            setIsUpdatingStatus(false)
        }
    }

    // Helpers de UI
    const getStatusColor = (status) => {
        const map = {
            Pendiente: 'warning',
            Confirmado: 'primary',
            'En Preparación': 'secondary',
            Listo: 'success',
            'En Tránsito': 'primary',
            Entregado: 'success',
            Cancelado: 'danger',
        }
        return map[status] || 'default'
    }

    const getNextStatus = (currentStatus, isPickup) => {
        const flow = isPickup
            ? ['Pendiente', 'Confirmado', 'En Preparación', 'Listo']
            : ['Pendiente', 'Confirmado', 'En Preparación', 'Listo', 'En Tránsito', 'Entregado']
        const idx = flow.indexOf(currentStatus)
        return idx === -1 || idx === flow.length - 1 ? null : flow[idx + 1]
    }

    const pageResult = message?.result
    const totalPages = pageResult?.page?.totalPages ?? 0
    const orders = pageResult?.content ?? []

    if (error) return <div className="p-8 flex justify-center text-danger">Error al cargar pedidos. Intente recargar.</div>

    return (
        <div className="h-full w-full px-[4%] sm:px-[8%] py-12 flex flex-col gap-8 bg-transparent">
            {/* HEADER MODERNIZADO */}
            <div className="flex flex-col gap-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">{userRole === 'ADMIN' || userRole === 'EMPLEADO' ? 'Pedidos' : 'Mis pedidos'}</h1>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <Button isIconOnly variant="light" radius="sm" onPress={onFiltersOpen}>
                            <IoFilterOutline className="size-5 text-primary" />
                        </Button>
                        {/* INPUT CON ESTILOS SOLICITADOS */}
                        <div className="flex-1 md:w-72">
                            <Input
                                label="Buscar..."
                                className="max-w-md"
                                placeholder="Buscar pedido..."
                                value={searchValue}
                                onValueChange={setSearchValue}
                                isClearable
                                onClear={() => setSearchValue('')}
                                variant="flat"
                            />
                        </div>
                    </div>
                </div>

                {/* Filtros Activos y Contador */}
                <div className="flex justify-between items-center">
                    <div className="flex gap-2 items-center">
                        {statusFilter !== 'all' ? (
                            <Chip
                                onClose={() => setStatusFilter('all')}
                                variant="flat"
                                color={getStatusColor(statusFilter)}
                                size="sm"
                                classNames={{ content: 'font-medium' }}
                            >
                                Estado: {statusFilter}
                            </Chip>
                        ) : (
                            <span className="text-sm text-default-500">Mostrando todos los pedidos</span>
                        )}
                    </div>
                    <span className="text-sm font-medium text-default-500 whitespace-nowrap">{pageResult?.page?.totalElements || 0} resultados</span>
                </div>
            </div>

            {/* CONTENIDO PRINCIPAL: GRID DE TARJETAS */}
            {swrLoading && orders.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4">
                    <Spinner size="lg" color="primary" />
                    <p className="text-default-500 animate-pulse">Cargando tus pedidos...</p>
                </div>
            ) : orders.length > 0 ? (
                <ScrollShadow className="flex-1 -mx-2 px-2" size={20}>
                    {/* GRID MODERNIZADO EN LUGAR DE ACORDEÓN */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
                        {orders.map((item) => (
                            <Card
                                key={item.id}
                                shadow="sm"
                                className="border border-default-100 hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group"
                                isPressable
                                onPress={() => handleOpenDetails(item.id)}
                            >
                                <CardHeader className="flex justify-between items-start pb-2 px-5 pt-5">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">{item.orderNumber}</span>
                                        <span className="text-xs text-default-400 flex items-center gap-1">
                                            <IoCalendarOutline /> {formatDate(item.orderDate)}
                                        </span>
                                    </div>
                                    <Chip color={getStatusColor(item.status)} size="sm" variant="flat" className="font-medium">
                                        {item.status}
                                    </Chip>
                                </CardHeader>
                                <Divider className="bg-default-100 mx-5 opacity-50" />
                                <CardBody className="px-5 py-4 flex flex-col gap-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-default-500">
                                            <IoPersonOutline className="size-4" />
                                            <span className="text-sm truncate max-w-[150px]">{item.userName}</span>
                                        </div>
                                        <span className="text-lg font-bold text-foreground">${item.total?.toFixed(2)}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-default-500 text-sm">
                                        <IoLocationOutline className="size-4 shrink-0" />
                                        <span className="truncate">{item.deliveryZone || 'Recoger en Tienda'}</span>
                                    </div>
                                </CardBody>
                                <CardFooter className="px-5 py-3 bg-default-50/50 flex justify-end border-t border-default-100">
                                    <span className="text-sm text-primary font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                                        Ver detalles <IoArrowForwardOutline />
                                    </span>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>

                    {/* PAGINACIÓN MODERNIZADA */}
                    <div className="flex justify-center items-center gap-2 mt-4 mb-8 bg-background p-2 rounded-small w-fit mx-auto">
                        <Button isIconOnly variant="light" isDisabled={page === 1} onPress={() => setPage((p) => Math.max(1, p - 1))} radius="full" size="sm">
                            <IoChevronDownOutline className="rotate-90 size-5" />
                        </Button>
                        <span className="text-sm font-medium px-4 text-default-600">
                            Página <span className="text-foreground font-bold">{page}</span> de {totalPages}
                        </span>
                        <Button
                            isIconOnly
                            variant="light"
                            isDisabled={page >= totalPages}
                            onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                            radius="full"
                            size="sm"
                        >
                            <IoChevronDownOutline className="-rotate-90 size-5" />
                        </Button>
                    </div>
                </ScrollShadow>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-default-400 gap-4">
                    <div className="bg-default-100 p-6 rounded-full">
                        <IoReceiptOutline className="size-16 text-default-300" />
                    </div>
                    <h3 className="text-xl font-medium text-foreground">No se encontraron pedidos</h3>
                    <p className="text-sm max-w-xs text-center">Intenta ajustar los filtros o tu búsqueda para encontrar lo que buscas.</p>
                    <Button
                        variant="flat"
                        color="primary"
                        onPress={() => {
                            setSearchValue('')
                            setStatusFilter('all')
                        }}
                    >
                        Limpiar Filtros
                    </Button>
                </div>
            )}

            {/* MODAL DE FILTROS */}
            <FiltersModalContent
                isOpen={isFiltersOpen}
                onClose={onFiltersClose}
                sortOption={sortOption}
                setSortOption={setSortOption}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                rowsPerPage={rowsPerPage}
                setRowsPerPage={setRowsPerPage}
                setPage={setPage}
                sortOptions={sortOptions}
                statusOptions={orderStatuses}
                rowsOptions={rowsOptions}
            />

            {/* DRAWER DE DETALLES REFINADO */}
            <Drawer isOpen={isDrawerOpen} onClose={onDrawerClose} placement="right" size="md" backdrop="blur">
                <DrawerContent>
                    <DrawerHeader className="border-b border-default-100 px-6 py-5 bg-background/80 backdrop-blur-md z-10">
                        <div className="flex justify-between items-center w-full">
                            <div>
                                <h2 className="text-xl font-bold">Detalles del Pedido</h2>
                                {selectedOrder && <p className="text-small text-default-500">#{selectedOrder.orderNumber}</p>}
                            </div>
                            <Button isIconOnly variant="light" onPress={onDrawerClose} radius="full" size="sm">
                                <IoCloseOutline className="size-6" />
                            </Button>
                        </div>
                    </DrawerHeader>

                    <DrawerBody className="p-0 bg-default-50">
                        {selectedOrder && (
                            <ScrollShadow className="h-full">
                                <div className="flex flex-col">
                                    {/* Estado Principal */}
                                    <div className="bg-background p-6 border-b border-default-100 flex justify-between items-center">
                                        <div className="flex flex-col">
                                            <span className="text-sm text-default-500">Estado Actual</span>
                                            <Chip color={getStatusColor(selectedOrder.status)} size="lg" variant="flat" className="mt-1 font-bold">
                                                {selectedOrder.status}
                                            </Chip>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-sm text-default-500">Total</span>
                                            <p className="text-3xl font-bold text-primary">${selectedOrder.total?.toFixed(2)}</p>
                                        </div>
                                    </div>
                                    {/* Resumen de Información (Usando el componente DetailRow) */}
                                    <div className="m-6 bg-background rounded-xl shadow-sm border border-default-100 overflow-hidden">
                                        <div className="px-4 py-3 bg-default-100/50 border-b border-default-100">
                                            <h3 className="text-sm font-bold text-default-600 uppercase tracking-wider">Resumen</h3>
                                        </div>
                                        <div className="p-4 flex flex-col divide-y divide-default-100">
                                            <DetailRow icon={IoPersonOutline} label="Cliente" value={selectedOrder.userName} />
                                            <DetailRow icon={IoTimeOutline} label="Fecha" value={formatDate(selectedOrder.orderDate)} />
                                            <DetailRow icon={IoLocationOutline} label="Entrega" value={selectedOrder.deliveryAddress || 'Recoger en Tienda'} />
                                            {selectedOrder.trackingCode && (
                                                <DetailRow
                                                    icon={IoCubeOutline}
                                                    label="Rastreo"
                                                    value={selectedOrder.trackingCode}
                                                    className="text-primary font-medium"
                                                />
                                            )}
                                        </div>
                                    </div>
                                    {/* Lista de Productos (Estilo Visual Moderno) */}
                                    <div className="m-6 mt-0 bg-background rounded-2xl shadow-sm border border-default-100 overflow-hidden">
                                        <div className="px-6 py-4 bg-default-50/50 border-b border-default-100 flex justify-between items-center">
                                            <h3 className="text-sm font-bold text-default-600 uppercase tracking-wider">
                                                Productos ({selectedOrder.items?.length})
                                            </h3>
                                        </div>

                                        <div className="p-5 flex flex-col gap-6">
                                            {selectedOrder.items?.map((item, index) => {
                                                // Lógica de URL de imagen
                                                const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
                                                const imageUrl = item.imageUrl
                                                    ? item.imageUrl.startsWith('http')
                                                        ? item.imageUrl
                                                        : `${baseUrl}${item.imageUrl.startsWith('/') ? '' : '/'}${item.imageUrl}`
                                                    : null

                                                return (
                                                    <div key={index} className="group flex gap-5 items-start">
                                                        {/* CONTENEDOR DE IMAGEN DESTACADA */}
                                                        <div className="shrink-0 w-24 h-24 rounded-2xl overflow-hidden border border-default-100 bg-white shadow-sm relative">
                                                            {imageUrl ? (
                                                                <Image
                                                                    src={imageUrl}
                                                                    alt={item.productName}
                                                                    classNames={{
                                                                        wrapper: 'w-full h-full',
                                                                        img: 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-110',
                                                                    }}
                                                                    radius="none" // El radio lo maneja el div contenedor
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-default-300 bg-default-50">
                                                                    <IoCubeOutline className="size-8" />
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* DETALLES DEL PRODUCTO */}
                                                        <div className="flex-1 min-w-0 flex flex-col justify-between h-24 py-1">
                                                            <div>
                                                                <p className="font-bold text-foreground text-medium line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                                                                    {item.productName}
                                                                </p>

                                                                {/* Chip de cantidad */}
                                                                <div className="mt-2 inline-flex items-center px-2 py-1 rounded-lg bg-default-100 border border-default-200">
                                                                    <span className="text-xs font-medium text-default-600">
                                                                        {item.quantity} {item.quantity === 1 ? 'unidad' : 'unidades'}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            {/* PRECIO DESTACADO */}
                                                            <div className="flex justify-between items-end border-t border-dashed border-default-200 pt-2 mt-auto">
                                                                <span className="text-xs text-default-400">Subtotal</span>
                                                                <p className="font-bold text-lg text-primary tracking-tight">${item.subtotal?.toFixed(2)}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                    {/* Timeline de Estado (Modernizado) */}
                                    {(userRole === 'ADMIN' || userRole === 'EMPLEADO') && selectedOrder.status !== 'Cancelado' && (
                                        <div className="m-6 mt-0 p-6 bg-background rounded-xl shadow-sm border border-default-100 relative overflow-hidden">
                                            <h3 className="text-sm font-bold text-default-600 uppercase tracking-wider mb-6">Progreso del Pedido</h3>
                                            {(() => {
                                                const isPickup = !selectedOrder.deliveryAddress
                                                const flow = isPickup
                                                    ? ['Pendiente', 'Confirmado', 'En Preparación', 'Listo']
                                                    : ['Pendiente', 'Confirmado', 'En Preparación', 'Listo', 'En Tránsito', 'Entregado']
                                                const activeIdx = flow.indexOf(selectedOrder.status)
                                                return (
                                                    <div className="relative pl-6 border-l-2 border-primary/20 space-y-8">
                                                        {flow.map((status, idx) => {
                                                            const isPassed = idx <= activeIdx
                                                            const isCurrent = idx === activeIdx
                                                            return (
                                                                <div key={status} className="relative flex items-center">
                                                                    <div
                                                                        className={`absolute -left-[31px] w-4 h-4 rounded-full border-2 transition-all ${isPassed ? 'bg-primary border-primary shadow-lg shadow-primary/30' : 'bg-default-50 border-default-300'}`}
                                                                    >
                                                                        {isPassed && (
                                                                            <IoCheckmarkCircleOutline className="text-white size-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                                                                        )}
                                                                    </div>
                                                                    <p
                                                                        className={`text-sm transition-all ${isCurrent ? 'font-bold text-primary text-base' : isPassed ? 'font-medium text-foreground' : 'text-default-400'}`}
                                                                    >
                                                                        {status}
                                                                    </p>
                                                                </div>
                                                            )
                                                        })}
                                                    </div>
                                                )
                                            })()}
                                            {/* Decoración de fondo */}
                                            <IoReceiptOutline className="absolute -bottom-10 -right-10 size-48 text-default-100 opacity-50 pointer-events-none rotate-12" />
                                        </div>
                                    )}
                                    <div className="h-6"></div> {/* Espacio final */}
                                </div>
                            </ScrollShadow>
                        )}
                    </DrawerBody>

                    {(userRole === 'ADMIN' || userRole === 'EMPLEADO') &&
                        selectedOrder &&
                        selectedOrder.status !== 'Cancelado' &&
                        selectedOrder.status !== 'Entregado' && (
                            <DrawerFooter className="border-t border-default-100 bg-background px-6 py-4">
                                {(() => {
                                    const nextStatus = getNextStatus(selectedOrder.status, !selectedOrder.deliveryAddress)
                                    if (!nextStatus) return null
                                    return (
                                        <Button
                                            color="primary"
                                            size="lg"
                                            className="w-full font-bold"
                                            isLoading={isUpdatingStatus}
                                            onPress={() => handleUpdateStatus(selectedOrder.id, nextStatus)}
                                            startContent={!isUpdatingStatus && <IoCheckmarkCircleOutline className="size-6" />}
                                        >
                                            Avanzar a {nextStatus}
                                        </Button>
                                    )
                                })()}
                            </DrawerFooter>
                        )}
                </DrawerContent>
            </Drawer>
        </div>
    )
}

export default OrdersPage
