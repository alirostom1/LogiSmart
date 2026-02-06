import { useEffect, useState } from "react";
import { productService } from "../../../services/productService";
import type { ProductResponse, CreateProductRequest } from "../../../types";
import { extractErrorMessage } from "../../../lib/errorUtils";

export const MyProducts = () => {
    const [products, setProducts] = useState<ProductResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState<CreateProductRequest>({
        name: "",
        description: "",
        category: "",
        unitPrice: 0,
        weight: 0,
    });

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const res = await productService.getMyProducts();
            if (res?.success && res.data) {
                setProducts(res.data.content || []);
            }
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur de chargement des produits"));
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await productService.createProduct(formData);
            setShowModal(false);
            setFormData({ name: "", description: "", category: "", unitPrice: 0, weight: 0 });
            loadProducts();
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur lors de la création du produit"));
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) return;
        try {
            await productService.deleteProduct(id);
            loadProducts();
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur lors de la suppression du produit"));
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Mes Produits</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                    + Nouveau produit
                </button>
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((product) => (
                    <div
                        key={product.id}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-semibold text-gray-900">{product.name}</h3>
                                {product.category && (
                                    <span className="text-xs text-gray-500">{product.category}</span>
                                )}
                            </div>
                            <span className="px-2 py-1 text-sm font-semibold text-green-600 bg-green-50 rounded">
                                {product.unitPrice} €
                            </span>
                        </div>
                        {product.description && (
                            <p className="text-sm text-gray-600 mb-4">
                                {product.description.substring(0, 80)}...
                            </p>
                        )}
                        {product.weight && (
                            <p className="text-xs text-gray-500 mb-4">Poids: {product.weight} kg</p>
                        )}
                        <div className="flex justify-end">
                            <button
                                onClick={() => handleDelete(product.id)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                            >
                                Supprimer
                            </button>
                        </div>
                    </div>
                ))}
                {products.length === 0 && (
                    <div className="col-span-full text-center py-12 text-gray-500">
                        <p className="mb-4">Vous n'avez pas encore de produits.</p>
                        <button
                            onClick={() => setShowModal(true)}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                            Créer votre premier produit →
                        </button>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Nouveau produit
                        </h3>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nom *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({ ...formData, name: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Catégorie
                                </label>
                                <input
                                    type="text"
                                    value={formData.category}
                                    onChange={(e) =>
                                        setFormData({ ...formData, category: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Prix unitaire (€) *
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        step="0.01"
                                        value={formData.unitPrice}
                                        onChange={(e) =>
                                            setFormData({ ...formData, unitPrice: Number(e.target.value) })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Poids (kg)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.1"
                                        value={formData.weight}
                                        onChange={(e) =>
                                            setFormData({ ...formData, weight: Number(e.target.value) })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end space-x-2 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    Créer
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
