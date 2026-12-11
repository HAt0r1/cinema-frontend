import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";

import { apiRequest } from "../api/api.js";

const SeatsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const { accessToken } = useSelector((state) => state.auth);

    const [seats, setSeats] = useState([]);
    const [selectedSeatId, setSelectedSeatId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadSeats = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest(
                `/showtimes/${id}/seats`,
            );

            setSeats(data.seats ?? []);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSeats();
    }, [id]);

    const groupedSeats = useMemo(() => {
        return seats.reduce((groups, seat) => {
            if (!groups[seat.rowLabel]) {
                groups[seat.rowLabel] = [];
            }

            groups[seat.rowLabel].push(seat);

            return groups;
        }, {});
    }, [seats]);

    const selectedSeat = seats.find(
        (seat) => seat.id === selectedSeatId,
    );

    const handleSeatClick = (seat) => {
        if (seat.status === "BOOKED") {
            return;
        }

        setSuccess("");
        setError("");

        setSelectedSeatId(seat.id);
    };

    const handleBooking = async () => {
        if (!selectedSeat) {
            return;
        }

        if (!accessToken) {
            navigate("/login");
            return;
        }

        try {
            setBooking(true);
            setError("");
            setSuccess("");

            await apiRequest("/bookings", {
                method: "POST",

                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },

                body: JSON.stringify({
                    showtimeId: Number(id),
                    seatId: selectedSeat.id,
                }),
            });

            setSuccess(
                `Seat ${selectedSeat.rowLabel}${selectedSeat.seatNumber} booked successfully`,
            );

            setSelectedSeatId(null);

            await loadSeats();
        } catch (error) {
            setError(error.message);
            await loadSeats();
        } finally {
            setBooking(false);
        }
    };

    if (loading) {
        return (
            <div className="container page-message">
                Loading seats...
            </div>
        );
    }

    return (
        <main className="seats-page">
            <div className="container">
                <Link
                    to="/"
                    className="seats-page__back"
                >
                    ← Back to movies
                </Link>

                <div className="seats-page__heading">
                    <div>
                        <p className="seats-page__eyebrow">
                            Select your seat
                        </p>

                        <h1>Cinema hall</h1>
                    </div>

                    <p className="seats-page__showtime">
                        Showtime #{id}
                    </p>
                </div>

                {error && (
                    <div className="seat-message seat-message--error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="seat-message seat-message--success">
                        {success}
                    </div>
                )}

                <section className="cinema-hall">
                    <div className="cinema-screen">
                        <span>SCREEN</span>
                    </div>

                    <div className="seat-legend">
                        <div className="seat-legend__item">
                            <span className="seat-example seat-example--available" />
                            Available
                        </div>

                        <div className="seat-legend__item">
                            <span className="seat-example seat-example--selected" />
                            Selected
                        </div>

                        <div className="seat-legend__item">
                            <span className="seat-example seat-example--booked" />
                            Booked
                        </div>
                    </div>

                    <div className="seat-map">
                        {Object.entries(groupedSeats).map(
                            ([rowLabel, rowSeats]) => (
                                <div
                                    key={rowLabel}
                                    className="seat-row"
                                >
                  <span className="seat-row__label">
                    {rowLabel}
                  </span>

                                    <div className="seat-row__seats">
                                        {rowSeats.map((seat) => {
                                            const isSelected =
                                                selectedSeatId === seat.id;

                                            const classNames = [
                                                "seat",

                                                seat.status === "BOOKED"
                                                    ? "seat--booked"
                                                    : "seat--available",

                                                isSelected
                                                    ? "seat--selected"
                                                    : "",
                                            ]
                                                .filter(Boolean)
                                                .join(" ");

                                            return (
                                                <button
                                                    key={seat.id}
                                                    type="button"
                                                    className={classNames}
                                                    disabled={
                                                        seat.status === "BOOKED"
                                                    }
                                                    onClick={() =>
                                                        handleSeatClick(seat)
                                                    }
                                                    title={`${seat.rowLabel}${seat.seatNumber}`}
                                                >
                                                    {seat.seatNumber}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ),
                        )}
                    </div>
                </section>

                <section className="seat-summary">
                    <div>
                        <p className="seat-summary__label">
                            Selected seat
                        </p>

                        <p className="seat-summary__value">
                            {selectedSeat
                                ? `${selectedSeat.rowLabel}${selectedSeat.seatNumber}`
                                : "No seat selected"}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="seat-summary__button"
                        disabled={!selectedSeat || booking}
                        onClick={handleBooking}
                    >
                        {booking
                            ? "Booking..."
                            : accessToken
                                ? "Book seat"
                                : "Login to book"}
                    </button>
                </section>
            </div>
        </main>
    );
};

export default SeatsPage;