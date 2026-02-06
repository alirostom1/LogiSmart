import { useLocation } from "react-router-dom";
import { useAuthStore } from "../store/AuthStore";
import { UserRole } from "../types";

export const Header = () => {
    const { user } = useAuthStore();
    const location = useLocation();

    const getPageTitle = (): string => {
        const path = location.pathname;

        if (path.includes("/dashboard")) return "Tableau de bord";
        if (path.includes("/deliveries/new")) return "Nouvelle livraison";
        if (path.includes("/deliveries/my-deliveries")) return "Mes Livraisons";
        if (path.includes("/deliveries/")) return "Détails de la livraison";
        if (path.includes("/deliveries")) return "Colis";
        if (path.includes("/clients")) return "Clients";
        if (path.includes("/couriers")) return "Livreurs";
        if (path.includes("/zones")) return "Zones";
        if (path.includes("/products")) return "Mes Produits";
        if (path.includes("/track")) return "Suivi de colis";

        return "LogiSmart";
    };

    const getRoleLabel = (): string => {
        if (!user) return "";

        const labels: Record<UserRole, string> = {
            [UserRole.ROLE_MANAGER]: "Manager",
            [UserRole.ROLE_ADMIN]: "Administrateur",
            [UserRole.ROLE_SENDER]: "Expéditeur",
            [UserRole.ROLE_COURIER]: "Livreur",
        };

        return labels[user.role] || "";
    };

    const getInitials = (): string => {
        if (!user) return "U";
        return (user.firstName?.[0] || "U") + (user.lastName?.[0] || "");
    };

    return (
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
            <div className="px-6 py-4">
                <div className="flex items-center justify-between">
                    {/* Left side - Page Title */}
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            {getPageTitle()}
                        </h2>
                    </div>

                    {/* Right side - User info */}
                    <div className="flex items-center space-x-3">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-semibold text-gray-900">
                                {user?.firstName} {user?.lastName}
                            </p>
                            <p className="text-xs text-gray-500">{getRoleLabel()}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold text-sm shadow-sm">
                            {getInitials()}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};
