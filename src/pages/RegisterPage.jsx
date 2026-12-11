import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { apiRequest } from "../api/api.js";

const RegisterPage = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            await apiRequest("/auth/register", {
                method: "POST",
                body: JSON.stringify(form),
            });

            setSuccess("Registration completed successfully");

            setTimeout(() => {
                navigate("/login");
            }, 800);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-card">
                <div className="auth-card__header">
                    <p className="auth-card__eyebrow">
                        Create account
                    </p>

                    <h1>Register</h1>

                    <p>
                        Create an account to book cinema tickets.
                    </p>
                </div>

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >
                    <label className="auth-field">
                        <span>Full name</span>

                        <input
                            type="text"
                            name="fullName"
                            value={form.fullName}
                            onChange={handleChange}
                            autoComplete="name"
                        />
                    </label>

                    <label className="auth-field">
                        <span>Email</span>

                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />
                    </label>

                    <label className="auth-field">
                        <span>Password</span>

                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                        />
                    </label>

                    {error && (
                        <p className="auth-form__error">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p className="auth-form__success">
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="auth-form__button"
                        disabled={loading}
                    >
                        {loading
                            ? "Creating account..."
                            : "Create account"}
                    </button>
                </form>

                <p className="auth-card__footer">
                    Already have an account?{" "}
                    <Link to="/login">
                        Login
                    </Link>
                </p>
            </section>
        </main>
    );
};

export default RegisterPage;