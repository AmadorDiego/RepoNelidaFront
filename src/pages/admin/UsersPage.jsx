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
    Select,
    SelectItem,
    Switch,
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
    IoPersonOutline, // Solo usado para el avatar placeholder
    IoCreateOutline,
} from 'react-icons/io5'
import useSWR from 'swr'
import { apiFetcher } from '../../service/config/apiFetcher'
import { getToastConfig } from '../../utils/configs'
import { getUsers, getUser, createUser, updateUser, changeUserStatus } from '../../service/user'
import { getRoles } from '../../service/role'
import { required, validEmail } from '../../utils/validators'

// =====================================================================
// MODAL DE FILTROS (Sin cambios lógicos)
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
const CreateEditUserDrawer = ({ isOpen, onClose, mode, user, roles, onUserSaved, isLoading }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        roleId: '',
        deliveryAddress: '',
        deliveryZone: '',
    })
    const [fieldErrors, setFieldErrors] = useState({ name: [], email: [], phoneNumber: [], roleId: [] })
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        if (mode === 'edit' && user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phoneNumber: user.phoneNumber || '',
                roleId: user.roleId || '',
                deliveryAddress: user.deliveryAddress || '',
                deliveryZone: user.deliveryZone || '',
            })
        } else {
            resetForm()
        }
    }, [mode, user])

    const resetForm = () => {
        setFormData({ name: '', email: '', phoneNumber: '', roleId: '', deliveryAddress: '', deliveryZone: '' })
        setFieldErrors({ name: [], email: [], phoneNumber: [], roleId: [] })
    }

    const runValidators = (value, fns) => fns.map((fn) => fn(value)).filter(Boolean)

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
        const validators = { name: [required], email: [required, validEmail], phoneNumber: [], roleId: [required] }
        const fns = validators[field] || []
        const errs = runValidators(value, fns)
        setFieldErrors((prev) => ({ ...prev, [field]: errs }))
    }

    const handleSubmit = async () => {
        const nameErrs = runValidators(formData.name, [required])
        const emailErrs = runValidators(formData.email, [required, validEmail])
        const roleIdErrs = runValidators(formData.roleId, [required])

        if (nameErrs.length > 0 || emailErrs.length > 0 || roleIdErrs.length > 0) {
            setFieldErrors({ name: nameErrs, email: emailErrs, phoneNumber: [], roleId: roleIdErrs })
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
                email: formData.email,
                phoneNumber: formData.phoneNumber || null,
                roleId: formData.roleId,
                deliveryAddress: formData.deliveryAddress || null,
                deliveryZone: formData.deliveryZone || null,
            }

            if (mode === 'create') {
                await createUser(data)
                addToast({
                    title: 'Usuario registrado',
                    description: 'El usuario ha sido registrado exitosamente',
                    color: 'success',
                    icon: <IoCheckmarkCircleOutline className="size-6" />,
                })
            } else {
                await updateUser(user.id, data)
                addToast({
                    title: 'Usuario actualizado',
                    description: 'El usuario ha sido actualizado exitosamente',
                    color: 'success',
                    icon: <IoCheckmarkCircleOutline className="size-6" />,
                })
            }
            onClose()
            resetForm()
            if (onUserSaved) onUserSaved()
        } catch (error) {
            if (error.response?.data?.result && Array.isArray(error.response.data.result)) {
                const newFieldErrors = { name: [], email: [], phoneNumber: [], roleId: [] }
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

    const hasErrors = () => {
        return (
            fieldErrors.name.length > 0 ||
            fieldErrors.email.length > 0 ||
            fieldErrors.roleId.length > 0 ||
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.roleId
        )
    }

    // --- AQUÍ SE HAN ELIMINADO LOS startContent DE LOS INPUTS ---
    return (
        <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="md" backdrop="blur" className="bg-background">
            <DrawerContent>
                <DrawerHeader className="border-b border-default-100 px-6 py-5 bg-background/80 backdrop-blur-md z-10">
                    <div className="flex justify-between items-center w-full">
                        <h2 className="text-xl font-bold">{mode === 'create' ? 'Nuevo Usuario' : 'Editar Usuario'}</h2>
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
                            errorMessage={fieldErrors.name[0]}
                            value={formData.name}
                            onValueChange={(value) => handleInputChange('name', value)}
                            placeholder="Nombre completo"
                            variant="flat"
                            // startContent eliminado
                        />
                        <Input
                            label="Correo electrónico"
                            isRequired
                            isClearable
                            type="email"
                            isInvalid={fieldErrors.email.length > 0}
                            errorMessage={fieldErrors.email[0]}
                            value={formData.email}
                            onValueChange={(value) => handleInputChange('email', value)}
                            variant="flat"
                            // startContent eliminado
                        />
                        <Input
                            label="Teléfono"
                            isClearable
                            isInvalid={fieldErrors.phoneNumber.length > 0}
                            errorMessage={fieldErrors.phoneNumber[0]}
                            value={formData.phoneNumber}
                            onValueChange={(value) => handleInputChange('phoneNumber', value)}
                            variant="flat"
                            // startContent eliminado
                        />
                        <Select
                            label="Rol"
                            isRequired
                            selectedKeys={formData.roleId ? [formData.roleId] : []}
                            onSelectionChange={(keys) => handleInputChange('roleId', Array.from(keys)[0] || '')}
                            isInvalid={fieldErrors.roleId.length > 0}
                            errorMessage={fieldErrors.roleId[0]}
                            variant="flat"
                            // startContent eliminado
                        >
                            {roles.map((role) => (
                                <SelectItem key={role.id} value={role.id}>
                                    {role.name}
                                </SelectItem>
                            ))}
                        </Select>
                        <Input
                            label="Dirección (Opcional)"
                            isClearable
                            value={formData.deliveryAddress}
                            onValueChange={(value) => handleInputChange('deliveryAddress', value)}
                            variant="flat"
                            // startContent eliminado
                        />
                        <Input
                            label="Zona (Opcional)"
                            isClearable
                            value={formData.deliveryZone}
                            onValueChange={(value) => handleInputChange('deliveryZone', value)}
                            variant="flat"
                            // startContent eliminado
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
                        {mode === 'create' ? 'Registrar' : 'Guardar Cambios'}
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    )
}

// =====================================================================
// PANTALLA PRINCIPAL
// =====================================================================
const UsersPage = () => {
    const [page, setPage] = useState(1)
    const [rowsPerPage, setRowsPerPage] = useState(10) // Ajustado a 10 para filas
    const [sortOption, setSortOption] = useState({ value: 'name', label: 'Nombre' })
    const [searchValue, setSearchValue] = useState('')
    const [selectedUser, setSelectedUser] = useState(null)
    const [drawerMode, setDrawerMode] = useState('create')
    const [roles, setRoles] = useState([])

    const { isOpen: isFiltersOpen, onOpen: onFiltersOpen, onClose: onFiltersClose } = useDisclosure()
    const { isOpen: isCreateDrawerOpen, onOpen: onCreateDrawerOpen, onClose: onCreateDrawerClose } = useDisclosure()
    const { isOpen: isEditDrawerOpen, onOpen: onEditDrawerOpen, onClose: onEditDrawerClose } = useDisclosure()
    const { isOpen: isStatusModalOpen, onOpen: onStatusModalOpen, onClose: onStatusModalClose } = useDisclosure()

    const sortOptions = [
        { label: 'Nombre', value: 'name' },
        { label: 'Email', value: 'email' },
    ]

    const rowsOptions = [
        { label: '5', value: 5 },
        { label: '10', value: 10 },
        { label: '25', value: 25 },
        { label: '50', value: 50 },
    ]

    const sortDirection = sortOption.value === 'name' || sortOption.value === 'email' ? 'asc' : 'desc'
    const swrKey = `/user/read?page=${page - 1}&size=${rowsPerPage}&sort=${sortOption.value},${sortDirection}${searchValue ? `&name=${encodeURIComponent(searchValue)}` : ''}`

    const { data: message, error, isLoading: swrLoading, mutate: mutateUsers } = useSWR(swrKey, apiFetcher, { keepPreviousData: true })

    useEffect(() => {
        const fetchRoles = async () => {
            try {
                const response = await getRoles()
                setRoles(response.result || [])
            } catch (error) {
                console.error('Error fetching roles:', error)
            }
        }
        fetchRoles()
    }, [])

    useEffect(() => {
        setPage(1)
    }, [searchValue, rowsPerPage, sortOption])

    const handleOpenCreate = () => {
        setDrawerMode('create')
        setSelectedUser(null)
        onCreateDrawerOpen()
    }

    const handleOpenEdit = async (user) => {
        try {
            const response = await getUser(user.id)
            setSelectedUser(response.result)
            setDrawerMode('edit')
            onEditDrawerOpen()
        } catch (error) {
            addToast({ title: 'Error', description: 'No se pudo cargar el usuario', color: 'danger' })
        }
    }

    const handleStatusChange = async (userId) => {
        try {
            await changeUserStatus(userId)
            addToast({
                title: 'Estado actualizado',
                description: 'El estado ha sido cambiado',
                color: 'success',
                icon: <IoCheckmarkCircleOutline className="size-6" />,
            })
            onStatusModalClose()
            mutateUsers()
        } catch (error) {
            addToast({ title: 'Error', description: 'Error al cambiar estado', color: 'danger' })
        }
    }

    const pageResult = message?.result
    const pageInfo = pageResult?.page
    const totalPages = pageInfo?.totalPages ?? 0
    const users = pageResult?.content ?? []
    const filteredAndSortedItems = useMemo(() => users, [users])

    const getRoleName = (id) => {
        if (!id) return 'Sin rol'
        const role = roles.find((r) => r.id === id)
        return role ? role.name : 'Sin rol'
    }

    if (error) return <div className="p-8 flex justify-center text-danger">Error al cargar usuarios.</div>

    return (
        <div className="h-full w-full px-[4%] sm:px-[8%] py-12 flex flex-col gap-8 bg-transparent">
            {/* HEADER */}
            <div className="flex flex-col gap-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Usuarios</h1>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <Button isIconOnly variant="light" radius="sm" onPress={onFiltersOpen}>
                            <IoFilterOutline className="size-5 text-primary" />
                        </Button>
                        <div className="flex-1 md:w-72">
                            <Input
                                label="Buscar..."
                                className="max-w-md"
                                placeholder="Nombre, email..."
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

            {/* CONTENIDO TIPO TABLA (Usando Cards como filas) */}
            {swrLoading && users.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4">
                    <Spinner size="lg" color="primary" />
                    <p className="text-default-500 animate-pulse">Cargando usuarios...</p>
                </div>
            ) : users.length > 0 ? (
                <ScrollShadow className="flex-1 -mx-2 px-2" size={20}>
                    {/* Cambiado de grid a flex-col para filas */}
                    <div className="flex flex-col gap-3 pb-4">
                        {filteredAndSortedItems.map((item) => {
                            const roleName = item.roleName || getRoleName(item.roleId)

                            return (
                                <Card
                                    key={item.id}
                                    className="w-full hover:bg-default-50 transition-colors border border-transparent hover:border-primary/20"
                                    radius="lg"
                                    isPressable
                                    onPress={() => handleOpenEdit(item)}
                                >
                                    {/* CardBody como fila (flex-row) */}
                                    <CardBody className="flex flex-col sm:flex-row items-center justify-between p-3 gap-4">
                                        {/* Izquierda: Avatar e Info Principal */}
                                        <div className="flex items-center gap-4 w-full sm:w-auto overflow-hidden">
                                            {/* Avatar Placeholder */}
                                            <div className="shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                <IoPersonOutline className="size-5" />
                                            </div>

                                            {/* Info Texto */}
                                            <div className="flex flex-col min-w-0">
                                                <h3 className="font-bold text-medium text-foreground truncate" title={item.name}>
                                                    {item.name}
                                                </h3>
                                                <p className="text-tiny text-default-500 truncate" title={item.email}>
                                                    {item.email}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Centro/Derecha: Datos Extra, Badges y Acciones */}
                                        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                                            {/* Info oculta en móviles muy pequeños */}
                                            <div className="hidden md:flex flex-col items-end text-tiny text-default-400">
                                                <span>{item.phoneNumber || 'Sin teléfono'}</span>
                                                <span className="truncate max-w-[150px]">{item.deliveryZone}</span>
                                            </div>

                                            {/* Badges */}
                                            <div className="flex items-center gap-2">
                                                <Chip size="sm" color="secondary" variant="flat">
                                                    {roleName}
                                                </Chip>
                                                {!item.status && (
                                                    <Chip size="sm" color="danger" variant="dot" className="border-none">
                                                        Inactivo
                                                    </Chip>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-3 pl-2 border-l border-default-200" onClick={(e) => e.stopPropagation()}>
                                                <Switch
                                                    size="sm"
                                                    color="success"
                                                    isSelected={item.status}
                                                    onValueChange={() => {
                                                        setSelectedUser(item)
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
                            )
                        })}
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
                        <IoPersonOutline className="size-16 text-default-300" />
                    </div>
                    <h3 className="text-xl font-medium text-foreground">No se encontraron usuarios</h3>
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

            {/* MODALES Y DRAWERS */}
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

            <CreateEditUserDrawer
                isOpen={drawerMode === 'create' ? isCreateDrawerOpen : isEditDrawerOpen}
                onClose={drawerMode === 'create' ? onCreateDrawerClose : onEditDrawerClose}
                mode={drawerMode}
                user={selectedUser}
                roles={roles}
                onUserSaved={mutateUsers}
                isLoading={swrLoading}
            />

            <Modal isOpen={isStatusModalOpen} onClose={onStatusModalClose} placement="center" backdrop="blur">
                <ModalContent>
                    <ModalHeader className="px-6 pt-6 pb-4">
                        <h2 className="text-xl font-bold">Confirmar cambio de estado</h2>
                    </ModalHeader>
                    <ModalBody className="px-6 pb-6">
                        <p className="text-default-500">
                            ¿Estás seguro de que deseas {selectedUser?.status ? 'deshabilitar' : 'habilitar'} al usuario{' '}
                            <span className="text-foreground font-bold">{selectedUser?.name}</span>?
                        </p>
                    </ModalBody>
                    <ModalFooter className="px-6 pb-6">
                        <Button color="danger" variant="light" onPress={onStatusModalClose} className="font-medium">
                            Cancelar
                        </Button>
                        <Button color="primary" className="font-bold" onPress={() => selectedUser && handleStatusChange(selectedUser.id)}>
                            Confirmar
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </div>
    )
}

export default UsersPage
