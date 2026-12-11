import { Link } from "react-router-dom";

const NotFoundPage = () => {
    return (
        <main className="not-found-page">
            <div className="container not-found-page__content">
                <p className="not-found-page__code">
                    404
                </p>

                <h1>Page not found</h1>

                <p>
                    The page you are looking for does not exist.
                </p>

                <Link
                    to="/"
                    className="not-found-page__button"
                >
                    Back to movies
                </Link>
            </div>
        </main>
    );
};

export default NotFoundPage;