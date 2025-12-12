import { IoCheckmarkCircle, IoCloseCircle, IoWarning } from 'react-icons/io5'
import { useLocation } from 'react-router-dom'

export function getIsActive(path) {
    const location = useLocation()

    if (path === '/App') {
        return location.pathname === path
    }

    return location.pathname === path || location.pathname.startsWith(`${path}/`)
}

export const getInitials = (name) => {
    if (!name || typeof name !== 'string') return 'U'

    return (
        name
            .split(' ')
            .map((word) => word.charAt(0))
            .filter((char, index, array) => char && char !== '')
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'U'
    )
}
