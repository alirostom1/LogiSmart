import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deliveryService } from "../../../services/deliveryService";
import type { Delivery } from "../../../types";
import { DeliveryStatus } from "../../../types";
import { useAuthStore } from "../../../store/AuthStore";
import { extractErrorMessage } from "../../../lib/errorUtils";

export const MyDeliveries = () => {
    const navigate = useNavigate();
    const { isCourier } = useAuthStore();
    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const pageSize = 10;

    useEffect(() => {
        loadDeliveries();
    }, [currentPage]);

    const loadDeliveries = async () => {
        setLoading(true);
        try {
            const res = await deliveryService.getMyDeliveries(currentPage, pageSize);
            if (res?.success && res.data) {
                setDeliveries(res.data.content || []);
                setTotalPages(res.data.totalPages || 0);
            }
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur de chargement des livraisons"));
        } finally {
            setLoading(false);
        }
    };

    const getStatusClass = (status: DeliveryStatus): string => {
        const classes: Record<DeliveryStatus, string> = {
            [DeliveryStatus.CREATED]: "bg-blue-100 text-blue-800",
            [DeliveryStatus.COLLECTED]: "bg-yellow-100 text-yellow-800",
            [DeliveryStatus.IN_STOCK]: "bg-purple-100 text-purple-800",
            [DeliveryStatus.IN_TRANSIT]: "bg-indigo-100 text-indigo-800",
            [DeliveryStatus.DELIVERED]: "bg-green-100 text-green-800",
        };
        return classes[status] || "bg-gray-100 text-gray-800";
    };

    const getStatusLabel = (status: DeliveryStatus): string => {
        const labels: Record<DeliveryStatus, string> = {
            [DeliveryStatus.CREATED]: "Créé",
            [DeliveryStatus.COLLECTED]: "Collecté",
            [DeliveryStatus.IN_STOCK]: "En stock",
            [DeliveryStatus.IN_TRANSIT]: "En transit",
            [DeliveryStatus.DELIVERED]: "Livré",
        };
        return labels[status] || status;
    };

    const formatDate = (date: string): string => {
        return new Date(date).toLocaleDateString("fr-FR", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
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
                <h1 className="text-2xl font-bold text-gray-900">Mes Livraisons</h1>
                {!isCourier() && (
                    <button
                        onClick={() => navigate("/deliveries/new")}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                        + Nouvelle livraison
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            {/* Deliveries Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {deliveries.map((delivery) => (
                    <div
                        key={delivery.id}
                        onClick={() => navigate(`/deliveries/${delivery.id}`)}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="font-semibold text-gray-900">{delivery.trackingNumber}</p>
                                <p className="text-sm text-gray-500">{formatDate(delivery.createdAt)}</p>
                            </div>
                            <span
                                className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusClass(
                                    delivery.status
                                )}`}
                            >
                                {getStatusLabel(delivery.status)}
                            </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">
                            {delivery.description?.substring(0, 60)}...
                        </p>
                        <div className="border-t border-gray-100 pt-3">
                            <p className="text-xs text-gray-500">
                                <span className="font-medium">Destinataire:</span> {delivery.recipientName}
                            </p>
                            <p className="text-xs text-gray-500">
                                <span className="font-medium">Ville:</span> {delivery.destinationCity}
                            </p>
                        </div>
                    </div>
                ))}
                {deliveries.length === 0 && (
                    <div className="col-span-full text-center py-12 text-gray-500">
                        <p className="mb-4">
                            {isCourier() 
                                ? "Vous n'avez pas de livraisons assignées pour le moment."
                                : "Vous n'avez pas encore de livraisons."
                            }
                        </p>
                        {!isCourier() && (
                            <button
                                onClick={() => navigate("/deliveries/new")}
                                className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                                Créer votre première livraison →
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center space-x-2">
                    <button
                        onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                        disabled={currentPage === 0}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                    >
                        Précédent
                    </button>
                    <span className="px-4 py-2 text-gray-600">
                        Page {currentPage + 1} sur {totalPages}
                    </span>
                    <button
                        onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
                        disabled={currentPage === totalPages - 1}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                    >
                        Suivant
                    </button>
                </div>
            )}
        </div>
    );
};
