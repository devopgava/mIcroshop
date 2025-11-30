export default function Dashboard() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Resumen</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Stats Cards Placeholders */}
                {[
                    { label: 'Ventas hoy', value: '0,00 €' },
                    { label: 'Pedidos pendientes', value: '0' },
                    { label: 'Productos activos', value: '0' },
                ].map((stat) => (
                    <div key={stat.label} className="bg-white p-6 rounded-xl border border-zinc-100 shadow-sm">
                        <p className="text-sm font-medium text-zinc-500">{stat.label}</p>
                        <p className="mt-2 text-3xl font-bold text-zinc-900">{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-xl border border-zinc-100 shadow-sm p-8 text-center">
                <h3 className="text-lg font-medium text-zinc-900">Tu tienda está vacía</h3>
                <p className="mt-1 text-zinc-500">Empieza añadiendo tu primer producto.</p>
                <button className="mt-4 bg-zinc-900 text-white px-6 py-2.5 rounded-full font-medium hover:bg-zinc-800 transition-all">
                    Crear Producto
                </button>
            </div>
        </div>
    );
}
