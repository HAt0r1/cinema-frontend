import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import { apiRequest } from "../api/api.js";

const BookingsPage = () => {
    const { accessToken } = useSelector((state) => state.auth);

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!accessToken) {
            return;
        }

        const loadBookings = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await apiRequest("/bookings/me", {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                });

                setBookings(data.bookings ?? data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        loadBookings();
    }, [accessToken]);

    if (!accessToken) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    if (loading) {
        return (
            <div className="container page-message">
                Loading bookings...
            </div>
        );
    }

    return (
        <main className="bookings-page">
            <div className="container">
                <div className="bookings-page__heading">
                    <div>
                        <p className="bookings-page__eyebrow">
                            Account
                        </p>

                        <h1>My bookings</h1>
                    </div>

                    <p className="bookings-page__count">
                        {bookings.length} bookings
                    </p>
                </div>

                {error && (
                    <div className="bookings-message bookings-message--error">
                        {error}
                    </div>
                )}

                {bookings.length === 0 ? (
                    <div className="bookings-empty">
                        <h2>No bookings yet</h2>

                        <p>
                            Choose a movie and book a seat to see it here.
                        </p>
                    </div>
                ) : (
                    <div className="booking-list">
                        {bookings.map((booking) => {
                            const movie = booking.showtime?.movie;
                            const showtime = booking.showtime;

                            const startsAt = showtime?.startsAt
                                ? new Date(showtime.startsAt)
                                : null;

                            return (
                                <article
                                    key={booking.id}
                                    className="booking-card"
                                >
                                    {movie?.posterUrl && (
                                        <img
                                            src={movie.posterUrl}
                                            alt={movie.title}
                                            className="booking-card__poster"
                                        />
                                    )}

                                    <div className="booking-card__content">
                                        <div className="booking-card__top">
                                            <div>
                                                <h2>
                                                    {movie?.title || "Movie"}
                                                </h2>

                                                {startsAt && (
                                                    <p className="booking-card__date">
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
                                                )}
                                            </div>

                                            <span
                                                className={`booking-status booking-status--${booking.status?.toLowerCase()}`}
                                            >
                        {booking.status}
                      </span>
                                        </div>

                                        <div className="booking-card__details">
                                            <div>
                                                <span>Seat</span>

                                                <strong>
                                                    {booking.seat
                                                        ? `${booking.seat.rowLabel}${booking.seat.seatNumber}`
                                                        : "—"}
                                                </strong>
                                            </div>

                                            <div>
                                                <span>Price</span>

                                                <strong>
                                                    {showtime?.price
                                                        ? `${showtime.price} UAH`
                                                        : "—"}
                                                </strong>
                                            </div>

                                            <div>
                                                <span>Booking ID</span>

                                                <strong>
                                                    #{booking.id}
                                                </strong>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
};

export default BookingsPage;