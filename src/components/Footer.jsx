import { Link } from 'react-router-dom'
import {
    IoLogoFacebook,
    IoLogoTwitter,
    IoLogoInstagram,
    IoLogoYoutube,
    IoHelpCircleOutline,
    IoShieldCheckmarkOutline,
    IoCardOutline,
    IoCarOutline,
} from 'react-icons/io5'

const Footer = () => {
    return (
        <footer className="bg-secondary-50 mt-auto">
            <div className="mx-auto px-[4%] sm:px-[8%] py-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* About */}
                    <div>
                        <h3 className="text-foreground font-bold text-lg mb-4">Sobre MGS</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/about" className="hover:text-secondary transition-colors">
                                    Quiénes somos
                                </Link>
                            </li>
                            <li>
                                <Link to="/contact" className="hover:text-secondary transition-colors">
                                    Contacto
                                </Link>
                            </li>
                            <li>
                                <Link to="/careers" className="hover:text-secondary transition-colors">
                                    Trabaja con nosotros
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Help */}
                    <div>
                        <h3 className="text-foreground font-bold text-lg mb-4">Ayuda</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/help" className="hover:text-secondary transition-colors flex items-center gap-2">
                                    <IoHelpCircleOutline className="size-4" />
                                    Centro de ayuda
                                </Link>
                            </li>
                            <li>
                                <Link to="/shipping" className="hover:text-secondary transition-colors flex items-center gap-2">
                                    <IoCarOutline className="size-4" />
                                    Envíos y entregas
                                </Link>
                            </li>
                            <li>
                                <Link to="/returns" className="hover:text-secondary transition-colors">
                                    Devoluciones
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Security */}
                    <div>
                        <h3 className="text-foreground font-bold text-lg mb-4">Seguridad</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link to="/security" className="hover:text-secondary transition-colors flex items-center gap-2">
                                    <IoShieldCheckmarkOutline className="size-4" />
                                    Compra segura
                                </Link>
                            </li>
                            <li>
                                <Link to="/privacy" className="hover:text-secondary transition-colors">
                                    Privacidad
                                </Link>
                            </li>
                            <li>
                                <Link to="/terms" className="hover:text-secondary transition-colors">
                                    Términos y condiciones
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Payment */}
                    <div>
                        <h3 className="text-foreground font-bold text-lg mb-4">Métodos de pago</h3>
                        <div className="flex flex-col gap-2 text-sm">
                            <div className="flex items-center gap-2">
                                <IoCardOutline className="size-5" />
                                <span>Tarjetas de crédito/débito</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <IoCardOutline className="size-5" />
                                <span>Efectivo</span>
                            </div>
                        </div>
                        <div className="mt-4">
                            <h4 className="text-foreground font-semibold mb-2">Síguenos</h4>
                            <div className="flex gap-3">
                                <a
                                    href="#"
                                    className="w-8 h-8 bg-secondary-200 rounded-full flex items-center justify-center hover:bg-secondary-500 transition-colors"
                                >
                                    <IoLogoFacebook className="size-4" />
                                </a>
                                <a
                                    href="#"
                                    className="w-8 h-8 bg-secondary-200 rounded-full flex items-center justify-center hover:bg-secondary-500 transition-colors"
                                >
                                    <IoLogoTwitter className="size-4" />
                                </a>
                                <a
                                    href="#"
                                    className="w-8 h-8 bg-secondary-200 rounded-full flex items-center justify-center hover:bg-secondary-500 transition-colors"
                                >
                                    <IoLogoInstagram className="size-4" />
                                </a>
                                <a
                                    href="#"
                                    className="w-8 h-8 bg-secondary-200 rounded-full flex items-center justify-center hover:bg-secondary-500 transition-colors"
                                >
                                    <IoLogoYoutube className="size-4" />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-8 pt-8 border-t border-secondary-100 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-default-900">© 2025 MGS. Todos los derechos reservados.</p>
                </div>
            </div>
        </footer>
    )
}

export default Footer
