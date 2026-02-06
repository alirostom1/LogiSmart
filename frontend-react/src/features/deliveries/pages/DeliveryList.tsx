import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deliveryService } from "../../../services/deliveryService";
import type {
    Delivery,
    SearchDeliveryRequest,
} from "../../../types";
import {
    DeliveryStatus,
    DeliveryPriority,
} from "../../../types";

export const DeliveryList = () => {
    const navigate = useNavigate();
    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const pageSize = 10;

    const [searchForm, setSearchForm] = useState<SearchDeliveryRequest>({
        searchTerm: "",
        status: undefined,
        priority: undefined,
        page: 0,
        size: 10,
        sortBy: "createdAt",
        sortOrder: "DESC",
    });

    const statusOptions = Object.values(DeliveryStatus);
    const priorityOptions = Object.values(DeliveryPriority);

    useEffect(() => {
        loadDeliveries();
    }, [currentPage]);

    const loadDeliveries = async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await deliveryService.searchDeliveries({
                ...searchForm,
                page: currentPage,
                size: pageSize,
            });

            if (res?.success && res.data) {
                setDeliveries(res.data.content || []);
                setTotalElements(res.data.totalElements || 0);
                setTotalPages(res.data.totalPages || 0);
            }
        } catch {
            setError("Erreur de chargement");
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setCurrentPage(0);
        loadDeliveries();
    };

    const handleReset = () => {
        setSearchForm({
            searchTerm: "",
            status: undefined,
            priority: undefined,
            page: 0,
            size: 10,
            sortBy: "createdAt",
            sortOrder: "DESC",
        });
        setCurrentPage(0);
        loadDeliveries();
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

    const getPriorityClass = (priority: DeliveryPriority): string => {
        const classes: Record<DeliveryPriority, string> = {
            [DeliveryPriority.LOW]: "bg-gray-100 text-gray-800",
            [DeliveryPriority.MEDIUM]: "bg-yellow-100 text-yellow-800",
            [DeliveryPriority.HIGH]: "bg-red-100 text-red-800",
        };
        return classes[priority] || "bg-gray-100 text-gray-800";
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

    const getPriorityLabel = (priority: DeliveryPriority): string => {
        const labels: Record<DeliveryPriority, string> = {
            [DeliveryPriority.LOW]: "Basse",
            [DeliveryPriority.MEDIUM]: "Moyenne",
            [DeliveryPriority.HIGH]: "Haute",
        };
        return labels[priority] || priority;
    };

    const formatDate = (date: string): string => {
        return new Date(date).toLocaleDateString("fr-FR", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Gestion des Colis</h1>
                <button
                    onClick={() => navigate("/deliveries/new")}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                    + Nouveau colis
                </button>
            </div>

            {/* Search Form */}
            <form
                onSubmit={handleSearch}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
            >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Recherche
                        </label>
                        <input
                            type="text"
                            value={searchForm.searchTerm || ""}
                            onChange={(e) =>
                                setSearchForm({ ...searchForm, searchTerm: e.target.value })
                            }
                            placeholder="Tracking, description..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Statut
                        </label>
                        <select
                            value={searchForm.status || ""}
                            onChange={(e) =>
                                setSearchForm({
                                    ...searchForm,
                                    status: e.target.value as DeliveryStatus || undefined,
                                })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Tous</option>
                            {statusOptions.map((status) => (
                                <option key={status} value={status}>
                                    {getStatusLabel(status)}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Priorité
                        </label>
                        <select
                            value={searchForm.priority || ""}
                            onChange={(e) =>
                                setSearchForm({
                                    ...searchForm,
                                    priority: e.target.value as DeliveryPriority || undefined,
                                })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Toutes</option>
                            {priorityOptions.map((priority) => (
                                <option key={priority} value={priority}>
                                    {getPriorityLabel(priority)}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-end space-x-2">
                        <button
                            type="submit"
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                        >
                            Rechercher
                        </button>
                        <button
                            type="button"
                            onClick={handleReset}
                            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Reset
                        </button>
                    </div>
                </div>
            </form>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            {/* Results */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-4 border-b border-gray-100">
                    <p className="text-sm text-gray-500">{totalElements} résultat(s)</p>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : (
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
                                        Destinataire
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Statut
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Priorité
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
                                {deliveries.map((delivery) => (
                                    <tr key={delivery.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {delivery.trackingNumber}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {delivery.description?.substring(0, 30)}...
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {delivery.recipientName}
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
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityClass(
                                                    delivery.priority
                                                )}`}
                                            >
                                                {getPriorityLabel(delivery.priority)}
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
                                {deliveries.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                                            Aucun colis trouvé
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Page {currentPage + 1} sur {totalPages}
                        </p>
                        <div className="flex space-x-2">
                            <button
                                onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                                disabled={currentPage === 0}
                                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Précédent
                            </button>
                            <button
                                onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
                                disabled={currentPage === totalPages - 1}
                                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Suivant
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
