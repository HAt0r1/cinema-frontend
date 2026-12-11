import { useEffect, useState } from "react";
import { apiRequest } from "../api/api.js";
import MovieCard from "../components/MovieCard.jsx";

const HomePage = () => {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadMovies = async () => {
            try {
                const data = await apiRequest("/movies");

                setMovies(data.movies ?? data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        loadMovies();
    }, []);

    if (loading) {
        return (
            <div className="container page-message">
                Loading movies...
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

    return (
        <main className="container home-page">
            <div className="home-page__heading">
                <div>
                    <p className="home-page__eyebrow">
                        Now showing
                    </p>

                    <h1>Movies</h1>
                </div>

                <p className="home-page__count">
                    {movies.length} movies
                </p>
            </div>

            <section className="movie-grid">
                {movies.map((movie) => (
                    <MovieCard
                        key={movie.id}
                        movie={movie}
                    />
                ))}
            </section>
        </main>
    );
};

export default HomePage;