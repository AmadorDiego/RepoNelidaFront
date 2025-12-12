import { Card, CardBody, Spinner } from '@heroui/react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { IoCubeOutline, IoReceiptOutline, IoPeopleOutline, IoCashOutline } from 'react-icons/io5'
import useSWR from 'swr'
import { apiFetcher } from '../../service/config/apiFetcher'

const DashboardPage = () => {
    const navigate = useNavigate()
    const { data: ordersData } = useSWR('/order/read?page=0&size=1', apiFetcher)
    const { data: productsData } = useSWR('/product/read?page=0&size=1', apiFetcher)
    const { data: usersData } = useSWR('/user/read?page=0&size=1', apiFetcher)

    const totalOrders = ordersData?.result?.page?.totalElements || 0
    const totalProducts = productsData?.result?.page?.totalElements || 0
    const totalUsers = usersData?.result?.page?.totalElements || 0

    const stats = [
        {
            title: 'Total Pedidos',
            value: totalOrders,
            icon: <IoReceiptOutline className="size-8" />,
            color: 'primary',
            route: '/Orders',
        },
        {
            title: 'Total Productos',
            value: totalProducts,
            icon: <IoCubeOutline className="size-8" />,
            color: 'secondary',
            route: '/Products',
        },
        {
            title: 'Total Usuarios',
            value: totalUsers,
            icon: <IoPeopleOutline className="size-8" />,
            color: 'success',
            route: '/Users',
        },
        {
            title: 'Ventas Totales',
            value: '$0.00',
            icon: <IoCashOutline className="size-8" />,
            color: 'warning',
            route: '/Sales',
        },
    ]

    return (
        <div className="flex flex-col h-full w-full bg-transparent px-[4%] sm:px-[8%] py-12">
            <div className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold">Dashboard Administrativo</h1>
                <p className="text-default-500 mt-2">Resumen general del sistema</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, index) => (
                    <Card
                        key={index}
                        shadow="sm"
                        radius="sm"
                        className={`bg-background ${stat.route ? 'cursor-pointer hover:shadow-md transition-shadow duration-200' : ''}`}
                        isPressable={!!stat.route}
                        onPress={() => stat.route && navigate(stat.route)}
                    >
                        <CardBody className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-default-500 text-sm">{stat.title}</p>
                                    <p className="text-2xl font-bold mt-2">{stat.value}</p>
                                </div>
                                <div className={`text-${stat.color}`}>{stat.icon}</div>
                            </div>
                        </CardBody>
                    </Card>
                ))}
            </div>
        </div>
    )
}

export default DashboardPage
