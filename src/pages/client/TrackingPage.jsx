import React, { useState, useEffect, useMemo, useCallback } from 'react'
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
    Input,
    Card,
    CardHeader,
    CardBody,
    CardFooter,
    Progress,
    Tooltip,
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
    IoArrowForwardOutline,
    IoCarOutline,
    IoClipboardOutline,
    IoAlertCircleOutline,
} from 'react-icons/io5'
import useSWR from 'swr'
import { apiFetcher } from '../../service/config/apiFetcher'
import { getToastConfig } from '../../utils/configs'
import { updateShipmentStatus } from '../../service/shipment'
import { useAuth } from '../../contexts/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'

// --- CONSTANTES DE ESTADO Y PROGRESO ---
const SHIPMENT_STATUSES = [
    { key: 'Pendiente', label: 'Pendiente', progress: 10, color: 'default' },
    { key: 'Recibido', label: 'Recibido en Almacén', progress: 30, color: 'warning' },
    { key: 'Empaquetado', label: 'Empaquetado', progress: 50, color: 'secondary' },
    { key: 'Esperando Recolección', label: 'Listo p/ Recolección', progress: 70, color: 'primary' },
    { key: 'En Camino', label: 'En Tránsito', progress: 85, color: 'primary' },
    { key: 'Entregado', label: 'Entregado', progress: 100, color: 'success' },
    { key: 'Cancelado', label: 'Cancelado', progress: 0, color: 'danger' },
]

// --- UTILIDADES ---
const getStatusConfig = (status) => {
    return SHIPMENT_STATUSES.find((s) => s.key === status) || { progress: 0, color: 'default' }
}

const getNextStatus = (currentStatus) => {
    const currentIndex = SHIPMENT_STATUSES.findIndex((s) => s.key === currentStatus)
    if (currentIndex !== -1 && currentIndex < SHIPMENT_STATUSES.length - 2) {
        // -2 para evitar avanzar a Cancelado o past Entregado manualmente sin querer
        return SHIPMENT_STATUSES[currentIndex + 1].key
    }
    return null
}

