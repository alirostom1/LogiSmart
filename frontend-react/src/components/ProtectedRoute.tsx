import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/AuthStore";

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles?: string[];
    excludedRoles?: string[];
}

export const ProtectedRoute = ({ children, allowedRoles, excludedRoles }: ProtectedRouteProps) => {
    const { isAuthenticated, user } = useAuthStore();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    const userRole = user?.role;
    if (excludedRoles && userRole && excludedRoles.includes(userRole)) {
        return <Navigate to="/dashboard" replace />;
    }

    if (allowedRoles && userRole && !allowedRoles.includes(userRole)) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};
