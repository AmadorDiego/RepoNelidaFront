import React, { useState, useEffect, useMemo } from 'react'
import { 
    Accordion,
    AccordionItem,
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
} from '@heroui/react'
import {
    IoAddOutline,
    IoFilterOutline,
    IoCloseOutline,
    IoCheckmarkCircleOutline,
    IoSearchOutline,
    IoCreateOutline,
    IoChevronDownOutline,
    IoCubeOutline,
    IoCartOutline,
    IoLocationOutline,
} from 'react-icons/io5'
import useSWR from 'swr'
import { apiFetcher } from '../../service/config/apiFetcher'
import { getToastConfig } from '../../utils/configs'
import Input from '../../components/Input'
import InfoRow from '../../components/InfoRow'
import { getInventory, createInventory, updateInventory } from '../../service/inventory'
import { getProducts } from '../../service/product'
import { required } from '../../utils/validators'

const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

// =====================================================================
// MODAL DE FILTROS
// =====================================================================
const FiltersDrawerContent = ({
    isOpen,
    onClose,
    sortOption,
    setSortOption,
    rowsPerPage,
    setRowsPerPage,
    setPage,
    sortOptions,
    rowsOptions,
}) => {
    const handleSortChange = (value) => {
        const selectedLabel = sortOptions.find((opt) => opt.value === value)?.label
        setSortOption({ value, label: selectedLabel })
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} placement="center" size="md" scrollBehavior="inside">
            <ModalContent className="p-0">
                <ModalHeader className="flex flex-col gap-1 px-6 pt-6 pb-4">
                    <div className="flex justify-between items-center w-full">
                        <h2 className="text-2xl font-medium">Opciones</h2>
                        <Button isIconOnly variant="light" onPress={onClose} className="bg-transparent">
                            <IoCloseOutline className="size-6" />
                        </Button>
                    </div>
                    <p className="text-sm text-default-500 font-normal">Ordena y filtra tus resultados</p>
                </ModalHeader>
                <ModalBody className="px-6 pb-6">
                    <div className="flex flex-col gap-6">
                        <div>
                            <p className="text-xs font-semibold text-default-500 mb-4 uppercase tracking-wider">Ordenar por</p>
                            <RadioGroup value={sortOption.value} onValueChange={handleSortChange} className="gap-2">
                                {sortOptions.map((opt) => (
                                    <Radio
                                        key={opt.value}
                                        value={opt.value}
                                        classNames={{
                                            base: 'w-full max-w-full p-4 bg-default-100 rounded-lg border-0 data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground transition-colors',
                                            label: 'font-medium text-base',
                                        }}
                                    >
                                        {opt.label}
                                    </Radio>
                                ))}
                            </RadioGroup>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-default-500 mb-4 uppercase tracking-wider">Filas por página</p>
                            <RadioGroup
                                value={rowsPerPage.toString()}
                                onValueChange={(val) => {
                                    setRowsPerPage(parseInt(val))
                                    setPage(1)
                                }}
                                className="gap-2"
                            >
                                {rowsOptions.map((opt) => (
                                    <Radio
                                        key={opt.value}
                                        value={opt.value.toString()}
                                        classNames={{
                                            base: 'w-full max-w-full p-4 bg-default-100 rounded-lg border-0 data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground transition-colors',
                                            label: 'font-medium text-base',
                                        }}
                                    >
                                        {opt.label}
                                    </Radio>
                                ))}
                            </RadioGroup>
                        </div>
                    </div>
                </ModalBody>
            </ModalContent>
        </Modal>
    )
}

