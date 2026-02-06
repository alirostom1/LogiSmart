import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../store/AuthStore";
import { deliveryService } from "../../../services/deliveryService";
import type { Delivery } from "../../../types";
import { DeliveryStatus } from "../../../types";
import { extractErrorMessage } from "../../../lib/errorUtils";

export const CourierDashboard = () => {
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [stats, setStats] = useState({
        total: 0,
        toCollect: 0,
        toDeliver: 0,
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
                    toCollect: allDeliveries.filter(
                        (d) => d.status === DeliveryStatus.CREATED
                    ).length,
                    toDeliver: allDeliveries.filter(
                        (d) => d.status === DeliveryStatus.IN_TRANSIT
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
            [DeliveryStatus.CREATED]: "À collecter",
            [DeliveryStatus.COLLECTED]: "Collecté",
            [DeliveryStatus.IN_STOCK]: "En stock",
            [DeliveryStatus.IN_TRANSIT]: "À livrer",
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
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl p-6 text-white shadow-lg">
                <h2 className="text-2xl font-bold">
                    Bonjour, {user?.firstName || "Livreur"}!
                </h2>
                <p className="mt-2 text-indigo-100">
                    Vous avez {stats.toCollect} colis à collecter et {stats.toDeliver} à livrer aujourd'hui.
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium">Assignés</div>
                    <div className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-blue-600 text-sm font-medium">À collecter</div>
                    <div className="text-3xl font-bold text-blue-600 mt-2">{stats.toCollect}</div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="text-indigo-600 text-sm font-medium">À livrer</div>
                    <div className="text-3xl font-bold text-indigo-600 mt-2">{stats.toDeliver}</div>
                </div>
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            {/* Assigned Deliveries */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900">Mes livraisons assignées</h3>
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
                                        📍 {delivery.destinationCity} • {delivery.recipientName}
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
                            Aucune livraison assignée pour le moment.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