const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('es-MX', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

// --- COMPONENTES AUXILIARES ---
const DetailRow = ({ icon: Icon, label, value, className = '' }) => (
    <div className={`flex items-center justify-between py-2 ${className}`}>
        <div className="flex items-center gap-2 text-default-500">
            {Icon && <Icon className="size-4" />}
            <span className="text-sm">{label}</span>
        </div>
        <p className="text-sm font-medium text-foreground text-right max-w-[60%] truncate">{value || 'N/A'}</p>
    </div>
)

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
    rowsOptions,
}) => {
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
                                        {SHIPMENT_STATUSES.map((status) => (
                                            <Radio key={status.key} value={status.key} classNames={radioCardClasses}>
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
// PANTALLA PRINCIPAL: SHIPMENTS PAGE
// =====================================================================
const ShipmentsPage = () => {
    const { userRole } = useAuth()

    // Estados de Paginación y Filtros (Igual que OrdersPage)
    const [page, setPage] = useState(1)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [sortOption, setSortOption] = useState({ value: 'createdAt', label: 'Fecha Creación' })
    const [statusFilter, setStatusFilter] = useState('all')
    const [trackingCode, setTrackingCode] = useState('')

    // Estados UI
    const [selectedShipment, setSelectedShipment] = useState(null)
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
    const { isOpen: isFiltersOpen, onOpen: onFiltersOpen, onClose: onFiltersClose } = useDisclosure()
    const { isOpen: isDrawerOpen, onOpen: onDrawerOpen, onClose: onDrawerClose } = useDisclosure()

    // Opciones
    const sortOptions = [
        { label: 'Fecha Creación', value: 'createdAt' },
        { label: 'Fecha Entrega', value: 'estimatedDeliveryDate' },
        { label: 'Estado', value: 'status' },
    ]
    const rowsOptions = [
        { label: '10', value: 10 },
        { label: '20', value: 20 },
        { label: '50', value: 50 },
    ]

    // SWR
    const sortDirection = sortOption.value === 'createdAt' || sortOption.value === 'estimatedDeliveryDate' ? 'desc' : 'asc'
    const statusQuery = statusFilter === 'all' ? '' : `&status=${statusFilter}`
    const trackingQuery = trackingCode ? `&trackingCode=${trackingCode}` : ''
    const swrKey = `/shipment/read?page=${page - 1}&size=${rowsPerPage}&sort=${sortOption.value},${sortDirection}${statusQuery}${trackingQuery}`

    const { data: message, error, isLoading: swrLoading, mutate: mutateShipments } = useSWR(swrKey, apiFetcher, { keepPreviousData: true })

    // Efectos
    useEffect(() => {
        setPage(1)
    }, [statusFilter, rowsPerPage, sortOption, trackingCode])

    // Handlers
    const handleOpenDetails = (shipment) => {
        setSelectedShipment(shipment)
        onDrawerOpen()
    }

    const handleQuickAdvance = async (e, item) => {
        e.stopPropagation() // Prevenir abrir el drawer
        const nextStatus = getNextStatus(item.status)
        if (!nextStatus) return

        try {
            await updateShipmentStatus(item.id, nextStatus)
            addToast({
                title: 'Progreso registrado',
                description: `El envío avanzó a: ${nextStatus}`,
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            mutateShipments()
        } catch (error) {
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({ title: 'Error', description: 'No se pudo avanzar el estado', color: toastConfig.color, icon: toastConfig.icon })
        }
    }

    const handleUpdateStatus = async (shipmentId, newStatus) => {
        try {
            setIsUpdatingStatus(true)
            await updateShipmentStatus(shipmentId, newStatus)
            addToast({
                title: 'Estado actualizado',
                description: `Nuevo estado: ${newStatus}`,
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            mutateShipments()
            // Actualizar localmente si está abierto el drawer
            if (selectedShipment?.id === shipmentId) {
                setSelectedShipment((prev) => ({ ...prev, status: newStatus }))
            }
        } catch (error) {
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({ title: 'Error', description: error.response?.data?.description, color: toastConfig.color, icon: toastConfig.icon })
        } finally {
            setIsUpdatingStatus(false)
        }
    }

    const pageResult = message?.result
    const totalPages = pageResult?.page?.totalPages ?? 0
    const shipments = pageResult?.content ?? []

    if (error) return <div className="p-8 flex justify-center text-danger">Error al cargar envíos. Intente recargar.</div>

    return (
        <div className="h-full w-full px-[4%] sm:px-[8%] py-12 flex flex-col gap-8 bg-transparent">
            {/* HEADER (Estilo OrdersPage) */}
            <div className="flex flex-col gap-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Envíos</h1>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <Button isIconOnly variant="light" radius="sm" onPress={onFiltersOpen}>
                            <IoFilterOutline className="size-5 text-primary" />
                        </Button>
                        <div className="flex-1 md:w-72">
                            <Input
                                className="max-w-md"
                                label="Buscar"
                                placeholder="Buscar guía o pedido..."
                                value={trackingCode}
                                onValueChange={setTrackingCode}
                                isClearable
                                onClear={() => setTrackingCode('')}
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
                                color={getStatusConfig(statusFilter).color}
                                size="sm"
                                classNames={{ content: 'font-medium' }}
                            >
                                Estado: {statusFilter}
                            </Chip>
                        ) : (
                            <span className="text-sm text-default-500">Mostrando todos los envíos</span>
                        )}
                    </div>
                    <span className="text-sm font-medium text-default-500 whitespace-nowrap">{pageResult?.page?.totalElements || 0} resultados</span>
                </div>
            </div>

            {/* CONTENIDO PRINCIPAL: GRID DE TARJETAS (Estilo LogisticsDashboard) */}
            {swrLoading && shipments.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4">
                    <Spinner size="lg" color="primary" />
                    <p className="text-default-500 animate-pulse">Cargando envíos...</p>
                </div>
            ) : shipments.length > 0 ? (
                <ScrollShadow className="flex-1 -mx-2 px-2" size={20}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
                        <AnimatePresence>
                            {shipments.map((item) => {
                                const statusConfig = getStatusConfig(item.status)
                                const nextStatus = getNextStatus(item.status)

                                return (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <Card
                                            isPressable
                                            onPress={() => handleOpenDetails(item)}
                                            className="w-full border border-default-100 hover:border-primary/50 hover:shadow-md transition-all h-full"
                                            shadow="sm"
                                        >
                                            <CardHeader className="flex justify-between items-start pb-0 px-4 pt-4">
                                                <div className="flex flex-col items-start gap-1">
                                                    <Chip size="sm" color={statusConfig.color} variant="flat" startContent={<IoCubeOutline className="ml-1" />}>
                                                        {item.status}
                                                    </Chip>
                                                    <h3 className="text-lg font-bold tracking-wide mt-1">{item.trackingCode}</h3>
                                                </div>
                                                <Tooltip content="Copiar ID">
                                                    <Button
                                                        isIconOnly
                                                        size="sm"
                                                        variant="light"
                                                        className="text-default-400"
                                                        onPress={() => {
                                                            navigator.clipboard.writeText(item.trackingCode)
                                                            addToast({ title: 'Copiado', color: 'success' })
                                                        }}
                                                    >
                                                        <IoClipboardOutline size={16} />
                                                    </Button>
                                                </Tooltip>
                                            </CardHeader>

                                            <CardBody className="px-4 py-3">
                                                <div className="flex flex-col gap-3 text-sm text-default-500">
                                                    <div className="flex items-center gap-2">
                                                        <IoCarOutline className="text-primary" />
                                                        <span>
                                                            Orden: <span className="text-foreground font-medium">{item.orderNumber}</span>
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <IoLocationOutline className="text-secondary shrink-0" />
                                                        <span className="truncate">{item.deliveryAddress}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <IoTimeOutline />
                                                        <span>Entrega Est: {new Date(item.estimatedDeliveryDate).toLocaleDateString()}</span>
                                                    </div>
                                                </div>

                                                <div className="mt-4">
                                                    <div className="flex justify-between text-xs text-default-400 mb-1">
                                                        <span>Progreso</span>
                                                        <span>{statusConfig.progress}%</span>
                                                    </div>
                                                    <Progress
                                                        aria-label="Progreso de envío"
                                                        value={statusConfig.progress}
                                                        color={statusConfig.color}
                                                        size="sm"
                                                        radius="full"
                                                        classNames={{ indicator: 'bg-gradient-to-r from-primary to-secondary' }}
                                                    />
                                                </div>
                                            </CardBody>

                                            <CardFooter className="px-4 pb-4 pt-0 flex justify-between items-center">
                                                <span className="text-xs text-default-400">
                                                    Act:{' '}
                                                    {new Date(item.updatedAt || item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>

                                                {(userRole === 'ADMIN' || userRole === 'EMPLEADO') && nextStatus && (
                                                    <Button
                                                        size="sm"
                                                        color="primary"
                                                        variant="ghost"
                                                        endContent={<IoArrowForwardOutline />}
                                                        onPress={(e) => handleQuickAdvance(e, item)}
                                                        className="font-semibold"
                                                    >
                                                        Avanzar
                                                    </Button>
                                                )}
                                            </CardFooter>
                                        </Card>
                                    </motion.div>
                                )
                            })}
                        </AnimatePresence>
                    </div>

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
                        <IoCubeOutline className="size-16 text-default-300" />
                    </div>
                    <h3 className="text-xl font-medium text-foreground">No se encontraron envíos</h3>
                    <Button
                        variant="flat"
                        color="primary"
                        onPress={() => {
                            setTrackingCode('')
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
                rowsOptions={rowsOptions}
            />

            {/* DRAWER DE DETALLES */}
            <Drawer isOpen={isDrawerOpen} onClose={onDrawerClose} placement="right" size="md" backdrop="blur">
                <DrawerContent>
                    <DrawerHeader className="border-b border-default-100 px-6 py-5 bg-background/80 backdrop-blur-md z-10">
                        <div className="flex justify-between items-center w-full">
                            <div>
                                <h2 className="text-xl font-bold">Detalle de Envío</h2>
                                <p className="text-sm text-default-500 font-mono mt-1">{selectedShipment?.trackingCode}</p>
                            </div>
                            <Button isIconOnly variant="light" onPress={onDrawerClose} radius="full" size="sm">
                                <IoCloseOutline className="size-6" />
                            </Button>
                        </div>
                    </DrawerHeader>
                    <DrawerBody className="p-0 bg-default-50">
                        {selectedShipment && (
                            <ScrollShadow className="h-full">
                                <div className="flex flex-col">
                                    {/* Estado Principal */}
                                    <div className="bg-background p-6 border-b border-default-100">
                                        <div className="flex justify-between items-center mb-4">
                                            <span className="text-sm text-default-500">Estado Actual</span>
                                            <Chip color={getStatusConfig(selectedShipment.status).color} size="lg" variant="flat" className="font-bold">
                                                {selectedShipment.status}
                                            </Chip>
                                        </div>
                                        {/* Barra de progreso en el drawer */}
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs text-default-400">
                                                <span>Progreso del envío</span>
                                                <span>{getStatusConfig(selectedShipment.status).progress}%</span>
                                            </div>
                                            <Progress
                                                value={getStatusConfig(selectedShipment.status).progress}
                                                color={getStatusConfig(selectedShipment.status).color}
                                                size="md"
                                                radius="full"
                                                classNames={{ indicator: 'bg-gradient-to-r from-primary to-secondary' }}
                                            />
                                        </div>
                                    </div>

                                    {/* Resumen */}
                                    <div className="m-6 bg-background rounded-xl shadow-sm border border-default-100 overflow-hidden">
                                        <div className="px-4 py-3 bg-default-100/50 border-b border-default-100">
                                            <h3 className="text-sm font-bold text-default-600 uppercase tracking-wider">Información</h3>
                                        </div>
                                        <div className="p-4 flex flex-col divide-y divide-default-100">
                                            <DetailRow icon={IoCarOutline} label="Pedido" value={selectedShipment.orderNumber} />
                                            <DetailRow icon={IoLocationOutline} label="Dirección" value={selectedShipment.deliveryAddress} />
                                            <DetailRow icon={IoCubeOutline} label="Zona" value={selectedShipment.deliveryZone} />
                                            <DetailRow icon={IoTimeOutline} label="Salida Est." value={formatDate(selectedShipment.estimatedDepartureDate)} />
                                            <DetailRow
                                                icon={IoCalendarOutline}
                                                label="Entrega Est."
                                                value={formatDate(selectedShipment.estimatedDeliveryDate)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </ScrollShadow>
                        )}
                    </DrawerBody>

                    {(userRole === 'ADMIN' || userRole === 'EMPLEADO') && selectedShipment && (
                        <DrawerFooter className="border-t border-default-100 bg-background px-6 py-4">
                            {(() => {
                                const nextStatus = getNextStatus(selectedShipment.status)
                                if (!nextStatus)
                                    return (
                                        <div className="w-full text-center text-default-400 text-sm">
                                            {selectedShipment.status === 'Cancelado' ? 'Envío cancelado' : 'Envío completado'}
                                        </div>
                                    )
                                return (
                                    <Button
                                        color="primary"
                                        size="lg"
                                        className="w-full font-bold"
                                        isLoading={isUpdatingStatus}
                                        onPress={() => handleUpdateStatus(selectedShipment.id, nextStatus)}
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

export default ShipmentsPage
