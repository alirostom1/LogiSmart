import { useEffect, useState } from "react";
import { zoneService } from "../../../services/zoneService";
import type { ZoneResponse, CreateZoneRequest } from "../../../types";
import { extractErrorMessage } from "../../../lib/errorUtils";

export const ZoneList = () => {
    const [zones, setZones] = useState<ZoneResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState<CreateZoneRequest>({
        name: "",
        code: "",
        active: true,
        postalCodes: [],
    });
    const [postalCodeInput, setPostalCodeInput] = useState("");

    useEffect(() => {
        loadZones();
    }, []);

    const loadZones = async () => {
        setLoading(true);
        try {
            const res = await zoneService.getAllZones();
            if (res?.success && res.data) {
                setZones(res.data.content || []);
            }
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur de chargement des zones"));
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await zoneService.createZone(formData);
            setShowModal(false);
            setFormData({ name: "", code: "", active: true, postalCodes: [] });
            setPostalCodeInput("");
            loadZones();
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur lors de la création de la zone"));
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer cette zone ?")) return;
        try {
            await zoneService.deleteZone(id);
            loadZones();
        } catch (err) {
            setError(extractErrorMessage(err, "Erreur lors de la suppression de la zone"));
        }
    };

    const addPostalCode = () => {
        if (postalCodeInput && !formData.postalCodes.includes(postalCodeInput)) {
            setFormData({
                ...formData,
                postalCodes: [...formData.postalCodes, postalCodeInput],
            });
            setPostalCodeInput("");
        }
    };

    const removePostalCode = (code: string) => {
        setFormData({
            ...formData,
            postalCodes: formData.postalCodes.filter((c) => c !== code),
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
                <h1 className="text-2xl font-bold text-gray-900">Gestion des Zones</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                    + Nouvelle zone
                </button>
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            {/* Zones Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {zones.map((zone) => (
                    <div
                        key={zone.id}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-semibold text-gray-900">{zone.name}</h3>
                                <p className="text-sm text-gray-500">Code: {zone.code}</p>
                            </div>
                            <span
                                className={`px-2 py-1 text-xs font-medium rounded-full ${zone.active
                                    ? "bg-green-100 text-green-800"
                                    : "bg-gray-100 text-gray-800"
                                    }`}
                            >
                                {zone.active ? "Active" : "Inactive"}
                            </span>
                        </div>
                        <div className="mb-4">
                            <p className="text-sm text-gray-500 mb-2">
                                {zone.totalPostalCodes} code(s) postal(aux)
                            </p>
                            <div className="flex flex-wrap gap-1">
                                {zone.postalCodes?.slice(0, 5).map((code) => (
                                    <span
                                        key={code}
                                        className="px-2 py-0.5 text-xs bg-gray-100 rounded"
                                    >
                                        {code}
                                    </span>
                                ))}
                                {zone.postalCodes?.length > 5 && (
                                    <span className="text-xs text-gray-400">
                                        +{zone.postalCodes.length - 5} autres
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={() => handleDelete(zone.id)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                            >
                                Supprimer
                            </button>
                        </div>
                    </div>
                ))}
                {zones.length === 0 && (
                    <div className="col-span-full text-center py-12 text-gray-500">
                        Aucune zone trouvée
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Nouvelle zone
                        </h3>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nom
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
                                    Code
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.code}
                                    onChange={(e) =>
                                        setFormData({ ...formData, code: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={formData.active}
                                        onChange={(e) =>
                                            setFormData({ ...formData, active: e.target.checked })
                                        }
                                        className="mr-2"
                                    />
                                    <span className="text-sm text-gray-700">Zone active</span>
                                </label>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Codes postaux
                                </label>
                                <div className="flex space-x-2">
                                    <input
                                        type="text"
                                        value={postalCodeInput}
                                        onChange={(e) => setPostalCodeInput(e.target.value)}
                                        placeholder="ex: 75001"
                                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                                    />
                                    <button
                                        type="button"
                                        onClick={addPostalCode}
                                        className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
                                    >
                                        +
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {formData.postalCodes.map((code) => (
                                        <span
                                            key={code}
                                            className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm flex items-center"
                                        >
                                            {code}
                                            <button
                                                type="button"
                                                onClick={() => removePostalCode(code)}
                                                className="ml-1 text-blue-600 hover:text-blue-800"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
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
