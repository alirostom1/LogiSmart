import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { deliveryService } from "../../../services/deliveryService";
import { courierService } from "../../../services/courierService";
import { useAuthStore } from "../../../store/AuthStore";
import type {
    DeliveryDetails,
    CourierResponse,
} from "../../../types";
import { DeliveryStatus } from "../../../types";
import { extractErrorMessage } from "../../../lib/errorUtils";

export const DeliveryDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { isManager, isCourier } = useAuthStore();
    const [delivery, setDelivery] = useState<DeliveryDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [couriers, setCouriers] = useState<CourierResponse[]>([]);
    const [selectedCourier, setSelectedCourier] = useState<number | null>(null);
    const [assigning, setAssigning] = useState(false);

    useEffect(() => {
        if (id) {
            loadDelivery();
            if (isManager()) {
                loadCouriers();
            }
        }
    }, [id]);

    const loadDelivery = async () => {
        setLoading(true);
        try {
            const res = await deliveryService.getDeliveryById(Number(id));
            if (res?.success && res.data) {
                setDelivery(res.data);
            }
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur de chargement de la livraison"));
        } finally {
            setLoading(false);
        }
    };

    const loadCouriers = async () => {
        try {
            const res = await courierService.getAllCouriers();
            if (res?.success && res.data) {
                setCouriers(res.data.content || []);
            }
        } catch {
            console.error("Failed to load couriers");
        }
    };

    const handleAssignCollectingCourier = async () => {
        if (!selectedCourier || !id) return;
        setAssigning(true);
        try {
            await deliveryService.assignCollectingCourier(Number(id), {
                courierId: selectedCourier,
            });
            loadDelivery();
            setSelectedCourier(null);
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur lors de l'assignation du livreur"));
        } finally {
            setAssigning(false);
        }
    };

    const handleAssignShippingCourier = async () => {
        if (!selectedCourier || !id) return;
        setAssigning(true);
        try {
            await deliveryService.assignShippingCourier(Number(id), {
                courierId: selectedCourier,
            });
            loadDelivery();
            setSelectedCourier(null);
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur lors de l'assignation du livreur"));
        } finally {
            setAssigning(false);
        }
    };

    const handleUpdateStatus = async (newStatus: DeliveryStatus) => {
        if (!id) return;
        try {
            await deliveryService.updateDeliveryStatus(Number(id), { status: newStatus });
            loadDelivery();
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur lors de la mise à jour du statut"));
        }
    };

    const getStatusClass = (status: string): string => {
        const classes: Record<string, string> = {
            CREATED: "bg-blue-100 text-blue-800",
            COLLECTED: "bg-yellow-100 text-yellow-800",
            IN_STOCK: "bg-purple-100 text-purple-800",
            IN_TRANSIT: "bg-indigo-100 text-indigo-800",
            DELIVERED: "bg-green-100 text-green-800",
        };
        return classes[status] || "bg-gray-100 text-gray-800";
    };

    const getStatusLabel = (status: string): string => {
        const labels: Record<string, string> = {
            CREATED: "Créé",
            COLLECTED: "Collecté",
            IN_STOCK: "En stock",
            IN_TRANSIT: "En transit",
            DELIVERED: "Livré",
        };
        return labels[status] || status;
    };

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString("fr-FR", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error || !delivery) {
        return (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                {error || "Livraison non trouvée"}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <button
                        onClick={() => navigate(-1)}
                        className="text-gray-500 hover:text-gray-700 mb-2"
                    >
                        ← Retour
                    </button>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {delivery.trackingNumber}
                    </h1>
                </div>
                <span
                    className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusClass(
                        delivery.status
                    )}`}
                >
                    {getStatusLabel(delivery.status)}
                </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Delivery Info */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Informations de la livraison
                        </h3>
                        <dl className="grid grid-cols-2 gap-4">
                            <div>
                                <dt className="text-sm text-gray-500">Description</dt>
                                <dd className="mt-1 text-gray-900">{delivery.description}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Poids</dt>
                                <dd className="mt-1 text-gray-900">{delivery.weight} kg</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Priorité</dt>
                                <dd className="mt-1 text-gray-900">{delivery.priority}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Ville de destination</dt>
                                <dd className="mt-1 text-gray-900">
                                    {delivery.destinationCity || "N/A"}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Créé le</dt>
                                <dd className="mt-1 text-gray-900">{formatDate(delivery.createdAt)}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Mis à jour le</dt>
                                <dd className="mt-1 text-gray-900">{formatDate(delivery.updatedAt)}</dd>
                            </div>
                        </dl>
                    </div>

                    {/* Sender & Recipient */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Expéditeur</h3>
                            <dl className="space-y-2">
                                <div>
                                    <dt className="text-sm text-gray-500">Nom</dt>
                                    <dd className="text-gray-900">
                                        {delivery.sender?.firstName} {delivery.sender?.lastName}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-sm text-gray-500">Email</dt>
                                    <dd className="text-gray-900">{delivery.sender?.email}</dd>
                                </div>
                                <div>
                                    <dt className="text-sm text-gray-500">Téléphone</dt>
                                    <dd className="text-gray-900">{delivery.sender?.phone}</dd>
                                </div>
                            </dl>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Destinataire</h3>
                            <dl className="space-y-2">
                                <div>
                                    <dt className="text-sm text-gray-500">Nom</dt>
                                    <dd className="text-gray-900">
                                        {delivery.recipient?.name ||
                                            `${delivery.recipient?.firstName || ""} ${delivery.recipient?.lastName || ""
                                            }`}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-sm text-gray-500">Email</dt>
                                    <dd className="text-gray-900">{delivery.recipient?.email}</dd>
                                </div>
                                <div>
                                    <dt className="text-sm text-gray-500">Téléphone</dt>
                                    <dd className="text-gray-900">{delivery.recipient?.phone}</dd>
                                </div>
                            </dl>
                        </div>
                    </div>

                    {/* Couriers */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Livreurs</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <dt className="text-sm text-gray-500">Livreur collecte</dt>
                                <dd className="mt-1 text-gray-900">
                                    {delivery.collectingCourier
                                        ? `${delivery.collectingCourier.firstName} ${delivery.collectingCourier.lastName}`
                                        : "Non assigné"}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Livreur livraison</dt>
                                <dd className="mt-1 text-gray-900">
                                    {delivery.shippingCourier
                                        ? `${delivery.shippingCourier.firstName} ${delivery.shippingCourier.lastName}`
                                        : "Non assigné"}
                                </dd>
                            </div>
                        </div>
                    </div>

                    {/* Products */}
                    {delivery.products && delivery.products.length > 0 && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Produits</h3>
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                            Produit
                                        </th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                            Quantité
                                        </th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                            Prix unitaire
                                        </th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                            Total
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {delivery.products.map((product) => (
                                        <tr key={product.id}>
                                            <td className="px-4 py-2">{product.productName}</td>
                                            <td className="px-4 py-2">{product.quantity}</td>
                                            <td className="px-4 py-2">{product.unitPrice} €</td>
                                            <td className="px-4 py-2">{product.totalPrice} €</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Actions for Manager */}
                    {isManager() && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>

                            {/* Update Status */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Mettre à jour le statut
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {Object.values(DeliveryStatus).map((status) => (
                                        <button
                                            key={status}
                                            onClick={() => handleUpdateStatus(status)}
                                            disabled={delivery.status === status}
                                            className={`px-3 py-1 text-xs rounded-full ${delivery.status === status
                                                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                                                : getStatusClass(status) + " hover:opacity-80"
                                                }`}
                                        >
                                            {getStatusLabel(status)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Assign Courier */}
                            <div className="border-t border-gray-100 pt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Assigner un livreur
                                </label>
                                <select
                                    value={selectedCourier || ""}
                                    onChange={(e) => setSelectedCourier(Number(e.target.value))}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2"
                                >
                                    <option value="">Sélectionner...</option>
                                    {couriers.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.firstName} {c.lastName} ({c.vehicle})
                                        </option>
                                    ))}
                                </select>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleAssignCollectingCourier}
                                        disabled={!selectedCourier || assigning}
                                        className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-2 rounded-lg text-sm disabled:opacity-50"
                                    >
                                        Collecte
                                    </button>
                                    <button
                                        onClick={handleAssignShippingCourier}
                                        disabled={!selectedCourier || assigning}
                                        className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm disabled:opacity-50"
                                    >
                                        Livraison
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Actions for Courier */}
                    {isCourier() && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
                            <div className="space-y-3">
                                {delivery.status === DeliveryStatus.CREATED && (
                                    <button
                                        onClick={() => handleUpdateStatus(DeliveryStatus.COLLECTED)}
                                        className="w-full bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-3 rounded-lg font-medium transition-colors"
                                    >
                                        Marquer comme collecté
                                    </button>
                                )}
                                {delivery.status === DeliveryStatus.COLLECTED && (
                                    <button
                                        onClick={() => handleUpdateStatus(DeliveryStatus.IN_STOCK)}
                                        className="w-full bg-purple-500 hover:bg-purple-600 text-white px-4 py-3 rounded-lg font-medium transition-colors"
                                    >
                                        Marquer en stock
                                    </button>
                                )}
                                {delivery.status === DeliveryStatus.IN_STOCK && (
                                    <button
                                        onClick={() => handleUpdateStatus(DeliveryStatus.IN_TRANSIT)}
                                        className="w-full bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-3 rounded-lg font-medium transition-colors"
                                    >
                                        Marquer en transit
                                    </button>
                                )}
                                {delivery.status === DeliveryStatus.IN_TRANSIT && (
                                    <button
                                        onClick={() => handleUpdateStatus(DeliveryStatus.DELIVERED)}
                                        className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-lg font-medium transition-colors"
                                    >
                                        Marquer comme livré
                                    </button>
                                )}
                                {delivery.status === DeliveryStatus.DELIVERED && (
                                    <p className="text-center text-green-600 font-medium py-2">
                                        ✓ Livraison terminée
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* History */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Historique</h3>
                        <div className="space-y-4">
                            {delivery.history?.map((entry, index) => (
                                <div key={entry.id || index} className="flex items-start">
                                    <div
                                        className={`w-3 h-3 rounded-full mt-1.5 mr-3 ${getStatusClass(
                                            entry.status
                                        ).replace("text-", "bg-").split(" ")[0]}`}
                                    />
                                    <div>
                                        <p className="font-medium text-gray-900">
                                            {getStatusLabel(entry.status)}
                                        </p>
                                        <p className="text-sm text-gray-500">{formatDate(entry.updatedAt)}</p>
                                        {entry.comment && (
                                            <p className="text-sm text-gray-600 mt-1">{entry.comment}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {(!delivery.history || delivery.history.length === 0) && (
                                <p className="text-gray-500 text-sm">Aucun historique</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
