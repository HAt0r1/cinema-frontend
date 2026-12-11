import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import { apiRequest } from "../api/api.js";

const initialMovieForm = {
    title: "",
    originalTitle: "",
    description: "",
    genre: "",
    durationMinutes: "",
    ageRating: "",
    releaseDate: "",
    posterUrl: "",
    trailerUrl: "",
};

const initialShowtimeForm = {
    movieId: "",
    startsAt: "",
    price: "",
};

const AdminPage = () => {
    const { accessToken, user } = useSelector(
        (state) => state.auth,
    );

    const isAdmin = user?.roles?.includes("ADMIN");

    const [events, setEvents] = useState([]);
    const [movies, setMovies] = useState([]);
    const [showtimes, setShowtimes] = useState([]);

    const [loading, setLoading] = useState(true);
    const [savingMovie, setSavingMovie] = useState(false);
    const [savingShowtime, setSavingShowtime] =
        useState(false);

    const [error, setError] = useState("");
    const [movieMessage, setMovieMessage] = useState("");
    const [showtimeMessage, setShowtimeMessage] =
        useState("");

    const [movieForm, setMovieForm] =
        useState(initialMovieForm);

    const [showtimeForm, setShowtimeForm] =
        useState(initialShowtimeForm);

    const [editingMovieId, setEditingMovieId] =
        useState(null);

    const [editingShowtimeId, setEditingShowtimeId] =
        useState(null);

    const loadAdminData = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                eventsData,
                moviesData,
                showtimesData,
            ] = await Promise.all([
                apiRequest("/admin/security-events", {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }),

                apiRequest("/movies"),

                apiRequest("/showtimes"),
            ]);

            setEvents(eventsData.events ?? eventsData);
            setMovies(moviesData.movies ?? moviesData);
            setShowtimes(
                showtimesData.showtimes ?? showtimesData,
            );
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!accessToken || !isAdmin) {
            return;
        }

        loadAdminData();
    }, [accessToken, isAdmin]);

    const stats = useMemo(() => {
        return {
            total: events.length,

            success: events.filter(
                (event) => event.result === "SUCCESS",
            ).length,

            failure: events.filter(
                (event) => event.result === "FAILURE",
            ).length,

            denied: events.filter(
                (event) => event.result === "DENIED",
            ).length,
        };
    }, [events]);

    if (!accessToken) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    const handleMovieChange = (event) => {
        const { name, value } = event.target;

        setMovieForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const resetMovieForm = () => {
        setMovieForm(initialMovieForm);
        setEditingMovieId(null);
        setMovieMessage("");
    };

    const handleEditMovie = (movie) => {
        setEditingMovieId(movie.id);

        setMovieForm({
            title: movie.title ?? "",
            originalTitle: movie.originalTitle ?? "",
            description: movie.description ?? "",
            genre: movie.genre ?? "",
            durationMinutes:
                movie.durationMinutes?.toString() ?? "",
            ageRating: movie.ageRating ?? "",
            releaseDate: movie.releaseDate
                ? new Date(movie.releaseDate)
                    .toISOString()
                    .slice(0, 10)
                : "",
            posterUrl: movie.posterUrl ?? "",
            trailerUrl: movie.trailerUrl ?? "",
        });

        setMovieMessage("");
    };

    const handleMovieSubmit = async (event) => {
        event.preventDefault();

        try {
            setSavingMovie(true);
            setError("");
            setMovieMessage("");

            const payload = {
                title: movieForm.title,
                description: movieForm.description,
                durationMinutes: Number(
                    movieForm.durationMinutes,
                ),

                ...(movieForm.originalTitle && {
                    originalTitle: movieForm.originalTitle,
                }),

                ...(movieForm.genre && {
                    genre: movieForm.genre,
                }),

                ...(movieForm.ageRating && {
                    ageRating: movieForm.ageRating,
                }),

                ...(movieForm.releaseDate && {
                    releaseDate: new Date(
                        `${movieForm.releaseDate}T00:00:00.000Z`,
                    ).toISOString(),
                }),

                ...(movieForm.posterUrl && {
                    posterUrl: movieForm.posterUrl,
                }),

                ...(movieForm.trailerUrl && {
                    trailerUrl: movieForm.trailerUrl,
                }),
            };

            if (editingMovieId) {
                await apiRequest(
                    `/movies/${editingMovieId}`,
                    {
                        method: "PATCH",

                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },

                        body: JSON.stringify(payload),
                    },
                );

                setMovieMessage(
                    "Movie updated successfully",
                );
            } else {
                await apiRequest("/movies", {
                    method: "POST",

                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },

                    body: JSON.stringify(payload),
                });

                setMovieMessage(
                    "Movie created successfully",
                );
            }

            setMovieForm(initialMovieForm);
            setEditingMovieId(null);

            const moviesData = await apiRequest("/movies");

            setMovies(
                moviesData.movies ?? moviesData,
            );
        } catch (error) {
            setError(error.message);
        } finally {
            setSavingMovie(false);
        }
    };

    const handleDeactivateMovie = async (movieId) => {
        const confirmed = window.confirm(
            "Deactivate this movie?",
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");
            setMovieMessage("");

            await apiRequest(`/movies/${movieId}`, {
                method: "DELETE",

                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            setMovieMessage(
                "Movie deactivated successfully",
            );

            const moviesData = await apiRequest("/movies");

            setMovies(
                moviesData.movies ?? moviesData,
            );
        } catch (error) {
            setError(error.message);
        }
    };

    const handleShowtimeChange = (event) => {
        const { name, value } = event.target;

        setShowtimeForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const resetShowtimeForm = () => {
        setShowtimeForm(initialShowtimeForm);
        setEditingShowtimeId(null);
        setShowtimeMessage("");
    };

    const handleEditShowtime = (showtime) => {
        const startsAt = new Date(showtime.startsAt);

        const offset = startsAt.getTimezoneOffset();

        const localDate = new Date(
            startsAt.getTime() - offset * 60 * 1000,
        );

        setEditingShowtimeId(showtime.id);

        setShowtimeForm({
            movieId: showtime.movieId.toString(),

            startsAt: localDate
                .toISOString()
                .slice(0, 16),

            price: showtime.price.toString(),
        });

        setShowtimeMessage("");
    };

    const handleShowtimeSubmit = async (event) => {
        event.preventDefault();

        try {
            setSavingShowtime(true);
            setError("");
            setShowtimeMessage("");

            const payload = {
                movieId: Number(showtimeForm.movieId),

                startsAt: new Date(
                    showtimeForm.startsAt,
                ).toISOString(),

                price: Number(showtimeForm.price),
            };

            if (editingShowtimeId) {
                await apiRequest(
                    `/showtimes/${editingShowtimeId}`,
                    {
                        method: "PATCH",

                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                        },

                        body: JSON.stringify(payload),
                    },
                );

                setShowtimeMessage(
                    "Showtime updated successfully",
                );
            } else {
                await apiRequest("/showtimes", {
                    method: "POST",

                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },

                    body: JSON.stringify(payload),
                });

                setShowtimeMessage(
                    "Showtime created successfully",
                );
            }

            setShowtimeForm(initialShowtimeForm);
            setEditingShowtimeId(null);

            const showtimesData =
                await apiRequest("/showtimes");

            setShowtimes(
                showtimesData.showtimes ?? showtimesData,
            );
        } catch (error) {
            setError(error.message);
        } finally {
            setSavingShowtime(false);
        }
    };

    if (loading) {
        return (
            <div className="container page-message">
                Loading admin panel...
            </div>
        );
    }

    return (
        <main className="admin-page">
            <div className="container">
                <div className="admin-page__heading">
                    <div>
                        <p className="admin-page__eyebrow">
                            Administration
                        </p>

                        <h1>Admin panel</h1>

                        <p className="admin-page__description">
                            Security monitoring and cinema management.
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="admin-message admin-message--error">
                        {error}
                    </div>
                )}

                <section className="admin-stats">
                    <article className="admin-stat-card">
                        <span>Total events</span>
                        <strong>{stats.total}</strong>
                    </article>

                    <article className="admin-stat-card">
                        <span>Successful</span>
                        <strong>{stats.success}</strong>
                    </article>

                    <article className="admin-stat-card">
                        <span>Failed</span>
                        <strong>{stats.failure}</strong>
                    </article>

                    <article className="admin-stat-card">
                        <span>Access denied</span>
                        <strong>{stats.denied}</strong>
                    </article>
                </section>

                {/* MOVIE FORM */}

                <section className="admin-section">
                    <div className="admin-section__heading">
                        <div>
                            <p className="admin-page__eyebrow">
                                Movies
                            </p>

                            <h2>
                                {editingMovieId
                                    ? "Edit movie"
                                    : "Add movie"}
                            </h2>
                        </div>

                        {editingMovieId && (
                            <button
                                type="button"
                                className="admin-secondary-button"
                                onClick={resetMovieForm}
                            >
                                Cancel editing
                            </button>
                        )}
                    </div>

                    {movieMessage && (
                        <div className="admin-message admin-message--success">
                            {movieMessage}
                        </div>
                    )}

                    <form
                        className="admin-movie-form"
                        onSubmit={handleMovieSubmit}
                    >
                        <label>
                            <span>Title</span>

                            <input
                                name="title"
                                value={movieForm.title}
                                onChange={handleMovieChange}
                                required
                            />
                        </label>

                        <label>
                            <span>Original title</span>

                            <input
                                name="originalTitle"
                                value={movieForm.originalTitle}
                                onChange={handleMovieChange}
                            />
                        </label>

                        <label className="admin-movie-form__wide">
                            <span>Description</span>

                            <textarea
                                name="description"
                                value={movieForm.description}
                                onChange={handleMovieChange}
                                required
                            />
                        </label>

                        <label>
                            <span>Genre</span>

                            <input
                                name="genre"
                                value={movieForm.genre}
                                onChange={handleMovieChange}
                            />
                        </label>

                        <label>
                            <span>Duration, min</span>

                            <input
                                type="number"
                                name="durationMinutes"
                                min="1"
                                value={movieForm.durationMinutes}
                                onChange={handleMovieChange}
                                required
                            />
                        </label>

                        <label>
                            <span>Age rating</span>

                            <input
                                name="ageRating"
                                value={movieForm.ageRating}
                                onChange={handleMovieChange}
                            />
                        </label>

                        <label>
                            <span>Release date</span>

                            <input
                                type="date"
                                name="releaseDate"
                                value={movieForm.releaseDate}
                                onChange={handleMovieChange}
                            />
                        </label>

                        <label className="admin-movie-form__wide">
                            <span>Poster URL</span>

                            <input
                                type="url"
                                name="posterUrl"
                                value={movieForm.posterUrl}
                                onChange={handleMovieChange}
                            />
                        </label>

                        <label className="admin-movie-form__wide">
                            <span>Trailer URL</span>

                            <input
                                type="url"
                                name="trailerUrl"
                                value={movieForm.trailerUrl}
                                onChange={handleMovieChange}
                            />
                        </label>

                        <div className="admin-movie-form__actions">
                            <button
                                type="submit"
                                className="admin-primary-button"
                                disabled={savingMovie}
                            >
                                {savingMovie
                                    ? "Saving..."
                                    : editingMovieId
                                        ? "Save changes"
                                        : "Add movie"}
                            </button>
                        </div>
                    </form>
                </section>

                {/* MOVIE LIST */}

                <section className="admin-section">
                    <div className="admin-section__heading">
                        <div>
                            <p className="admin-page__eyebrow">
                                Catalog
                            </p>

                            <h2>Movies</h2>
                        </div>

                        <span className="admin-section__count">
              {movies.length} active movies
            </span>
                    </div>

                    <div className="admin-movie-list">
                        {movies.map((movie) => (
                            <article
                                key={movie.id}
                                className="admin-movie-card"
                            >
                                {movie.posterUrl && (
                                    <img
                                        src={movie.posterUrl}
                                        alt={movie.title}
                                        className="admin-movie-card__poster"
                                    />
                                )}

                                <div className="admin-movie-card__content">
                                    <div>
                                        <h3>{movie.title}</h3>

                                        <p>
                                            {movie.genre || "No genre"} ·{" "}
                                            {movie.durationMinutes} min
                                        </p>
                                    </div>

                                    <div className="admin-movie-card__actions">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleEditMovie(movie)
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="admin-movie-card__delete"
                                            onClick={() =>
                                                handleDeactivateMovie(
                                                    movie.id,
                                                )
                                            }
                                        >
                                            Deactivate
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* SHOWTIME FORM */}

                <section className="admin-section">
                    <div className="admin-section__heading">
                        <div>
                            <p className="admin-page__eyebrow">
                                Schedule
                            </p>

                            <h2>
                                {editingShowtimeId
                                    ? "Edit showtime"
                                    : "Add showtime"}
                            </h2>
                        </div>

                        {editingShowtimeId && (
                            <button
                                type="button"
                                className="admin-secondary-button"
                                onClick={resetShowtimeForm}
                            >
                                Cancel editing
                            </button>
                        )}
                    </div>

                    {showtimeMessage && (
                        <div className="admin-message admin-message--success">
                            {showtimeMessage}
                        </div>
                    )}

                    <form
                        className="admin-showtime-form"
                        onSubmit={handleShowtimeSubmit}
                    >
                        <label>
                            <span>Movie</span>

                            <select
                                name="movieId"
                                value={showtimeForm.movieId}
                                onChange={handleShowtimeChange}
                                required
                            >
                                <option value="">
                                    Select movie
                                </option>

                                {movies.map((movie) => (
                                    <option
                                        key={movie.id}
                                        value={movie.id}
                                    >
                                        {movie.title}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            <span>Date and time</span>

                            <input
                                type="datetime-local"
                                name="startsAt"
                                value={showtimeForm.startsAt}
                                onChange={handleShowtimeChange}
                                required
                            />
                        </label>

                        <label>
                            <span>Price, UAH</span>

                            <input
                                type="number"
                                name="price"
                                min="1"
                                step="0.01"
                                value={showtimeForm.price}
                                onChange={handleShowtimeChange}
                                required
                            />
                        </label>

                        <div className="admin-showtime-form__actions">
                            <button
                                type="submit"
                                className="admin-primary-button"
                                disabled={savingShowtime}
                            >
                                {savingShowtime
                                    ? "Saving..."
                                    : editingShowtimeId
                                        ? "Save changes"
                                        : "Add showtime"}
                            </button>
                        </div>
                    </form>
                </section>

                {/* SHOWTIME LIST */}

                <section className="admin-section">
                    <div className="admin-section__heading">
                        <div>
                            <p className="admin-page__eyebrow">
                                Schedule
                            </p>

                            <h2>Upcoming showtimes</h2>
                        </div>

                        <span className="admin-section__count">
              {showtimes.length} showtimes
            </span>
                    </div>

                    <div className="admin-showtime-list">
                        {showtimes.map((showtime) => {
                            const startsAt = new Date(
                                showtime.startsAt,
                            );

                            return (
                                <article
                                    key={showtime.id}
                                    className="admin-showtime-card"
                                >
                                    <div>
                                        <h3>
                                            {showtime.movie?.title ||
                                                `Movie #${showtime.movieId}`}
                                        </h3>

                                        <p>
                                            {startsAt.toLocaleDateString(
                                                "uk-UA",
                                            )}
                                            {" · "}
                                            {startsAt.toLocaleTimeString(
                                                "uk-UA",
                                                {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                },
                                            )}
                                        </p>
                                    </div>

                                    <div className="admin-showtime-card__right">
                                        <strong>
                                            {showtime.price} UAH
                                        </strong>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleEditShowtime(showtime)
                                            }
                                        >
                                            Edit
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>

                {/* SECURITY EVENTS */}

                <section className="admin-section">
                    <div className="admin-section__heading">
                        <div>
                            <p className="admin-page__eyebrow">
                                Audit log
                            </p>

                            <h2>Security events</h2>
                        </div>

                        <span className="admin-section__count">
              Latest {events.length} events
            </span>
                    </div>

                    {events.length === 0 ? (
                        <div className="admin-empty">
                            No security events found.
                        </div>
                    ) : (
                        <div className="security-table-wrapper">
                            <table className="security-table">
                                <thead>
                                <tr>
                                    <th>Event</th>
                                    <th>Result</th>
                                    <th>User</th>
                                    <th>Resource</th>
                                    <th>IP</th>
                                    <th>Date</th>
                                </tr>
                                </thead>

                                <tbody>
                                {events.map((event) => (
                                    <tr key={event.id}>
                                        <td>
                                            <strong>
                                                {event.eventType}
                                            </strong>
                                        </td>

                                        <td>
                        <span
                            className={`security-result security-result--${event.result?.toLowerCase()}`}
                        >
                          {event.result}
                        </span>
                                        </td>

                                        <td>
                                            {event.userId ?? "—"}
                                        </td>

                                        <td>
                                            {event.resource ?? "—"}
                                        </td>

                                        <td>
                                            {event.ipAddress ?? "—"}
                                        </td>

                                        <td>
                                            {new Date(
                                                event.createdAt,
                                            ).toLocaleString("uk-UA")}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
};

export default AdminPage;