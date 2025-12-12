import { Chip } from '@heroui/react'
import { IoCheckmarkCircle, IoCloseCircle, IoRemoveCircle, IoWarning } from 'react-icons/io5'

export const getToastConfig = (type) => {
    const configs = {
        SUCCESS: { color: 'success', icon: <IoCheckmarkCircle className="size-6" /> },
        WARNING: { color: 'warning', icon: <IoWarning className="size-6" /> },
        ERROR: { color: 'danger', icon: <IoCloseCircle className="size-6" /> },
    }
    return configs[type] || configs.ERROR
}

export const renderStatus = (status) => {
    const color = status ? 'primary' : 'danger'
    const text = status ? 'Activo' : 'Inactivo'
    const icon = status ? <IoCheckmarkCircle className="size-6" /> : <IoRemoveCircle className="size-6" />

    return (
        <Chip color={color} size="lg" variant="flat" startContent={icon} radius="sm">
            {text}
        </Chip>
    )
}
