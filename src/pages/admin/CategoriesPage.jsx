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
    ModalFooter,
    RadioGroup,
    Radio,
    ScrollShadow,
    Spinner,
    Switch,
    Textarea,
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
    IoSearchOutline,
    IoCreateOutline,
    IoChevronDownOutline,
    IoPricetagOutline,
} from 'react-icons/io5'
import useSWR from 'swr'
import { apiFetcher } from '../../service/config/apiFetcher'
import { getToastConfig } from '../../utils/configs'
import { getCategories, getCategory, createCategory, updateCategory, changeCategoryStatus } from '../../service/category'
import { required } from '../../utils/validators'

const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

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
// MODAL DE CREACIÓN/EDICIÓN (INPUTS SIN ICONOS)
// =====================================================================
const CreateEditCategoryDrawer = ({ isOpen, onClose, mode, category, onCategorySaved, isLoading }) => {
    const [formData, setFormData] = useState({ name: '', description: '', status: true })
    const [fieldErrors, setFieldErrors] = useState({ name: [], description: [] })
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        if (mode === 'edit' && category) {
            setFormData({
                name: category.name || '',
                description: category.description || '',
                status: category.status,
            })
        } else {
            resetForm()
        }
    }, [mode, category])

    const resetForm = () => {
        setFormData({ name: '', description: '', status: true })
        setFieldErrors({ name: [], description: [] })
    }

    const runValidators = (value, fns) => fns.map((fn) => fn(value)).filter(Boolean)

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
        const validators = { name: [required], description: [] }
        const fns = validators[field] || []
        const errs = runValidators(value, fns)
        setFieldErrors((prev) => ({ ...prev, [field]: errs }))
    }

    const handleSubmit = async () => {
        const nameErrs = runValidators(formData.name, [required])
        if (nameErrs.length > 0) {
            setFieldErrors({ name: nameErrs, description: [] })
            addToast({
                title: 'Campos inválidos',
                description: 'Por favor, corrija los errores.',
                color: 'danger',
                icon: <IoCloseOutline className="size-6" />,
            })
            return
        }

        try {
            setIsSaving(true)
            const data = {
                name: formData.name,
                description: formData.description || null,
                ...(mode === 'create' && { status: true }),
            }

            if (mode === 'create') {
                await createCategory(data)
                addToast({
                    title: 'Categoría registrada',
                    description: 'Registrada exitosamente',
                    color: 'success',
                    icon: <IoCheckmarkCircleOutline className="size-6" />,
                })
            } else {
                await updateCategory(category.id, data)
                addToast({
                    title: 'Categoría actualizada',
                    description: 'Actualizada exitosamente',
                    color: 'success',
                    icon: <IoCheckmarkCircleOutline className="size-6" />,
                })
            }
            onClose()
            resetForm()
            if (onCategorySaved) onCategorySaved()
        } catch (error) {
            if (error.response?.data?.result && Array.isArray(error.response.data.result)) {
                const newFieldErrors = { name: [], description: [] }
                error.response.data.result.forEach((validationError) => {
                    const field = validationError.field
                    const descriptions = validationError.descriptions || []
                    if (newFieldErrors.hasOwnProperty(field)) newFieldErrors[field] = descriptions
                })
                setFieldErrors(newFieldErrors)
            }
            const toastConfig = getToastConfig(error.response?.data?.type || 'ERROR')
            addToast({
                title: error.response?.data?.title || 'Error',
                description: error.response?.data?.description || 'Error al procesar solicitud',
                color: toastConfig.color,
                icon: toastConfig.icon,
            })
        } finally {
            setIsSaving(false)
        }
    }

    const hasErrors = () => fieldErrors.name.length > 0 || !formData.name.trim()

    return (
        <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="md" backdrop="blur" className="bg-background">
            <DrawerContent>
                <DrawerHeader className="border-b border-default-100 px-6 py-5 bg-background/80 backdrop-blur-md z-10">
                    <div className="flex justify-between items-center w-full">
                        <h2 className="text-xl font-bold">{mode === 'create' ? 'Nueva Categoría' : 'Editar Categoría'}</h2>
                        <Button isIconOnly variant="light" onPress={onClose} radius="full" size="sm">
                            <IoCloseOutline className="size-6" />
                        </Button>
                    </div>
                </DrawerHeader>
                <DrawerBody className="p-6">
                    <div className="flex flex-col gap-6">
                        <Input
                            label="Nombre"
                            isRequired
                            isClearable
                            isInvalid={fieldErrors.name.length > 0}
                            value={formData.name}
                            onValueChange={(value) => handleInputChange('name', value)}
                            placeholder="Nombre de la categoría"
                            maxLength={50}
                            errorMessage={fieldErrors.name[0]}
                            variant="flat"
                            // startContent eliminado
                        />
                        <Textarea
                            label="Descripción (Opcional)"
                            value={formData.description}
                            onValueChange={(value) => handleInputChange('description', value)}
                            placeholder="Ingrese la descripción"
                            maxLength={500}
                            minRows={3}
                            variant="flat"
                        />
                    </div>
                </DrawerBody>
                <DrawerFooter className="border-t border-default-100 px-6 py-4">
                    <Button color="danger" variant="light" onPress={onClose} className="flex-1 font-medium">
                        Cancelar
                    </Button>
                    <Button
                        color="primary"
                        onPress={handleSubmit}
                        isLoading={isSaving}
                        isDisabled={hasErrors()}
                        className="flex-1 font-bold shadow-lg shadow-primary/20"
                    >
                        {mode === 'create' ? 'Registrar' : 'Guardar'}
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    )
}

