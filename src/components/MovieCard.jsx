import { Link } from "react-router-dom";

const MovieCard = ({ movie }) => {
    return (
        <article className="movie-card">
            <img
                src={movie.posterUrl}
                alt={movie.title}
                className="movie-card__poster"
            />

            <div className="movie-card__content">
                <div className="movie-card__info">
                    <h2 className="movie-card__title">
                        {movie.title}
                    </h2>

                    {movie.genre && (
                        <p className="movie-card__genre">
                            {movie.genre}
                        </p>
                    )}

                    <p className="movie-card__duration">
                        {movie.durationMinutes} min
                    </p>
                </div>

                <Link
                    to={`/movies/${movie.id}`}
                    className="movie-card__button"
                >
                    View details
                </Link>
            </div>
        </article>
    );
};

export default MovieCard;