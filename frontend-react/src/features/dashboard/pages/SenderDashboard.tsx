import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../store/AuthStore";
import { deliveryService } from "../../../services/deliveryService";
import type { Delivery } from "../../../types";
import { DeliveryStatus } from "../../../types";
import { extractErrorMessage } from "../../../lib/errorUtils";

export const SenderDashboard = () => {
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        delivered: 0,
    });

    useEffect(() => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }
        loadMyDeliveries();
    }, [isAuthenticated, navigate]);

    const loadMyDeliveries = async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await deliveryService.getMyDeliveries(0, 100);

            if (res?.success && res.data) {
                const allDeliveries = res.data.content || [];
                setDeliveries(allDeliveries.slice(0, 10));
                setStats({
                    total: res.data.totalElements || 0,
                    pending: allDeliveries.filter(
                        (d) => d.status !== DeliveryStatus.DELIVERED
                    ).length,
                    delivered: allDeliveries.filter(
                        (d) => d.status === DeliveryStatus.DELIVERED
                    ).length,
                });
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

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Welcome */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white shadow-lg">
                <h2 className="text-2xl font-bold">
                    Bienvenue, {user?.firstName || "Utilisateur"}!
                </h2>
                <p className="mt-2 text-blue-100">
                    Gérez vos livraisons et suivez leur progression en temps réel.
                </p>
                <button
                    onClick={() => navigate("/deliveries/new")}
                    className="mt-4 bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                >
                    Nouvelle livraison
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium">Total envoyées</div>
                    <div className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-yellow-600 text-sm font-medium">En cours</div>
                    <div className="text-3xl font-bold text-yellow-600 mt-2">{stats.pending}</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-green-600 text-sm font-medium">Livrées</div>
                    <div className="text-3xl font-bold text-green-600 mt-2">{stats.delivered}</div>
                </div>
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            {/* Recent Deliveries */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">Mes livraisons récentes</h3>
                    <button
                        onClick={() => navigate("/deliveries/my-deliveries")}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                        Voir tout →
                    </button>
                </div>
                <div className="divide-y divide-gray-100">
                    {deliveries.map((delivery) => (
                        <div
                            key={delivery.id}
                            className="p-4 hover:bg-gray-50 cursor-pointer"
                            onClick={() => navigate(`/deliveries/${delivery.id}`)}
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-medium text-gray-900">{delivery.trackingNumber}</p>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {delivery.description?.substring(0, 50)}...
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        → {delivery.recipientName} • {delivery.destinationCity}
                                    </p>
                                </div>
                                <span
                                    className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusClass(
                                        delivery.status
                                    )}`}
                                >
                                    {getStatusLabel(delivery.status)}
                                </span>
                            </div>
                        </div>
                    ))}
                    {deliveries.length === 0 && (
                        <div className="p-6 text-center text-gray-500">
                            Aucune livraison trouvée. Créez votre première livraison!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
