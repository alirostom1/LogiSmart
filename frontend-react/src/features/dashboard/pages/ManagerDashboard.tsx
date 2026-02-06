import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../store/AuthStore";
import { deliveryService } from "../../../services/deliveryService";
import type { Delivery } from "../../../types";
import { DeliveryStatus } from "../../../types";
import { extractErrorMessage } from "../../../lib/errorUtils";

interface Stats {
    total: number;
    created: number;
    collected: number;
    inStock: number;
    inTransit: number;
    delivered: number;
}

export const ManagerDashboard = () => {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [stats, setStats] = useState<Stats>({
        total: 0,
        created: 0,
        collected: 0,
        inStock: 0,
        inTransit: 0,
        delivered: 0,
    });
    const [recentDeliveries, setRecentDeliveries] = useState<Delivery[]>([]);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }
        loadStats();
    }, [isAuthenticated, navigate]);

    const loadStats = async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await deliveryService.searchDeliveries({
                page: 0,
                size: 100,
                sortBy: "createdAt",
                sortOrder: "DESC",
            });

            if (res?.success && res.data) {
                const deliveries = res.data.content || [];
                setStats({
                    total: res.data.totalElements || 0,
                    created: deliveries.filter((d) => d.status === DeliveryStatus.CREATED).length,
                    collected: deliveries.filter((d) => d.status === DeliveryStatus.COLLECTED).length,
                    inStock: deliveries.filter((d) => d.status === DeliveryStatus.IN_STOCK).length,
                    inTransit: deliveries.filter((d) => d.status === DeliveryStatus.IN_TRANSIT).length,
                    delivered: deliveries.filter((d) => d.status === DeliveryStatus.DELIVERED).length,
                });
                setRecentDeliveries(deliveries.slice(0, 5));
            }
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur de chargement des statistiques"));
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

    if (error) {
        return (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium">Total</div>
                    <div className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-blue-600 text-sm font-medium">Créés</div>
                    <div className="text-3xl font-bold text-blue-600 mt-2">{stats.created}</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-yellow-600 text-sm font-medium">Collectés</div>
                    <div className="text-3xl font-bold text-yellow-600 mt-2">{stats.collected}</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-purple-600 text-sm font-medium">En stock</div>
                    <div className="text-3xl font-bold text-purple-600 mt-2">{stats.inStock}</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-indigo-600 text-sm font-medium">En transit</div>
                    <div className="text-3xl font-bold text-indigo-600 mt-2">{stats.inTransit}</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-green-600 text-sm font-medium">Livrés</div>
                    <div className="text-3xl font-bold text-green-600 mt-2">{stats.delivered}</div>
                </div>
            </div>

            {/* Recent Deliveries */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900">Livraisons récentes</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Tracking
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Description
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {recentDeliveries.map((delivery) => (
                                <tr key={delivery.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {delivery.trackingNumber}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {delivery.description?.substring(0, 30)}...
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span
                                            className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusClass(
                                                delivery.status
                                            )}`}
                                        >
                                            {getStatusLabel(delivery.status)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {formatDate(delivery.createdAt)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button
                                            onClick={() => navigate(`/deliveries/${delivery.id}`)}
                                            className="text-blue-600 hover:text-blue-800 font-medium"
                                        >
                                            Voir
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {recentDeliveries.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                                        Aucune livraison trouvée
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
