import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/api.js";

const MoviePage = () => {
    const { id } = useParams();

    const [movie, setMovie] = useState(null);
    const [showtimes, setShowtimes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadMovie = async () => {
            try {
                setLoading(true);
                setError("");

                const [movieData, showtimesData] = await Promise.all([
                    apiRequest(`/movies/${id}`),
                    apiRequest(`/showtimes/movie/${id}`),
                ]);

                setMovie(movieData.movie ?? movieData);
                setShowtimes(showtimesData.showtimes ?? showtimesData);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        loadMovie();
    }, [id]);

    if (loading) {
        return (
            <div className="container page-message">
                Loading movie...
            </div>
        );
    }

    if (error) {
        return (
            <div className="container page-message page-message--error">
                {error}
            </div>
        );
    }

    if (!movie) {
        return (
            <div className="container page-message">
                Movie not found
            </div>
        );
    }

    const formattedReleaseDate = movie.releaseDate
        ? new Date(movie.releaseDate).toLocaleDateString("uk-UA")
        : null;

    return (
        <main className="movie-page">
            <section className="container movie-details">
                <div className="movie-details__poster-wrapper">
                    <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="movie-details__poster"
                    />
                </div>

                <div className="movie-details__content">
                    <Link to="/" className="movie-details__back">
                        ← Back to movies
                    </Link>

                    <h1>{movie.title}</h1>

                    {movie.originalTitle &&
                        movie.originalTitle !== movie.title && (
                            <p className="movie-details__original-title">
                                {movie.originalTitle}
                            </p>
                        )}

                    <div className="movie-details__meta">
                        {movie.genre && <span>{movie.genre}</span>}

                        <span>{movie.durationMinutes} min</span>

                        {formattedReleaseDate && (
                            <span>{formattedReleaseDate}</span>
                        )}

                        {movie.ageRating && (
                            <span>{movie.ageRating}</span>
                        )}
                    </div>

                    <p className="movie-details__description">
                        {movie.description}
                    </p>

                    {movie.trailerUrl && (
                        <a
                            href={movie.trailerUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="movie-details__trailer"
                        >
                            Watch trailer
                        </a>
                    )}
                </div>
            </section>

            <section className="container showtimes-section">
                <div className="showtimes-section__heading">
                    <div>
                        <p className="showtimes-section__eyebrow">
                            Schedule
                        </p>

                        <h2>Available showtimes</h2>
                    </div>
                </div>

                {showtimes.length === 0 ? (
                    <p className="showtimes-section__empty">
                        No available showtimes for this movie.
                    </p>
                ) : (
                    <div className="showtimes-list">
                        {showtimes.map((showtime) => {
                            const startsAt = new Date(showtime.startsAt);

                            return (
                                <Link
                                    key={showtime.id}
                                    to={`/showtimes/${showtime.id}/seats`}
                                    className="showtime-card"
                                >
                                    <div>
                                        <p className="showtime-card__date">
                                            {startsAt.toLocaleDateString("uk-UA")}
                                        </p>

                                        <p className="showtime-card__time">
                                            {startsAt.toLocaleTimeString("uk-UA", {
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </p>
                                    </div>

                                    <div className="showtime-card__right">
                    <span className="showtime-card__price">
                      {showtime.price} UAH
                    </span>

                                        <span className="showtime-card__action">
                      Select seats →
                    </span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
};

export default MoviePage;