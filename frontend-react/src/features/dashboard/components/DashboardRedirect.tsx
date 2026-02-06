import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../../store/AuthStore";

export const DashboardRedirect = () => {
    const { isManager, isSender, isCourier } = useAuthStore();

    if (isManager()) {
        return <Navigate to="/dashboard/manager" replace />;
    }

    if (isSender()) {
        return <Navigate to="/dashboard/sender" replace />;
    }

    if (isCourier()) {
        return <Navigate to="/dashboard/courier" replace />;
    }

    // Default to manager dashboard
    return <Navigate to="/dashboard/manager" replace />;
};