// =====================================================================
// PANTALLA PRINCIPAL
// =====================================================================
const CategoriesPage = () => {
    const [page, setPage] = useState(1)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [sortOption, setSortOption] = useState({ value: 'name', label: 'Nombre' })
    const [searchValue, setSearchValue] = useState('')
    const [selectedCategory, setSelectedCategory] = useState(null)
    const [drawerMode, setDrawerMode] = useState('create')

    const { isOpen: isFiltersOpen, onOpen: onFiltersOpen, onClose: onFiltersClose } = useDisclosure()
    const { isOpen: isCreateDrawerOpen, onOpen: onCreateDrawerOpen, onClose: onCreateDrawerClose } = useDisclosure()
    const { isOpen: isEditDrawerOpen, onOpen: onEditDrawerOpen, onClose: onEditDrawerClose } = useDisclosure()
    const { isOpen: isStatusModalOpen, onOpen: onStatusModalOpen, onClose: onStatusModalClose } = useDisclosure()

    const sortOptions = [{ label: 'Nombre', value: 'name' }]
    const rowsOptions = [
        { label: '5', value: 5 },
        { label: '10', value: 10 },
        { label: '25', value: 25 },
        { label: '50', value: 50 },
    ]

    const sortDirection = sortOption.value === 'name' ? 'asc' : 'desc'
    const swrKey = `/category/read?page=${page - 1}&size=${rowsPerPage}&sort=${sortOption.value},${sortDirection}${searchValue ? `&name=${encodeURIComponent(searchValue)}` : ''}`
    const { data: message, error, isLoading: swrLoading, mutate: mutateCategories } = useSWR(swrKey, apiFetcher, { keepPreviousData: true })

    useEffect(() => {
        setPage(1)
    }, [searchValue, rowsPerPage, sortOption])

    const handleOpenCreate = () => {
        setDrawerMode('create')
        setSelectedCategory(null)
        onCreateDrawerOpen()
    }

    const handleOpenEdit = async (category) => {
        try {
            const response = await getCategory(category.id)
            setSelectedCategory(response.result)
            setDrawerMode('edit')
            onEditDrawerOpen()
        } catch (error) {
            addToast({ title: 'Error', description: 'No se pudo cargar la categoría', color: 'danger' })
        }
    }

    const handleStatusChange = async (categoryId) => {
        try {
            await changeCategoryStatus(categoryId)
            addToast({
                title: 'Estado cambiado',
                description: 'El estado ha sido cambiado',
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            onStatusModalClose()
            mutateCategories()
        } catch (error) {
            addToast({ title: 'Error', description: 'Error al cambiar estado', color: 'danger' })
        }
    }

    const pageResult = message?.result
    const pageInfo = pageResult?.page
    const totalPages = pageInfo?.totalPages ?? 0
    const categories = pageResult?.content ?? []
    const filteredAndSortedItems = useMemo(() => categories, [categories])

    if (error) return <div className="p-8 flex justify-center text-danger">Error al cargar categorías.</div>

    return (
        <div className="h-full w-full px-[4%] sm:px-[8%] py-12 flex flex-col gap-8 bg-transparent">
            {/* HEADER */}
            <div className="flex flex-col gap-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Categorías</h1>
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <Button isIconOnly variant="light" radius="sm" onPress={onFiltersOpen}>
                            <IoFilterOutline className="size-5 text-primary" />
                        </Button>
                        <div className="flex-1 md:w-72">
                            <Input
                                label="Buscar..."
                                className="max-w-md"
                                placeholder="Nombre, descripción..."
                                value={searchValue}
                                onValueChange={setSearchValue}
                                isClearable
                                onClear={() => setSearchValue('')}
                                variant="flat"
                                // startContent eliminado
                            />
                        </div>
                        <Button
                            size="lg"
                            color="primary"
                            className="font-semibold shadow-sm"
                            startContent={<IoAddOutline className="size-4" />}
                            onPress={handleOpenCreate}
                        >
                            Registrar
                        </Button>
                    </div>
                </div>

                <div className="flex justify-between items-center">
                    <div className="flex gap-2 items-center">
                        <Chip variant="flat" color="default" size="sm" classNames={{ content: 'font-medium' }}>
                            Orden: {sortOption.label}
                        </Chip>
                    </div>
                    <span className="text-sm font-medium text-default-500 whitespace-nowrap">{pageInfo?.totalElements || 0} resultados</span>
                </div>
            </div>

            {/* CONTENIDO LISTA */}
            {swrLoading && categories.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4">
                    <Spinner size="lg" color="primary" />
                    <p className="text-default-500 animate-pulse">Cargando categorías...</p>
                </div>
            ) : categories.length > 0 ? (
                <ScrollShadow className="flex-1 -mx-2 px-2" size={20}>
                    <div className="flex flex-col gap-3 pb-4">
                        {filteredAndSortedItems.map((item) => (
                            <Card
                                key={item.id}
                                className="w-full hover:bg-default-50 transition-colors border border-transparent hover:border-primary/20"
                                radius="lg"
                                isPressable
                                onPress={() => handleOpenEdit(item)}
                            >
                                <CardBody className="flex flex-col sm:flex-row items-center justify-between p-3 gap-4">
                                    {/* Left */}
                                    <div className="flex items-center gap-4 w-full sm:w-auto overflow-hidden">
                                        <div className="shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                            <IoPricetagOutline className="size-5" />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <h3 className="font-bold text-medium text-foreground truncate">{item.name}</h3>
                                            <p className="text-tiny text-default-500 truncate">{item.description || 'Sin descripción'}</p>
                                        </div>
                                    </div>

                                    {/* Right */}
                                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                                        <div className="hidden md:flex flex-col items-end text-tiny text-default-400">
                                            <span>Creado: {formatDate(item.createdAt)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {!item.status && (
                                                <Chip size="sm" color="danger" variant="dot" className="border-none">
                                                    Inactivo
                                                </Chip>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3 pl-2 border-l border-default-200" onClick={(e) => e.stopPropagation()}>
                                            <Switch
                                                size="sm"
                                                color="success"
                                                isSelected={item.status}
                                                onValueChange={() => {
                                                    setSelectedCategory(item)
                                                    onStatusModalOpen()
                                                }}
                                                aria-label="Estado"
                                            />
                                            <Button isIconOnly size="sm" variant="light" color="primary" onPress={() => handleOpenEdit(item)}>
                                                <IoCreateOutline className="size-5" />
                                            </Button>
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
                        <IoPricetagOutline className="size-16 text-default-300" />
                    </div>
                    <h3 className="text-xl font-medium text-foreground">No se encontraron categorías</h3>
                    <Button
                        variant="flat"
                        color="primary"
                        onPress={() => {
                            setSearchValue('')
                            setSortOption({ value: 'name', label: 'Nombre' })
                        }}
                    >
                        Limpiar Filtros
                    </Button>
                </div>
            )}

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

            <CreateEditCategoryDrawer
                isOpen={drawerMode === 'create' ? isCreateDrawerOpen : isEditDrawerOpen}
                onClose={drawerMode === 'create' ? onCreateDrawerClose : onEditDrawerClose}
                mode={drawerMode}
                category={selectedCategory}
                onCategorySaved={mutateCategories}
                isLoading={swrLoading}
            />

            <Modal isOpen={isStatusModalOpen} onClose={onStatusModalClose} placement="center" backdrop="blur">
                <ModalContent>
                    <ModalHeader className="px-6 pt-6 pb-4">
                        <h2 className="text-xl font-bold">Confirmar cambio de estado</h2>
                    </ModalHeader>
                    <ModalBody className="px-6 pb-6">
                        <p className="text-default-500">
                            ¿Estás seguro de que deseas {selectedCategory?.status ? 'deshabilitar' : 'habilitar'} la categoría{' '}
                            <span className="text-foreground font-bold">{selectedCategory?.name}</span>?
                        </p>
                    </ModalBody>
                    <ModalFooter className="px-6 pb-6">
                        <Button color="danger" variant="light" onPress={onStatusModalClose} className="font-medium">
                            Cancelar
                        </Button>
                        <Button color="primary" className="font-bold" onPress={() => selectedCategory && handleStatusChange(selectedCategory.id)}>
                            Confirmar
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </div>
    )
}

export default CategoriesPage
