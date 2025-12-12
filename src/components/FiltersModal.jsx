import { Modal, ModalContent, ModalHeader, ModalBody, Button, RadioGroup, Radio } from '@heroui/react'
import { IoCloseOutline } from 'react-icons/io5'

const FiltersModal = ({ isOpen, onClose, sortOption, setSortOption, rowsPerPage, setRowsPerPage, setPage, sortOptions, rowsOptions }) => {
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
                        {/* ORDENAR POR */}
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

                        {/* FILAS POR PÁGINA */}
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

export default FiltersModal

