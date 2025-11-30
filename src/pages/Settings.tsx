import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Save, Store } from 'lucide-react';

export default function Settings() {
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        primary_color: '#000000',
        currency: 'EUR',
    });

    useEffect(() => {
        fetchStore();
    }, []);

    const fetchStore = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data, error } = await supabase
                .from('stores')
                .select('*')
                .eq('id', session.user.id)
                .single();

            if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "no rows returned"

            if (data) {
                setFormData({
                    name: data.name,
                    slug: data.slug,
                    description: data.description || '',
                    primary_color: data.primary_color || '#000000',
                    currency: data.currency || 'EUR',
                });
            }
        } catch (error) {
            console.error('Error fetching store:', error);
        } finally {
            setFetching(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) throw new Error('No session');

            const storeData = {
                id: session.user.id,
                ...formData,
                updated_at: new Date().toISOString(),
            };

            const { error } = await supabase
                .from('stores')
                .upsert(storeData);

            if (error) throw error;
            alert('Configuración guardada correctamente');
        } catch (error) {
            console.error('Error saving settings:', error);
            alert('Error al guardar. Puede que el SLUG ya esté en uso.');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-zinc-100 rounded-full">
                    <Store className="h-6 w-6 text-zinc-900" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Configuración de la Tienda</h1>
                    <p className="text-sm text-zinc-500">Define cómo ven tus clientes tu marca.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 rounded-2xl border border-zinc-100 shadow-sm">
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-zinc-700">Nombre de la Tienda</label>
                        <input
                            required
                            type="text"
                            value={formData.name}
                            onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                            className="w-full border border-zinc-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-zinc-900 focus:outline-none transition-all"
                            placeholder="Ej: Artesanías María"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-zinc-700">URL de la tienda (Slug)</label>
                        <div className="flex items-center">
                            <span className="px-4 py-2.5 bg-zinc-50 border border-r-0 border-zinc-200 rounded-l-lg text-zinc-500 text-sm">
                                microshop.app/s/
                            </span>
                            <input
                                required
                                type="text"
                                value={formData.slug}
                                onChange={e => setFormData(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                                className="flex-1 border border-zinc-200 rounded-r-lg px-4 py-2.5 focus:ring-2 focus:ring-zinc-900 focus:outline-none transition-all"
                                placeholder="artesanias-maria"
                            />
                        </div>
                        <p className="text-xs text-zinc-500">Identificador único para tu tienda.</p>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-zinc-700">Descripción</label>
                        <textarea
                            rows={3}
                            value={formData.description}
                            onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            className="w-full border border-zinc-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-zinc-900 focus:outline-none transition-all resize-none"
                            placeholder="Breve descripción de lo que vendes..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-zinc-700">Color Principal</label>
                            <div className="flex gap-3">
                                <input
                                    type="color"
                                    value={formData.primary_color}
                                    onChange={e => setFormData(prev => ({ ...prev, primary_color: e.target.value }))}
                                    className="h-10 w-10 rounded-lg border border-zinc-200 cursor-pointer"
                                />
                                <input
                                    type="text"
                                    value={formData.primary_color}
                                    onChange={e => setFormData(prev => ({ ...prev, primary_color: e.target.value }))}
                                    className="flex-1 border border-zinc-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-zinc-900 focus:outline-none transition-all uppercase"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-zinc-700">Moneda</label>
                            <select
                                value={formData.currency}
                                onChange={e => setFormData(prev => ({ ...prev, currency: e.target.value }))}
                                className="w-full border border-zinc-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-zinc-900 focus:outline-none transition-all bg-white"
                            >
                                <option value="EUR">EUR (€)</option>
                                <option value="USD">USD ($)</option>
                                <option value="MXN">MXN ($)</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="pt-4 flex items-center justify-end border-t border-zinc-100">
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-zinc-900 text-white px-8 py-2.5 rounded-full font-medium hover:bg-zinc-800 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Guardar Configuración
                    </button>
                </div>
            </form>
        </div>
    );
}
