import {
    BrowserRouter,
    Routes,
    Route,
} from "react-router-dom";

import Header from "../components/Header.jsx";

import ProtectedRoute from "./ProtectedRoute.jsx";
import AdminRoute from "./AdminRoute.jsx";

import HomePage from "../pages/HomePage.jsx";
import MoviePage from "../pages/MoviePage.jsx";
import SeatsPage from "../pages/SeatsPage.jsx";

import LoginPage from "../pages/LoginPage.jsx";
import RegisterPage from "../pages/RegisterPage.jsx";
import MfaPage from "../pages/MfaPage.jsx";

import ProfilePage from "../pages/ProfilePage.jsx";
import BookingsPage from "../pages/BookingsPage.jsx";

import AdminPage from "../pages/AdminPage.jsx";
import NotFoundPage from "../pages/NotFoundPage.jsx";

const AppRouter = () => {
    return (
        <BrowserRouter>
            <Header />

            <Routes>
                <Route
                    path="/"
                    element={<HomePage />}
                />

                <Route
                    path="/movies/:id"
                    element={<MoviePage />}
                />

                <Route
                    path="/showtimes/:id/seats"
                    element={<SeatsPage />}
                />

                <Route
                    path="/login"
                    element={<LoginPage />}
                />

                <Route
                    path="/register"
                    element={<RegisterPage />}
                />

                <Route
                    path="/mfa"
                    element={<MfaPage />}
                />

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <ProfilePage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/bookings"
                    element={
                        <ProtectedRoute>
                            <BookingsPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <AdminRoute>
                            <AdminPage />
                        </AdminRoute>
                    }
                />

                <Route
                    path="*"
                    element={<NotFoundPage />}
                />
            </Routes>
        </BrowserRouter>
    );
};

export default AppRouter;