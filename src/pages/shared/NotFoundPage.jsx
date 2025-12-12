import { IoCloudOffline } from 'react-icons/io5'
import { useLocation } from 'react-router-dom'

const NotFoundPage = () => {
    const location = useLocation()

    return (
        <div className="flex w-full h-full justify-center items-center">
            <div className="flex flex-col items-center px-4 text-center max-w-2xl">
                <IoCloudOffline className="size-16" />
                <h1 className="pt-8">
                    Lo sentimos, la URL solicitada <span className="bg-primary text-primary-foreground p-1 rounded-small mx-2">{location.pathname}</span> no se
                    encontró en el servidor
                </h1>
            </div>
        </div>
    )
}

export default NotFoundPage
