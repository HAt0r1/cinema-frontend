import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const AdminRoute = ({ children }) => {
    const {
        accessToken,
        user,
    } = useSelector((state) => state.auth);

    if (!accessToken) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    const isAdmin =
        user?.roles?.includes("ADMIN");

    if (!isAdmin) {
        return (
            <Navigate
                to="/"
                replace
            />
        );
    }

    return children;
};

export default AdminRoute;