import { Button } from '@heroui/react'
import { useTheme } from '@heroui/use-theme'
import { IoMoon, IoSunny } from 'react-icons/io5'

export default function ThemeSwitcher() {
    const { theme, setTheme } = useTheme()

    const toggleTheme = () => {
        setTheme(theme === 'dark' ? 'light' : 'dark')
    }

    return (
        <Button
            isIconOnly
            variant="light"
            size="lg"
            radius="sm"
            className="bg-transparent text-primary"
            onPress={toggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
        >
            {theme === 'dark' ? <IoSunny className="size-6" /> : <IoMoon className="size-6" />}
        </Button>
    )
}
