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
    ModalFooter,
    RadioGroup,
    Radio,
    ScrollShadow,
    Spinner,
    Select,
    SelectItem,
    useDisclosure,
    addToast,
    Card,
    CardBody,
    Chip,
    Input,
} from '@heroui/react'
import {
    IoAddOutline,
    IoFilterOutline,
    IoCloseOutline,
    IoCheckmarkCircleOutline,
    IoChevronDownOutline,
    IoCardOutline,
    IoEllipsisVerticalOutline,
} from 'react-icons/io5'
import useSWR from 'swr'
import { apiFetcher } from '../../service/config/apiFetcher'
import { getToastConfig } from '../../utils/configs'
import { getPayments, createPayment, updatePaymentStatus } from '../../service/payment'
import { getOrders } from '../../service/order'
import { required } from '../../utils/validators'
import { useAuth } from '../../contexts/AuthContext'

// =====================================================================
// MODAL DE FILTROS
// =====================================================================
const FiltersDrawerContent = ({ isOpen, onClose, sortOption, setSortOption, rowsPerPage, setRowsPerPage, setPage, sortOptions, rowsOptions }) => {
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
                                <div className="grid grid-cols-1 gap-2">
                                    {sortOptions.map((opt) => (
                                        <Radio key={opt.value} value={opt.value} classNames={radioCardClasses}>
                                            {opt.label}
                                        </Radio>
                                    ))}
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
                                <div className="grid grid-cols-2 gap-2 w-full">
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
const PaymentsPage = () => {
    const { userRole } = useAuth()
    const [page, setPage] = useState(1)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [sortOption, setSortOption] = useState({ value: 'paymentDate', label: 'Fecha Pago' })
    const [statusFilter, setStatusFilter] = useState('')

    // Drawers & Modals
    const { isOpen: isDrawerOpen, onOpen: onDrawerOpen, onClose: onDrawerClose } = useDisclosure()
    const { isOpen: isModalOpen, onOpen: onModalOpen, onClose: onModalClose } = useDisclosure()
    const { isOpen: isFiltersOpen, onOpen: onFiltersOpen, onClose: onFiltersClose } = useDisclosure()

    const [drawerMode, setDrawerMode] = useState('create')
    const [selectedPayment, setSelectedPayment] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [orders, setOrders] = useState([])
    const [confirmAction, setConfirmAction] = useState(null)
    const [newStatus, setNewStatus] = useState('')

    // Form Data
    const [formData, setFormData] = useState({ orderId: '', amount: '', paymentMethod: '' })
    const [fieldErrors, setFieldErrors] = useState({ orderId: [], amount: [], paymentMethod: [] })

    const sortOptions = [
        { label: 'Fecha Pago', value: 'paymentDate' },
        { label: 'Monto', value: 'amount' },
        { label: 'Estado', value: 'status' },
    ]

    const rowsOptions = [
        { label: '5', value: 5 },
        { label: '10', value: 10 },
        { label: '25', value: 25 },
        { label: '50', value: 50 },
    ]

    const sortDirection = sortOption.value === 'paymentDate' || sortOption.value === 'amount' ? 'desc' : 'asc'
    const swrKey = `/payment/read?page=${page - 1}&size=${rowsPerPage}&sort=${sortOption.value},${sortDirection}${statusFilter ? `&status=${statusFilter}` : ''}`

    const { data: message, error, isLoading: swrLoading, mutate: mutatePayments } = useSWR(swrKey, apiFetcher, { keepPreviousData: true })

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await getOrders(0, 1000, 'Pendiente')
                setOrders(response.result?.content || [])
            } catch (error) {
                console.error('Error fetching orders:', error)
            }
        }
        if (isDrawerOpen && drawerMode === 'create') fetchOrders()
    }, [isDrawerOpen, drawerMode])

    useEffect(() => {
        setPage(1)
    }, [statusFilter, rowsPerPage, sortOption])

    // --- MANEJADORES DEL FORMULARIO ---
    const resetForm = () => {
        setFormData({ orderId: '', amount: '', paymentMethod: '' })
        setFieldErrors({ orderId: [], amount: [], paymentMethod: [] })
    }

    const handleOpenCreate = () => {
        resetForm()
        setDrawerMode('create')
        setSelectedPayment(null)
        onDrawerOpen()
    }

    const handleOpenStatusUpdate = (payment) => {
        setSelectedPayment(payment)
        setDrawerMode('updateStatus')
        onDrawerOpen()
    }

    const handleOpenConfirmStatus = (payment, status) => {
        setSelectedPayment(payment)
        setNewStatus(status)
        setConfirmAction(() => () => handleStatusChange(payment.id, status))
        onModalOpen()
    }

    const runValidators = (value, fns) => fns.map((fn) => fn(value)).filter(Boolean)

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
        const validators = { orderId: [required], amount: [required], paymentMethod: [required] }
        const fns = validators[field] || []
        const errs = runValidators(value, fns)
        setFieldErrors((prev) => ({ ...prev, [field]: errs }))
    }

    const handleSubmit = async () => {
        if (drawerMode === 'create') {
            const orderIdErrs = runValidators(formData.orderId, [required])
            const amountErrs = runValidators(formData.amount, [required])
            const paymentMethodErrs = runValidators(formData.paymentMethod, [required])

            if (orderIdErrs.length > 0 || amountErrs.length > 0 || paymentMethodErrs.length > 0) {
                setFieldErrors({ orderId: orderIdErrs, amount: amountErrs, paymentMethod: paymentMethodErrs })
                addToast({
                    title: 'Campos inválidos',
                    description: 'Por favor, corrija los errores.',
                    color: 'danger',
                    icon: <IoCloseOutline className="size-6" />,
                })
                return
            }

            try {
                setIsLoading(true)
                await createPayment({
                    orderId: formData.orderId,
                    amount: parseFloat(formData.amount),
                    paymentMethod: formData.paymentMethod,
                })
                addToast({
                    title: 'Pago registrado',
                    description: 'Su pago está siendo procesado',
                    color: 'success',
                    icon: <IoCheckmarkCircleOutline className="size-6" />,
                })
                onDrawerClose()
                resetForm()
                mutatePayments()
            } catch (error) {
                const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
                addToast({
                    title: error.response?.data?.title || 'Error',
                    description: error.response?.data?.description || 'Error procesando solicitud',
                    color: toastConfig.color,
                    icon: toastConfig.icon,
                })
            } finally {
                setIsLoading(false)
            }
        }
    }

    const handleStatusChange = async (paymentId, newStatus) => {
        try {
            setIsLoading(true)
            await updatePaymentStatus(paymentId, { newStatus })
            addToast({
                title: 'Estado actualizado',
                description: 'El estado del pago ha cambiado',
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            onModalClose()
            onDrawerClose()
            mutatePayments()
        } catch (error) {
            addToast({ title: 'Error', description: 'Error al actualizar estado', color: 'danger' })
        } finally {
            setIsLoading(false)
        }
    }

    const hasErrors = () => {
        return (
            fieldErrors.orderId.length > 0 ||
            fieldErrors.amount.length > 0 ||
            fieldErrors.paymentMethod.length > 0 ||
            !formData.orderId ||
            !formData.amount.trim() ||
            !formData.paymentMethod.trim()
        )
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pendiente':
                return 'warning'
            case 'Aprobado':
                return 'success'
            case 'Rechazado':
                return 'danger'
            case 'Reembolsado':
                return 'default'
            default:
                return 'default'
        }
    }

    const pageResult = message?.result
    const pageInfo = pageResult?.page
    const totalPages = pageInfo?.totalPages ?? 0
    const payments = pageResult?.content ?? []

    if (error) return <div className="p-8 flex justify-center text-danger">Error al cargar pagos.</div>

    return (
        <div className="h-full w-full px-[4%] sm:px-[8%] py-12 flex flex-col gap-8 bg-transparent">
            {/* HEADER */}
            <div className="flex flex-col gap-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Pagos</h1>
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <Button isIconOnly variant="light" radius="sm" onPress={onFiltersOpen}>
                            <IoFilterOutline className="size-5 text-primary" />
                        </Button>
                        <div className="flex-1 md:w-auto">
                            {/* Filtro Rápido de Estado */}
                            <Button
                                variant={statusFilter === 'Pendiente' ? 'solid' : 'flat'}
                                color={statusFilter === 'Pendiente' ? 'primary' : 'default'}
                                onPress={() => setStatusFilter(statusFilter === 'Pendiente' ? '' : 'Pendiente')}
                                className="w-full font-semibold"
                            >
                                {statusFilter === 'Pendiente' ? 'Ver Todos' : 'Ver Pendientes'}
                            </Button>
                        </div>
                        {userRole === 'CLIENTE' && (
                            <Button
                                size="lg"
                                color="primary"
                                className="font-semibold shadow-sm"
                                startContent={<IoAddOutline className="size-4" />}
                                onPress={handleOpenCreate}
                            >
                                Registrar Pago
                            </Button>
                        )}
                    </div>
                </div>

                {/* Sub-header */}
                <div className="flex justify-between items-center">
                    <div className="flex gap-2 items-center">
                        <Chip variant="flat" color="default" size="sm" classNames={{ content: 'font-medium' }}>
                            Orden: {sortOption.label}
                        </Chip>
                    </div>
                    <span className="text-sm font-medium text-default-500 whitespace-nowrap">{pageInfo?.totalElements || 0} resultados</span>
                </div>
            </div>

            {/* CONTENIDO LISTA DE CARDS */}
            {swrLoading && payments.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4">
                    <Spinner size="lg" color="primary" />
                    <p className="text-default-500 animate-pulse">Cargando pagos...</p>
                </div>
            ) : payments.length > 0 ? (
                <ScrollShadow className="flex-1 -mx-2 px-2" size={20}>
                    <div className="flex flex-col gap-3 pb-4">
                        {payments.map((payment) => (
                            <Card
                                key={payment.id}
                                className="w-full hover:bg-default-50 transition-colors border border-transparent hover:border-primary/20"
                                radius="lg"
                                shadow="sm"
                            >
                                <CardBody className="flex flex-col sm:flex-row items-center justify-between p-3 gap-4">
                                    {/* Left: Info */}
                                    <div className="flex items-center gap-4 w-full sm:w-auto overflow-hidden">
                                        <div className="shrink-0 w-10 h-10 rounded-full bg-success/10 flex items-center justify-center text-success">
                                            <IoCardOutline className="size-5" />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <h3 className="font-bold text-medium text-foreground truncate">{payment.transactionId || 'ID Transacción'}</h3>
                                            <p className="text-tiny text-default-500 truncate">Pedido: {payment.orderNumber}</p>
                                        </div>
                                    </div>

                                    {/* Right: Details & Status */}
                                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                                        <div className="hidden md:flex flex-col items-end text-tiny text-default-400">
                                            <span className="font-semibold text-primary text-medium">${payment.amount?.toFixed(2)}</span>
                                            <span className="truncate max-w-[150px]">{payment.paymentMethod}</span>
                                        </div>
                                        {/* Mobile view for amount */}
                                        <div className="md:hidden flex flex-col items-start">
                                            <span className="font-bold text-primary">${payment.amount?.toFixed(2)}</span>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Chip size="sm" color={getStatusColor(payment.status)} variant="flat">
                                                {payment.status}
                                            </Chip>

                                            {userRole === 'ADMIN' && payment.status === 'Pendiente' && (
                                                <Button isIconOnly size="sm" variant="light" color="primary" onPress={() => handleOpenStatusUpdate(payment)}>
                                                    <IoEllipsisVerticalOutline className="size-5" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </CardBody>
                            </Card>
                        ))}
                    </div>

                    {/* PAGINACIÓN */}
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
                        <IoCardOutline className="size-16 text-default-300" />
                    </div>
                    <h3 className="text-xl font-medium text-foreground">No se encontraron pagos</h3>
                    <Button
                        variant="flat"
                        color="primary"
                        onPress={() => {
                            setStatusFilter('')
                            setSortOption({ value: 'paymentDate', label: 'Fecha Pago' })
                        }}
                    >
                        Limpiar Filtros
                    </Button>
                </div>
            )}

            {/* DRAWERS Y MODALES */}
            <FiltersDrawerContent
                isOpen={isFiltersOpen}
                onClose={onFiltersClose}
                sortOption={sortOption}
                setSortOption={setSortOption}
                rowsPerPage={rowsPerPage}
                setRowsPerPage={setRowsPerPage}
                setPage={setPage}
                sortOptions={sortOptions}
                rowsOptions={rowsOptions}
            />

            <Drawer isOpen={isDrawerOpen} onClose={onDrawerClose} placement="right" size="md">
                <DrawerContent>
                    <DrawerHeader className="border-b border-default-100 px-6 py-5 bg-background/80 backdrop-blur-md z-10">
                        <div className="flex justify-between items-center w-full">
                            <h2 className="text-xl font-bold">{drawerMode === 'create' ? 'Registrar Pago' : 'Actualizar Estado'}</h2>
                            <Button isIconOnly variant="light" onPress={onDrawerClose} radius="full" size="sm">
                                <IoCloseOutline className="size-6" />
                            </Button>
                        </div>
                    </DrawerHeader>
                    <DrawerBody className="p-6">
                        {drawerMode === 'create' ? (
                            <div className="flex flex-col gap-6">
                                <Select
                                    label="Pedido"
                                    isRequired
                                    placeholder="Seleccione un pedido"
                                    selectedKeys={formData.orderId ? [formData.orderId] : []}
                                    onSelectionChange={(keys) => handleInputChange('orderId', Array.from(keys)[0] || '')}
                                    isInvalid={fieldErrors.orderId.length > 0}
                                    errorMessage={fieldErrors.orderId[0]}
                                    variant="flat"
                                    // startContent eliminado
                                >
                                    {orders.map((order) => (
                                        <SelectItem key={order.id} value={order.id}>
                                            {order.orderNumber} - ${order.total?.toFixed(2)}
                                        </SelectItem>
                                    ))}
                                </Select>
                                <Input
                                    label="Monto"
                                    isRequired
                                    value={formData.amount}
                                    onValueChange={(value) => handleInputChange('amount', value)}
                                    type="number"
                                    step="0.01"
                                    placeholder="Ingrese el monto"
                                    isInvalid={fieldErrors.amount.length > 0}
                                    errorMessage={fieldErrors.amount[0]}
                                    variant="flat"
                                    // startContent eliminado
                                />
                                <Input
                                    label="Método de Pago"
                                    isRequired
                                    value={formData.paymentMethod}
                                    onValueChange={(value) => handleInputChange('paymentMethod', value)}
                                    placeholder="Ej: Tarjeta, Transferencia"
                                    isInvalid={fieldErrors.paymentMethod.length > 0}
                                    errorMessage={fieldErrors.paymentMethod[0]}
                                    variant="flat"
                                    // startContent eliminado
                                />
                            </div>
                        ) : (
                            <div className="flex flex-col gap-4">
                                <p className="text-sm text-default-500">Seleccione el nuevo estado del pago:</p>
                                <div className="flex flex-col gap-2">
                                    <Button color="success" variant="flat" onPress={() => handleOpenConfirmStatus(selectedPayment, 'Aprobado')}>
                                        Aprobado
                                    </Button>
                                    <Button color="danger" variant="flat" onPress={() => handleOpenConfirmStatus(selectedPayment, 'Rechazado')}>
                                        Rechazado
                                    </Button>
                                    <Button color="default" variant="flat" onPress={() => handleOpenConfirmStatus(selectedPayment, 'Reembolsado')}>
                                        Reembolsado
                                    </Button>
                                </div>
                            </div>
                        )}
                    </DrawerBody>
                    {drawerMode === 'create' && (
                        <DrawerFooter className="border-t border-default-100 px-6 py-4">
                            <Button color="danger" variant="light" onPress={onDrawerClose} className="flex-1 font-medium">
                                Cancelar
                            </Button>
                            <Button
                                color="primary"
                                onPress={handleSubmit}
                                isLoading={isLoading}
                                isDisabled={hasErrors()}
                                className="flex-1 font-bold shadow-lg shadow-primary/20"
                            >
                                {isLoading ? 'Guardando...' : 'Registrar'}
                            </Button>
                        </DrawerFooter>
                    )}
                </DrawerContent>
            </Drawer>

            <Modal isOpen={isModalOpen} onClose={onModalClose} placement="center" backdrop="blur">
                <ModalContent>
                    <ModalHeader className="px-6 pt-6 pb-4">
                        <h2 className="text-xl font-bold">Confirmar acción</h2>
                    </ModalHeader>
                    <ModalBody className="px-6 pb-6">
                        <p className="text-default-500">
                            ¿Desea cambiar el estado del pago <strong>{selectedPayment?.transactionId}</strong> a <strong>{newStatus}</strong>?
                        </p>
                    </ModalBody>
                    <ModalFooter className="px-6 pb-6">
                        <Button color="danger" variant="light" onPress={onModalClose} className="font-medium">
                            Cancelar
                        </Button>
                        <Button
                            color="primary"
                            className="font-bold"
                            onPress={() => {
                                if (confirmAction) confirmAction()
                                onModalClose()
                            }}
                        >
                            Confirmar
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </div>
    )
}

export default PaymentsPage
