import { useEffect, useState } from 'react';
import { Outlet, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ShoppingBag, X, Minus, Plus, Trash2, Loader2 } from 'lucide-react';
import { useCart } from '../lib/cart';

export default function StoreLayout() {
    const { slug } = useParams();
    const [store, setStore] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const { items, isOpen, toggleCart, removeItem, updateQuantity, total } = useCart();

    const handleCheckout = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase.functions.invoke('stripe-checkout', {
                body: {
                    items,
                    storeId: store.id,
                    returnUrl: window.location.href,
                },
            });

            if (error) throw error;
            if (data?.url) {
                window.location.href = data.url;
            }
        } catch (error) {
            console.error('Error creating checkout session:', error);
            alert('Error al iniciar el pago. Inténtalo de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    const handleBizum = async () => {
        try {
            setLoading(true);
            // Generate a unique order ID (mock)
            const orderId = Date.now().toString().slice(-12);

            const { data, error } = await supabase.functions.invoke('bizum-pay', {
                body: {
                    amount: total(),
                    orderId,
                    storeId: store.id,
                    returnUrl: window.location.origin,
                },
            });

            if (error) throw error;

            if (data) {
                // Create a hidden form and submit it to Redsys
                const form = document.createElement('form');
                form.setAttribute('method', 'POST');
                form.setAttribute('action', data.url);

                const paramsInput = document.createElement('input');
                paramsInput.setAttribute('type', 'hidden');
                paramsInput.setAttribute('name', 'Ds_SignatureVersion');
                paramsInput.setAttribute('value', data.version);
                form.appendChild(paramsInput);

                const paramsData = document.createElement('input');
                paramsData.setAttribute('type', 'hidden');
                paramsData.setAttribute('name', 'Ds_MerchantParameters');
                paramsData.setAttribute('value', data.params);
                form.appendChild(paramsData);

                const signatureInput = document.createElement('input');
                signatureInput.setAttribute('type', 'hidden');
                signatureInput.setAttribute('name', 'Ds_Signature');
                signatureInput.setAttribute('value', data.signature);
                form.appendChild(signatureInput);

                document.body.appendChild(form);
                form.submit();
            }
        } catch (error) {
            console.error('Error starting Bizum payment:', error);
            alert('Error al iniciar Bizum. Inténtalo de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (slug) fetchStore();
    }, [slug]);

    const fetchStore = async () => {
        const { data } = await supabase
            .from('stores')
            .select('*')
            .eq('slug', slug)
            .single();
        setStore(data);
    };

    if (!store && !slug) return <div className="p-8 text-center">Tienda no encontrada</div>;

    return (
        <div className="min-h-screen bg-white font-sans text-zinc-900">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-zinc-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {store?.logo_url && (
                            <img src={store.logo_url} alt="" className="h-8 w-8 rounded-full object-cover" />
                        )}
                        <h1 className="font-bold text-xl tracking-tight">{store?.name || 'MicroShop'}</h1>
                    </div>

                    <button
                        onClick={toggleCart}
                        className="relative p-2 hover:bg-zinc-100 rounded-full transition-colors"
                    >
                        <ShoppingBag className="h-6 w-6 text-zinc-900" />
                        {items.length > 0 && (
                            <span className="absolute top-0 right-0 h-5 w-5 bg-black text-white text-xs font-bold flex items-center justify-center rounded-full">
                                {items.reduce((acc, item) => acc + item.quantity, 0)}
                            </span>
                        )}
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main>
                <Outlet context={{ store }} />
            </main>

            {/* Cart Drawer */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                        onClick={toggleCart}
                    />

                    {/* Drawer */}
                    <div className="relative w-full max-w-md bg-white shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
                        <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
                            <h2 className="text-lg font-bold">Tu Carrito</h2>
                            <button onClick={toggleCart} className="p-2 hover:bg-zinc-100 rounded-full">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-6">
                            {items.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
                                    <ShoppingBag className="h-12 w-12 opacity-20" />
                                    <p>El carrito está vacío</p>
                                    <button
                                        onClick={toggleCart}
                                        className="text-sm font-medium text-black underline underline-offset-4"
                                    >
                                        Seguir comprando
                                    </button>
                                </div>
                            ) : (
                                items.map((item) => (
                                    <div key={item.id} className="flex gap-4">
                                        <div className="h-20 w-20 bg-zinc-100 rounded-lg overflow-hidden flex-shrink-0">
                                            {item.image_url && (
                                                <img src={item.image_url} alt="" className="h-full w-full object-cover" />
                                            )}
                                        </div>
                                        <div className="flex-1 flex flex-col justify-between">
                                            <div className="flex justify-between items-start">
                                                <h3 className="font-medium text-sm line-clamp-2">{item.name}</h3>
                                                <button
                                                    onClick={() => removeItem(item.id)}
                                                    className="text-zinc-400 hover:text-red-500"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                            <div className="flex items-center justify-between mt-2">
                                                <div className="flex items-center gap-3 border border-zinc-200 rounded-full px-2 py-1">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        className="p-1 hover:text-black text-zinc-500"
                                                    >
                                                        <Minus className="h-3 w-3" />
                                                    </button>
                                                    <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="p-1 hover:text-black text-zinc-500"
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                    </button>
                                                </div>
                                                <p className="font-medium">{(item.price * item.quantity).toFixed(2)} €</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {items.length > 0 && (
                            <div className="p-6 border-t border-zinc-100 bg-zinc-50 space-y-4">
                                <div className="flex items-center justify-between text-lg font-bold">
                                    <span>Total</span>
                                    <span>{total().toFixed(2)} €</span>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={handleCheckout}
                                        disabled={loading}
                                        className="bg-black text-white py-3.5 rounded-full font-bold hover:bg-zinc-800 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Tarjeta'}
                                    </button>
                                    <button
                                        onClick={handleBizum}
                                        disabled={loading}
                                        className="bg-emerald-600 text-white py-3.5 rounded-full font-bold hover:bg-emerald-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Bizum'}
                                    </button>
                                </div>
                                <p className="text-xs text-center text-zinc-500">
                                    Pagos seguros procesados por Stripe y Redsys.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

