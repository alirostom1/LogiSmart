import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { deliveryService } from "../../../services/deliveryService";
import { productService } from "../../../services/productService";
import { useEffect } from "react";
import type { CreateDeliveryRequest, ProductResponse } from "../../../types";

export const CreateDelivery = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [products, setProducts] = useState<ProductResponse[]>([]);
    const [step, setStep] = useState(1);

    const [formData, setFormData] = useState<CreateDeliveryRequest>({
        description: "",
        weight: 0,
        priority: "MEDIUM",
        pickupAddress: "",
        pickupPostalCode: "",
        shippingAddress: "",
        shippingPostalCode: "",
        recipientData: {
            name: "",
            email: "",
            phone: "",
        },
        products: [],
    });

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const res = await productService.getMyProducts();
            if (res?.success && res.data) {
                setProducts(res.data.content || []);
            }
        } catch {
            console.error("Failed to load products");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await deliveryService.createDelivery(formData);
            if (res?.success) {
                navigate("/deliveries/my-deliveries");
            } else {
                setError(res?.message || "Erreur lors de la création");
            }
        } catch (err: any) {
            setError(
                err.response?.data?.message || "Erreur lors de la création de la livraison"
            );
        } finally {
            setLoading(false);
        }
    };

    const addProduct = (productId: number) => {
        const existing = formData.products?.find((p) => p.productId === productId);
        if (existing) {
            setFormData({
                ...formData,
                products: formData.products?.map((p) =>
                    p.productId === productId ? { ...p, quantity: p.quantity + 1 } : p
                ),
            });
        } else {
            setFormData({
                ...formData,
                products: [...(formData.products || []), { productId, quantity: 1 }],
            });
        }
    };

    const removeProduct = (productId: number) => {
        setFormData({
            ...formData,
            products: formData.products?.filter((p) => p.productId !== productId),
        });
    };

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <button
                    onClick={() => navigate(-1)}
                    className="text-gray-500 hover:text-gray-700 mb-2"
                >
                    ← Retour
                </button>
                <h1 className="text-2xl font-bold text-gray-900">Nouvelle livraison</h1>
            </div>

            {/* Steps */}
            <div className="flex mb-8">
                {[1, 2, 3, 4].map((s) => (
                    <div key={s} className="flex-1 flex items-center">
                        <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${step >= s
                                    ? "bg-blue-600 text-white"
                                    : "bg-gray-200 text-gray-600"
                                }`}
                        >
                            {s}
                        </div>
                        {s < 4 && (
                            <div
                                className={`flex-1 h-1 mx-2 ${step > s ? "bg-blue-600" : "bg-gray-200"
                                    }`}
                            />
                        )}
                    </div>
                ))}
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    {/* Step 1: Recipient */}
                    {step === 1 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900">Destinataire</h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nom complet *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.recipientData.name}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            recipientData: { ...formData.recipientData, name: e.target.value },
                                        })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={formData.recipientData.email}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            recipientData: { ...formData.recipientData, email: e.target.value },
                                        })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Téléphone *
                                </label>
                                <input
                                    type="tel"
                                    required
                                    value={formData.recipientData.phone}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            recipientData: { ...formData.recipientData, phone: e.target.value },
                                        })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    )}

                    {/* Step 2: Pickup Address */}
                    {step === 2 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900">Adresse de collecte</h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Adresse *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.pickupAddress}
                                    onChange={(e) =>
                                        setFormData({ ...formData, pickupAddress: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Code postal *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.pickupPostalCode}
                                    onChange={(e) =>
                                        setFormData({ ...formData, pickupPostalCode: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    )}

                    {/* Step 3: Shipping Address */}
                    {step === 3 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Adresse de livraison
                            </h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Adresse *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.shippingAddress}
                                    onChange={(e) =>
                                        setFormData({ ...formData, shippingAddress: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Code postal *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.shippingPostalCode}
                                    onChange={(e) =>
                                        setFormData({ ...formData, shippingPostalCode: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    )}

                    {/* Step 4: Delivery Details & Products */}
                    {step === 4 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900">Détails du colis</h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description *
                                </label>
                                <textarea
                                    required
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Poids (kg) *
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        step="0.1"
                                        value={formData.weight}
                                        onChange={(e) =>
                                            setFormData({ ...formData, weight: Number(e.target.value) })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Priorité
                                    </label>
                                    <select
                                        value={formData.priority}
                                        onChange={(e) =>
                                            setFormData({ ...formData, priority: e.target.value })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="LOW">Basse</option>
                                        <option value="MEDIUM">Moyenne</option>
                                        <option value="HIGH">Haute</option>
                                    </select>
                                </div>
                            </div>

                            {/* Products */}
                            {products.length > 0 && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Ajouter des produits (optionnel)
                                    </label>
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {products.map((product) => (
                                            <button
                                                key={product.id}
                                                type="button"
                                                onClick={() => addProduct(product.id)}
                                                className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm"
                                            >
                                                + {product.name}
                                            </button>
                                        ))}
                                    </div>
                                    {formData.products && formData.products.length > 0 && (
                                        <div className="border border-gray-200 rounded-lg p-3">
                                            {formData.products.map((item) => {
                                                const product = products.find((p) => p.id === item.productId);
                                                return (
                                                    <div
                                                        key={item.productId}
                                                        className="flex justify-between items-center py-2"
                                                    >
                                                        <span>
                                                            {product?.name} x {item.quantity}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeProduct(item.productId)}
                                                            className="text-red-500 hover:text-red-700"
                                                        >
                                                            ✕
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Navigation */}
                <div className="flex justify-between mt-6">
                    <button
                        type="button"
                        onClick={() => setStep((s) => Math.max(1, s - 1))}
                        disabled={step === 1}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                    >
                        Précédent
                    </button>
                    {step < 4 ? (
                        <button
                            type="button"
                            onClick={() => setStep((s) => Math.min(4, s + 1))}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            Suivant
                        </button>
                    ) : (
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                        >
                            {loading ? "Création..." : "Créer la livraison"}
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
};
