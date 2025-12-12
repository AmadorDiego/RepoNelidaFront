import { useState, useEffect } from 'react'

export const useBreakpoint = (breakpoint) => {
    const [isBelowBreakpoint, setIsBelowBreakpoint] = useState(() => {
        return typeof window !== 'undefined' ? window.innerWidth < breakpoint : false
    })

    useEffect(() => {
        if (typeof window === 'undefined') return

        const handleResize = () => {
            setIsBelowBreakpoint(window.innerWidth < breakpoint)
        }

        // Usar ResizeObserver para mejor performance
        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                handleResize()
            }
        })

        observer.observe(document.documentElement)

        // También mantener el event listener para compatibilidad
        window.addEventListener('resize', handleResize)

        // Disparar un cálculo inicial
        handleResize()

        return () => {
            observer.disconnect()
            window.removeEventListener('resize', handleResize)
        }
    }, [breakpoint])

    return isBelowBreakpoint
}
