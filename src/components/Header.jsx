import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { apiRequest } from "../api/api.js";
import { clearAuth } from "../features/auth/authSlice.js";

const Header = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const {
        accessToken,
        user,
    } = useSelector((state) => state.auth);

    const isAdmin =
        user?.roles?.includes("ADMIN");

    const handleLogout = async () => {
        try {
            if (accessToken) {
                await apiRequest("/sessions/logout", {
                    method: "POST",

                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                });
            }
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            dispatch(clearAuth());

            navigate("/", {
                replace: true,
            });
        }
    };

    return (
        <header className="header">
            <div className="container header__content">
                <Link
                    to="/"
                    className="header__logo"
                >
                    Cinema
                </Link>

                <nav className="header__nav">
                    <Link to="/">
                        Movies
                    </Link>

                    {accessToken ? (
                        <>
                            <Link to="/bookings">
                                My bookings
                            </Link>

                            {isAdmin && (
                                <Link to="/admin">
                                    Admin
                                </Link>
                            )}

                            <Link to="/profile">
                                {user?.fullName || "Profile"}
                            </Link>

                            <button
                                type="button"
                                className="header__logout"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">
                                Login
                            </Link>

                            <Link to="/register">
                                Register
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;