// =====================================================================
// MODAL DE CREACIÓN/EDICIÓN
// =====================================================================
const CreateEditInventoryDrawer = ({
    isOpen,
    onClose,
    mode,
    inventory,
    products,
    onInventorySaved,
    isLoading,
}) => {
    const [formData, setFormData] = useState({
        productId: '',
        quantity: '',
        location: '',
    })
    const [fieldErrors, setFieldErrors] = useState({
        productId: [],
        quantity: [],
        location: [],
    })
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        if (mode === 'edit' && inventory) {
            setFormData({
                productId: inventory.productId,
                quantity: inventory.quantity?.toString() || '',
                location: inventory.location || '',
            })
        } else {
            resetForm()
        }
    }, [mode, inventory])

    const resetForm = () => {
        setFormData({
            productId: '',
            quantity: '',
            location: '',
        })
        setFieldErrors({
            productId: [],
            quantity: [],
            location: [],
        })
    }

    const runValidators = (value, fns) => fns.map((fn) => fn(value)).filter(Boolean)

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
        const validators = {
            productId: [required],
            quantity: [required],
            location: [required],
        }
        const fns = validators[field] || []
        const errs = runValidators(value, fns)
        setFieldErrors((prev) => ({ ...prev, [field]: errs }))
    }

    const handleSubmit = async () => {
        const productIdErrs = runValidators(formData.productId, [required])
        const quantityErrs = runValidators(formData.quantity, [required])
        const locationErrs = runValidators(formData.location, [required])

        if (productIdErrs.length > 0 || quantityErrs.length > 0 || locationErrs.length > 0) {
            setFieldErrors({
                productId: productIdErrs,
                quantity: quantityErrs,
                location: locationErrs,
            })
            addToast({
                title: 'Campos inválidos',
                description: 'Por favor, corrija los errores en el formulario.',
                color: 'danger',
                icon: <IoCloseOutline className="size-6" />,
            })
            return
        }

        try {
            setIsSaving(true)
            const data = {
                productId: formData.productId,
                quantity: parseInt(formData.quantity),
                location: formData.location,
            }

            if (mode === 'create') {
                await createInventory(data)
                addToast({
                    title: 'Inventario registrado correctamente',
                    description: 'El inventario ha sido registrado exitosamente',
                    color: 'success',
                    icon: <IoCheckmarkCircleOutline className="size-6" />,
                })
            } else {
                await updateInventory(inventory.id, data)
                addToast({
                    title: 'Inventario actualizado correctamente',
                    description: 'El inventario ha sido actualizado exitosamente',
                    color: 'success',
                    icon: <IoCheckmarkCircleOutline className="size-6" />,
                })
            }
            onClose()
            resetForm()
            if (onInventorySaved) onInventorySaved()
        } catch (error) {
            if (error.response?.data?.result && Array.isArray(error.response.data.result)) {
                const newFieldErrors = { productId: [], quantity: [], location: [] }
                error.response.data.result.forEach((validationError) => {
                    const field = validationError.field
                    const descriptions = validationError.descriptions || []
                    if (newFieldErrors.hasOwnProperty(field)) {
                        newFieldErrors[field] = descriptions
                    }
                })
                setFieldErrors(newFieldErrors)
            }
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({
                title: error.response?.data?.title || 'Error',
                description: error.response?.data?.description || 'Ocurrió un error al procesar la solicitud',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
        } finally {
            setIsSaving(false)
        }
    }

    const hasErrors = () => {
        return (
            fieldErrors.productId.length > 0 ||
            fieldErrors.quantity.length > 0 ||
            fieldErrors.location.length > 0 ||
            !formData.productId ||
            !formData.quantity.trim() ||
            !formData.location.trim()
        )
    }

        return (
        <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="md">
                <DrawerContent>
                    <DrawerHeader className="flex flex-col gap-1 px-6 pt-6 pb-4">
                        <div className="flex justify-between items-center w-full">
                        <h2 className="text-2xl font-medium">{mode === 'create' ? 'Registrar Inventario' : 'Modificar Inventario'}</h2>
                        <Button isIconOnly variant="light" onPress={onClose} className="bg-transparent">
                                <IoCloseOutline className="size-6" />
                            </Button>
                        </div>
                        <p className="text-sm text-default-500 font-normal">
                        {mode === 'create' ? 'Ingrese los datos del nuevo inventario' : 'Edite los datos del inventario'}
                        </p>
                    </DrawerHeader>
                    <DrawerBody className="px-6 py-6">
                        <div className="flex flex-col gap-6">
                            <Select
                                label={
                                    <div className="flex gap-1">
                                        <p>Producto</p>
                                        <p className="text-primary group-data-[invalid=true]:text-danger!">*</p>
                                    </div>
                                }
                                placeholder="Seleccione un producto"
                                selectedKeys={formData.productId ? [formData.productId] : []}
                                onSelectionChange={(keys) => {
                                    const selected = Array.from(keys)[0]
                                    handleInputChange('productId', selected || '')
                                }}
                                isInvalid={fieldErrors.productId.length > 0}
                            isDisabled={mode === 'edit'}
                            startContent={<IoCubeOutline className="size-5 text-default-400" />}
                                errorMessage={() => (
                                    <div className="flex text-danger">
                                        <ul>
                                            {fieldErrors.productId.map((error, i) => (
                                                <li key={i}>{error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            >
                                {products.map((product) => (
                                    <SelectItem key={product.id} value={product.id}>
                                        {product.name}
                                    </SelectItem>
                                ))}
                            </Select>
                            <Input
                                label={
                                    <div className="flex gap-1">
                                        <p>Cantidad</p>
                                        <p className="text-primary group-data-[invalid=true]:text-danger!">*</p>
                                    </div>
                                }
                                isClearable
                                isInvalid={fieldErrors.quantity.length > 0}
                                value={formData.quantity}
                                onValueChange={(value) => handleInputChange('quantity', value)}
                                type="number"
                                placeholder="Ingrese la cantidad"
                            startContent={<IoCartOutline className="size-5 text-default-400" />}
                                errorMessage={() => (
                                    <div className="flex text-danger">
                                        <ul>
                                            {fieldErrors.quantity.map((error, i) => (
                                                <li key={i}>{error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            />
                            <Input
                                label={
                                    <div className="flex gap-1">
                                        <p>Ubicación</p>
                                        <p className="text-primary group-data-[invalid=true]:text-danger!">*</p>
                                    </div>
                                }
                                isClearable
                                isInvalid={fieldErrors.location.length > 0}
                                value={formData.location}
                                onValueChange={(value) => handleInputChange('location', value)}
                                placeholder="Ingrese la ubicación"
                                maxLength={100}
                            startContent={<IoLocationOutline className="size-5 text-default-400" />}
                                errorMessage={() => (
                                    <div className="flex text-danger">
                                        <ul>
                                            {fieldErrors.location.map((error, i) => (
                                                <li key={i}>{error}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            />
                        </div>
                    </DrawerBody>
                    <DrawerFooter className="px-6 pb-6">
                        <div className="flex gap-3 w-full">
                        <Button color="danger" variant="light" className="flex-1 h-12 font-semibold" onPress={onClose}>
                                Cancelar
                            </Button>
                            <Button
                                color="primary"
                                className="flex-1 h-12 font-semibold"
                                onPress={handleSubmit}
                            isDisabled={isSaving || hasErrors()}
                            startContent={isSaving ? <Spinner size="sm" /> : <IoCheckmarkCircleOutline className="size-5" />}
                            >
                            {isSaving ? 'Guardando...' : mode === 'create' ? 'Registrar' : 'Guardar'}
                            </Button>
                        </div>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>
    )
}

// =====================================================================
// PANTALLA PRINCIPAL
// =====================================================================
const InventoryPage = () => {
    const [page, setPage] = useState(1)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [sortOption, setSortOption] = useState({ value: 'updatedAt', label: 'Fecha Actualización' })
    const [searchValue, setSearchValue] = useState('')
    const [selectedInventory, setSelectedInventory] = useState(null)
    const [drawerMode, setDrawerMode] = useState('create')
    const [products, setProducts] = useState([])

    const { isOpen: isFiltersOpen, onOpen: onFiltersOpen, onClose: onFiltersClose } = useDisclosure()
    const { isOpen: isCreateDrawerOpen, onOpen: onCreateDrawerOpen, onClose: onCreateDrawerClose } = useDisclosure()
    const { isOpen: isEditDrawerOpen, onOpen: onEditDrawerOpen, onClose: onEditDrawerClose } = useDisclosure()

    const sortOptions = [
        { label: 'Fecha Actualización', value: 'updatedAt' },
        { label: 'Cantidad', value: 'quantity' },
        { label: 'Ubicación', value: 'location' },
    ]

    const rowsOptions = [
        { label: '5 filas', value: 5 },
        { label: '10 filas', value: 10 },
        { label: '20 filas', value: 20 },
        { label: '50 filas', value: 50 },
    ]

    const sortDirection = sortOption.value === 'updatedAt' ? 'desc' : 'asc'
    const swrKey = `/inventory/read?page=${page - 1}&size=${rowsPerPage}&sort=${sortOption.value},${sortDirection}${searchValue ? `&location=${encodeURIComponent(searchValue)}` : ''}`
    const { data: message, error, isLoading: swrLoading, mutate: mutateInventory } = useSWR(swrKey, apiFetcher, {
        keepPreviousData: true,
    })

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await getProducts(0, 1000)
                setProducts(response.result?.content || [])
            } catch (error) {
                console.error('Error fetching products:', error)
            }
        }
        fetchProducts()
    }, [])

    useEffect(() => {
        setPage(1)
    }, [searchValue, rowsPerPage, sortOption])

    const handleOpenCreate = () => {
        setDrawerMode('create')
        setSelectedInventory(null)
        onCreateDrawerOpen()
    }

    const handleOpenEdit = (inventory) => {
        setSelectedInventory(inventory)
        setDrawerMode('edit')
        onEditDrawerOpen()
    }

    const pageResult = message?.result
    const pageInfo = pageResult?.page
    const totalPages = pageInfo?.totalPages ?? 0
    const inventory = pageResult?.content ?? []

    const filteredAndSortedItems = useMemo(() => {
        let result = [...inventory]

        if (searchValue) {
            const lowerSearch = searchValue.toLowerCase()
            result = result.filter(
                (item) =>
                    item.productName?.toLowerCase().includes(lowerSearch) ||
                    item.location?.toLowerCase().includes(lowerSearch)
            )
        }

        if (sortOption?.value) {
            const key = sortOption.value
            result.sort((a, b) => {
                if (key === 'location' || key === 'productName') {
                    return (a[key] || '').toString().toLowerCase().localeCompare((b[key] || '').toString().toLowerCase())
                } else if (key === 'updatedAt') {
                    return new Date(b[key] || 0) - new Date(a[key] || 0)
                } else {
                    return (a[key] || 0) - (b[key] || 0)
                }
            })
        }

        return result
    }, [inventory, searchValue, sortOption])

    const pages = Math.ceil(filteredAndSortedItems.length / rowsPerPage)
    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage
        return filteredAndSortedItems.slice(start, start + rowsPerPage)
    }, [page, filteredAndSortedItems, rowsPerPage])

    if (error) {
        return <p className="text-default-600 mt-2">{error.response?.data?.description || error.message || 'Ocurrió un error desconocido.'}</p>
    }

    if (swrLoading && inventory.length === 0) {
        return (
            <div className="flex justify-center items-center py-12">
                <Spinner size="lg" />
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full w-full bg-transparent p-4">
            <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-2xl md:text-3xl font-bold">Inventario</h1>
                    <div className="flex gap-2">
                        <Button
                            isIconOnly
                            variant="light"
                            radius="sm"
                            size="lg"
                            onPress={onFiltersOpen}
                        >
                            <IoFilterOutline className="size-5" />
                        </Button>
                        <Button
                            color="primary"
                            radius="sm"
                            size="lg"
                            className="font-semibold"
                            startContent={<IoAddOutline className="size-5" />}
                            onPress={handleOpenCreate}
                        >
                            Registrar
                        </Button>
                    </div>
                </div>

                <div className="mb-4 flex justify-between items-center">
                    <p className="text-sm text-default-500">{filteredAndSortedItems.length} Resultados</p>
                    <div className="flex gap-2">
                        <div className="flex items-center gap-1 bg-default-100 px-2 py-1 rounded-full">
                            <IoChevronDownOutline className="size-3" />
                            <p className="text-xs font-semibold">{sortOption.label}</p>
                        </div>
                        <div className="flex items-center bg-default-100 px-2 py-1 rounded-lg">
                            <p className="text-xs font-semibold">{rowsPerPage} / Pág</p>
                        </div>
                    </div>
                </div>

                <Input
                    placeholder="Buscar por producto o ubicación..."
                    value={searchValue}
                    onValueChange={setSearchValue}
                    startContent={<IoSearchOutline className="size-5 text-default-400" />}
                    isClearable
                    onClear={() => setSearchValue('')}
                />
            </div>

            {swrLoading ? (
                <div className="flex justify-center items-center py-12">
                    <Spinner size="lg" />
                </div>
            ) : (
                <ScrollShadow className="flex-1" size={20}>
                    {paginatedItems.length > 0 ? (
                        <>
                            <Accordion selectionMode="single" className="gap-2">
                                {paginatedItems.map((item) => (
                                    <AccordionItem
                                        key={item.id}
                                        value={item.id}
                                        className="bg-default-100 rounded-lg border border-default-200"
                                        title={
                                            <div className="flex items-center justify-between w-full pr-4">
                                                <div className="flex-1">
                                                    <p className="font-medium text-lg">{item.productName}</p>
                                                    <p className="text-sm text-default-500">{item.location}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        isIconOnly
                                                        variant="light"
                                                        size="sm"
                                                        radius="sm"
                                                        onPress={() => handleOpenEdit(item)}
                                                    >
                                                        <IoCreateOutline className="size-5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        }
                                    >
                                        <div className="px-4 pb-4 pt-2">
                                            <div className="h-px bg-default-200 mb-3" />
                                            <div className="flex flex-col gap-2">
                                                <InfoRow label="Cantidad" value={item.quantity?.toString()} />
                                                <InfoRow label="Ubicación" value={item.location} />
                                                <InfoRow label="Última actualización" value={formatDate(item.updatedAt)} />
                                                <InfoRow label="Creado" value={formatDate(item.createdAt)} />
                                            </div>
                                        </div>
                                    </AccordionItem>
                                ))}
                            </Accordion>

                            <div className="flex justify-end items-center gap-2 mt-4">
                                <Button
                                    isIconOnly
                                    variant="light"
                                    isDisabled={page === 1}
                                    onPress={() => setPage((p) => Math.max(1, p - 1))}
                                >
                                    <IoChevronDownOutline className="size-4 rotate-90" />
                                </Button>
                                <p className="text-sm text-default-500">
                                    {page} / {pages || 1}
                                </p>
                                <Button
                                    isIconOnly
                                    variant="light"
                                    isDisabled={page === pages || pages === 0}
                                    onPress={() => setPage((p) => Math.min(pages, p + 1))}
                                >
                                    <IoChevronDownOutline className="size-4 -rotate-90" />
                                </Button>
                            </div>
                        </>
                    ) : (
                        <p className="text-center mt-4 text-default-500">No se encontró inventario.</p>
                    )}
                </ScrollShadow>
            )}

            {/* Drawer de Filtros */}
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

            {/* Drawer de Crear/Editar */}
            <CreateEditInventoryDrawer
                isOpen={drawerMode === 'create' ? isCreateDrawerOpen : isEditDrawerOpen}
                onClose={drawerMode === 'create' ? onCreateDrawerClose : onEditDrawerClose}
                mode={drawerMode}
                inventory={selectedInventory}
                products={products}
                onInventorySaved={mutateInventory}
                isLoading={swrLoading}
            />
        </div>
    )
}

export default InventoryPage
