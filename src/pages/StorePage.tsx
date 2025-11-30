import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useCart } from '../lib/cart';
import { Loader2, Plus } from 'lucide-react';

export default function StorePage() {
    const { store } = useOutletContext<any>();
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { addItem } = useCart();

    useEffect(() => {
        if (store?.id) {
            fetchProducts();
        }
    }, [store?.id]);

    const fetchProducts = async () => {
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('store_id', store.id)
                .eq('is_active', true)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setProducts(data || []);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[50vh] flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-zinc-300" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Hero / Description */}
            {store?.description && (
                <div className="mb-12 max-w-2xl">
                    <p className="text-lg text-zinc-600 leading-relaxed">{store.description}</p>
                </div>
            )}

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12">
                {products.map((product) => (
                    <div key={product.id} className="group">
                        <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl bg-zinc-100 relative">
                            {product.image_url ? (
                                <img
                                    src={product.image_url}
                                    alt={product.name}
                                    className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                                />
                            ) : (
                                <div className="h-full w-full flex items-center justify-center text-zinc-300">
                                    No Image
                                </div>
                            )}

                            {/* Quick Add Button */}
                            <button
                                onClick={() => addItem(product, store.id)}
                                className="absolute bottom-4 right-4 h-10 w-10 bg-white rounded-full shadow-lg flex items-center justify-center text-black opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-black hover:text-white"
                            >
                                <Plus className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-1">
                            <h3 className="text-sm font-medium text-zinc-900">{product.name}</h3>
                            <p className="text-sm text-zinc-500">{product.price.toFixed(2)} €</p>
                        </div>
                    </div>
                ))}
            </div>

            {products.length === 0 && (
                <div className="text-center py-24">
                    <p className="text-zinc-500">Esta tienda aún no tiene productos disponibles.</p>
                </div>
            )}
        </div>
    );
}
