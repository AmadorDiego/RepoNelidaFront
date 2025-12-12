import { Input as HeroInput } from '@heroui/react'

const defaultProps = {
    size: 'lg',
    radius: 'sm',
    variant: 'flat',
    labelPlacement: 'outside',
    classNames: {
        label: '!text-current',
        errorMessage: 'whitespace-pre-line',
        mainWrapper: 'group-data-[invalid=true]:animate-shake',
        input: 'placeholder:text-neutral-500',
        inputWrapper:
            'caret-primary group-data-[invalid=true]:caret-danger group-data-[invalid=true]:bg-default-100! group-data-[focus=true]:group-data-[invalid=true]:bg-default-200! group-data-[hover=true]:group-data-[invalid=true]:bg-default-200!',
    },
}

const Input = (props) => {
    // Combinamos los props por defecto con los props que se pasen al componente.
    // Los 'props' que pases (como 'type' o 'label') sobrescribirán a 'defaultProps'
    // si hay un conflicto (excepto 'classNames' que se combina).
    const combinedProps = {
        ...defaultProps,
        ...props,
        classNames: {
            ...defaultProps.classNames,
            ...props.classNames, // Permite sobreescribir o añadir classNames específicos si es necesario
        },
    }

    return <HeroInput {...combinedProps} />
}

export default Input
