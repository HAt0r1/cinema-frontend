import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";

import { apiRequest } from "../api/api.js";
import { clearAuth } from "../features/auth/authSlice.js";

const ProfilePage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const {
        accessToken,
    } = useSelector((state) => state.auth);

    const [profile, setProfile] = useState(null);
    const [sessions, setSessions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!accessToken) {
            return;
        }

        const loadProfile = async () => {
            try {
                setLoading(true);
                setError("");

                const [profileData, sessionsData] =
                    await Promise.all([
                        apiRequest("/auth/me", {
                            headers: {
                                Authorization: `Bearer ${accessToken}`,
                            },
                        }),

                        apiRequest("/sessions", {
                            headers: {
                                Authorization: `Bearer ${accessToken}`,
                            },
                        }),
                    ]);

                setProfile(
                    profileData.user ?? profileData,
                );

                setSessions(
                    sessionsData.sessions ?? sessionsData,
                );
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, [accessToken]);

    if (!accessToken) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    const handleLogoutAll = async () => {
        try {
            await apiRequest(
                "/sessions/logout-all",
                {
                    method: "POST",

                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                },
            );

            const sessionsData =
                await apiRequest("/sessions", {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                });

            setSessions(
                sessionsData.sessions ?? sessionsData,
            );
        } catch (error) {
            setError(error.message);
        }
    };

    const handleLogoutCurrent = async () => {
        try {
            await apiRequest(
                "/sessions/logout",
                {
                    method: "POST",

                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                },
            );
        } catch (error) {
            console.error(error);
        } finally {
            dispatch(clearAuth());

            navigate("/", {
                replace: true,
            });
        }
    };

    if (loading) {
        return (
            <div className="container page-message">
                Loading profile...
            </div>
        );
    }

    return (
        <main className="profile-page">
            <div className="container">
                <div className="profile-page__heading">
                    <div>
                        <p className="profile-page__eyebrow">
                            Account
                        </p>

                        <h1>Profile</h1>
                    </div>
                </div>

                {error && (
                    <p className="profile-error">
                        {error}
                    </p>
                )}

                {profile && (
                    <section className="profile-card">
                        <div className="profile-card__row">
                            <span>Name</span>

                            <strong>
                                {profile.fullName || "Not specified"}
                            </strong>
                        </div>

                        <div className="profile-card__row">
                            <span>Email</span>

                            <strong>{profile.email}</strong>
                        </div>

                        <div className="profile-card__row">
                            <span>Roles</span>

                            <strong>
                                {profile.roles?.join(", ") || "USER"}
                            </strong>
                        </div>

                        <div className="profile-card__row">
                            <span>Two-factor authentication</span>

                            <strong>
                                {profile.totpEnabled
                                    ? "Enabled"
                                    : "Disabled"}
                            </strong>
                        </div>
                    </section>
                )}

                <section className="profile-sessions">
                    <div className="profile-sessions__heading">
                        <div>
                            <p className="profile-page__eyebrow">
                                Security
                            </p>

                            <h2>Active sessions</h2>
                        </div>

                        <button
                            type="button"
                            className="profile-secondary-button"
                            onClick={handleLogoutAll}
                        >
                            Logout all other sessions
                        </button>
                    </div>

                    <div className="session-list">
                        {sessions.map((session) => (
                            <article
                                key={session.id}
                                className="session-card"
                            >
                                <div>
                                    <p className="session-card__title">
                                        {session.isActive
                                            ? "Active session"
                                            : "Inactive session"}
                                    </p>

                                    <p className="session-card__meta">
                                        {session.userAgent ||
                                            "Unknown device"}
                                    </p>

                                    <p className="session-card__meta">
                                        IP:{" "}
                                        {session.ipAddress ||
                                            "Unknown"}
                                    </p>
                                </div>

                                {session.isActive && (
                                    <span className="session-card__status">
                    Active
                  </span>
                                )}
                            </article>
                        ))}
                    </div>
                </section>

                <button
                    type="button"
                    className="profile-logout-button"
                    onClick={handleLogoutCurrent}
                >
                    Logout current session
                </button>
            </div>
        </main>
    );
};

export default ProfilePage;