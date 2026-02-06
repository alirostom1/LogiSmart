import { useState } from "react";
import { useParams } from "react-router-dom";
import { deliveryService } from "../../../services/deliveryService";
import type { DeliveryTracking } from "../../../types";
import { DeliveryStatus } from "../../../types";
import { extractErrorMessage } from "../../../lib/errorUtils";

export const TrackingPage = () => {
    const { trackingNumber: urlTrackingNumber } = useParams<{ trackingNumber?: string }>();
    const [trackingNumber, setTrackingNumber] = useState(urlTrackingNumber || "");
    const [delivery, setDelivery] = useState<DeliveryTracking | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searched, setSearched] = useState(false);

    const handleSearch = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!trackingNumber.trim()) return;

        setLoading(true);
        setError(null);
        setSearched(true);

        try {
            const res = await deliveryService.getDeliveryByTrackingNumber(trackingNumber);
            if (res?.success && res.data) {
                setDelivery(res.data);
            } else {
                setDelivery(null);
                setError("Aucune livraison trouvée avec ce numéro de suivi");
            }
        } catch (err) {
            setDelivery(null);
            setError(extractErrorMessage(err, "Colis non trouvé ou numéro invalide"));
        } finally {
            setLoading(false);
        }
    };

    const getStatusClass = (status: DeliveryStatus): string => {
        const classes: Record<DeliveryStatus, string> = {
            [DeliveryStatus.CREATED]: "bg-blue-500",
            [DeliveryStatus.COLLECTED]: "bg-yellow-500",
            [DeliveryStatus.IN_STOCK]: "bg-purple-500",
            [DeliveryStatus.IN_TRANSIT]: "bg-indigo-500",
            [DeliveryStatus.DELIVERED]: "bg-green-500",
        };
        return classes[status] || "bg-gray-500";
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

    const statusSteps = Object.values(DeliveryStatus);
    const currentStepIndex = delivery
        ? statusSteps.indexOf(delivery.currentStatus)
        : -1;

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="max-w-3xl mx-auto px-4 py-12">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center mb-4">
                        <div className="bg-blue-600 p-3 rounded-xl shadow-lg">
                            <svg
                                className="w-8 h-8 text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                                />
                            </svg>
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Suivi de votre colis
                    </h1>
                    <p className="text-gray-600">
                        Entrez votre numéro de suivi pour voir l'état de votre livraison
                    </p>
                </div>

                {/* Search Form */}
                <form onSubmit={handleSearch} className="mb-8">
                    <div className="bg-white rounded-2xl shadow-xl p-6">
                        <div className="flex space-x-4">
                            <input
                                type="text"
                                value={trackingNumber}
                                onChange={(e) => setTrackingNumber(e.target.value)}
                                placeholder="Entrez votre numéro de suivi..."
                                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
                            >
                                {loading ? "..." : "Rechercher"}
                            </button>
                        </div>
                    </div>
                </form>

                {/* Results */}
                {searched && (
                    <>
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl text-center">
                                {error}
                            </div>
                        )}

                        {delivery && (
                            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                                {/* Status Header */}
                                <div
                                    className={`${getStatusClass(delivery.currentStatus)} px-6 py-8 text-white`}
                                >
                                    <div className="text-center">
                                        <p className="text-sm opacity-90 mb-1">Statut actuel</p>
                                        <h2 className="text-2xl font-bold">
                                            {getStatusLabel(delivery.currentStatus)}
                                        </h2>
                                    </div>
                                </div>

                                {/* Progress Steps */}
                                <div className="p-6 border-b border-gray-100">
                                    <div className="flex justify-between relative">
                                        {/* Progress Line */}
                                        <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200">
                                            <div
                                                className="h-full bg-blue-600 transition-all duration-500"
                                                style={{
                                                    width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%`,
                                                }}
                                            />
                                        </div>

                                        {statusSteps.map((status, index) => (
                                            <div
                                                key={status}
                                                className="relative flex flex-col items-center"
                                            >
                                                <div
                                                    className={`w-8 h-8 rounded-full flex items-center justify-center z-10 ${index <= currentStepIndex
                                                        ? "bg-blue-600 text-white"
                                                        : "bg-gray-200 text-gray-500"
                                                        }`}
                                                >
                                                    {index <= currentStepIndex ? "✓" : index + 1}
                                                </div>
                                                <span className="mt-2 text-xs text-gray-600 text-center max-w-[80px]">
                                                    {getStatusLabel(status)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Delivery Details */}
                                <div className="p-6">
                                    <h3 className="font-semibold text-gray-900 mb-4">
                                        Détails de la livraison
                                    </h3>
                                    <dl className="grid grid-cols-2 gap-4">
                                        <div>
                                            <dt className="text-sm text-gray-500">Numéro de suivi</dt>
                                            <dd className="font-medium text-gray-900">
                                                {delivery.trackingNumber}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm text-gray-500">Destination</dt>
                                            <dd className="font-medium text-gray-900">
                                                {delivery.destinationCity}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm text-gray-500">Expéditeur</dt>
                                            <dd className="font-medium text-gray-900">
                                                {delivery.senderName}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm text-gray-500">Destinataire</dt>
                                            <dd className="font-medium text-gray-900">
                                                {delivery.recipientName}
                                            </dd>
                                        </div>
                                        {delivery.description && (
                                            <div className="col-span-2">
                                                <dt className="text-sm text-gray-500">Description</dt>
                                                <dd className="font-medium text-gray-900">
                                                    {delivery.description}
                                                </dd>
                                            </div>
                                        )}
                                        <div className="col-span-2">
                                            <dt className="text-sm text-gray-500">Dernière mise à jour</dt>
                                            <dd className="font-medium text-gray-900">
                                                {new Date(delivery.lastUpdate).toLocaleDateString("fr-FR", {
                                                    year: "numeric",
                                                    month: "long",
                                                    day: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Footer */}
                <div className="mt-8 text-center text-sm text-gray-500">
                    <a href="/login" className="text-blue-600 hover:text-blue-800">
                        Se connecter
                    </a>
                    {" · "}
                    <span>LogiSmart © 2024</span>
                </div>
            </div>
        </div>
    );
};
