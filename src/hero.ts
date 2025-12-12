import { heroui } from '@heroui/react'

export default heroui({
    themes: {
        light: {
            colors: {
                default: {
                    50: '#ffffff',
                    100: '#f5f5f5',
                    200: '#e8e8e8',
                    300: '#dedede',
                    400: '#d4d4d4',
                    500: '#c9c9c9',
                    600: '#bfbfbf',
                    700: '#b5b5b5',
                    800: '#a8a8a8',
                    900: '#9e9e9e',
                    foreground: '#000',
                    DEFAULT: '#ffffff',
                },
                // Primary: Shonen Orange (Luz)
                primary: {
                    50: '#FFF0E5',
                    100: '#FFD6C2',
                    200: '#FFB394',
                    300: '#FF8F66',
                    400: '#FF6B3D',
                    500: '#FF4500',
                    600: '#CC3700',
                    700: '#992900',
                    800: '#661C00',
                    900: '#330E00',
                    foreground: '#ffffff',
                    DEFAULT: '#FF4500',
                },
                // Secondary: Kaiju Green (Luz - Vibrante)
                secondary: {
                    50: '#E6F9ED',
                    100: '#C2F0D6',
                    200: '#9AE7BC',
                    300: '#72DDA2',
                    400: '#4AD489',
                    500: '#00C853',
                    600: '#00B44B',
                    700: '#00A042',
                    800: '#008C3A',
                    900: '#007831',
                    foreground: '#ffffff',
                    DEFAULT: '#00C853',
                },

                background: '#ffffff',
                foreground: '#000000',

                content1: { DEFAULT: '#ffffff', foreground: '#000' },
                content2: { DEFAULT: '#f5f5f5', foreground: '#000' },
                content3: { DEFAULT: '#e8e8e8', foreground: '#000' },
                content4: { DEFAULT: '#dedede', foreground: '#000' },

                overlay: '#000000',
                focus: 'transparent',
            },
        },

        dark: {
            colors: {
                default: {
                    50: '#1b1b1b',
                    100: '#252525',
                    200: '#303030',
                    300: '#3a3a3a',
                    400: '#454545',
                    500: '#505050',
                    600: '#5a5a5a',
                    700: '#656565',
                    800: '#707070',
                    900: '#7a7a7a',
                    foreground: '#fff',
                    DEFAULT: '#1b1b1b',
                },
                // Primary: Shonen Orange (Dark - Ligeramente más profundo)
                primary: {
                    50: '#330E00',
                    100: '#661C00',
                    200: '#992900',
                    300: '#CC3700',
                    400: '#FF4500',
                    500: '#FF6B3D',
                    600: '#FF8F66',
                    700: '#FFB394',
                    800: '#FFD6C2',
                    900: '#FFF0E5',
                    foreground: '#ffffff',
                    DEFAULT: '#FF6B3D',
                },
                // Secondary: Dark Kaiju Green (Dark - MÁS OSCURO AHORA)
                // Se ha cambiado para ser un verde esmeralda profundo en lugar de menta
                secondary: {
                    50: '#003314', // Muy oscuro (casi negro verdoso)
                    100: '#004D1F',
                    200: '#006629',
                    300: '#008033',
                    400: '#00993D',
                    500: '#00B44B', // DEFAULT: Verde sólido oscuro (antes era #4AD489)
                    600: '#00CF56',
                    700: '#33D978',
                    800: '#66E29A',
                    900: '#99ECBB',
                    foreground: '#ffffff', // Texto blanco obligatorio por el fondo oscuro
                    DEFAULT: '#00B44B',
                },

                background: '#1b1b1b',
                foreground: '#ffffff',

                content1: { DEFAULT: '#252525', foreground: '#fff' },
                content2: { DEFAULT: '#303030', foreground: '#fff' },
                content3: { DEFAULT: '#3a3a3a', foreground: '#fff' },
                content4: { DEFAULT: '#454545', foreground: '#fff' },

                overlay: '#000000',
                focus: 'transparent',
            },
        },
    },
    layout: {
        disabledOpacity: '0.4',
        fontSize: {
            small: '1rem',
        },
        lineHeight: {
            small: '1.50rem',
        },
    },
})
