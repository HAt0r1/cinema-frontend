import { useEffect, useState } from "react";
import {
    useDispatch,
    useSelector,
} from "react-redux";
import {
    Navigate,
    useNavigate,
} from "react-router-dom";

import { apiRequest } from "../api/api.js";

import {
    clearAuth,
    setAuthenticated,
} from "../features/auth/authSlice.js";

const MfaPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const {
        challengeToken,
        nextStep,
    } = useSelector((state) => state.auth);

    const [code, setCode] = useState("");

    const [qrCode, setQrCode] = useState("");
    const [manualKey, setManualKey] = useState("");

    const [loadingSetup, setLoadingSetup] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] = useState("");

    useEffect(() => {
        if (
            !challengeToken ||
            nextStep !== "TOTP_SETUP_REQUIRED"
        ) {
            return;
        }

        const loadTotpSetup = async () => {
            try {
                setLoadingSetup(true);
                setError("");

                const data = await apiRequest(
                    "/auth/totp/setup",
                    {
                        method: "POST",

                        headers: {
                            Authorization: `Bearer ${challengeToken}`,
                        },
                    },
                );

                setQrCode(data.qrCode);
                setManualKey(data.manualKey);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoadingSetup(false);
            }
        };

        loadTotpSetup();
    }, [challengeToken, nextStep]);

    if (!challengeToken || !nextStep) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    const handleCodeChange = (event) => {
        const value = event.target.value
            .replace(/\D/g, "")
            .slice(0, 6);

        setCode(value);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (code.length !== 6) {
            setError(
                "Enter a valid 6-digit authentication code",
            );

            return;
        }

        try {
            setSubmitting(true);
            setError("");

            if (
                nextStep === "TOTP_SETUP_REQUIRED"
            ) {
                await apiRequest(
                    "/auth/totp/verify-setup",
                    {
                        method: "POST",

                        headers: {
                            Authorization: `Bearer ${challengeToken}`,
                        },

                        body: JSON.stringify({
                            code,
                        }),
                    },
                );

                /*
                 * Initial TOTP setup is complete.
                 * The backend setup endpoint does not create
                 * an authenticated session, so sign in again.
                 */
                dispatch(clearAuth());

                navigate("/login", {
                    replace: true,
                    state: {
                        message:
                            "Two-factor authentication has been enabled. Please sign in again.",
                    },
                });

                return;
            }

            if (nextStep === "TOTP_REQUIRED") {
                const data = await apiRequest(
                    "/auth/totp/verify",
                    {
                        method: "POST",

                        headers: {
                            Authorization: `Bearer ${challengeToken}`,
                        },

                        body: JSON.stringify({
                            code,
                        }),
                    },
                );

                dispatch(
                    setAuthenticated({
                        accessToken: data.accessToken,
                        user: data.user,
                        session: data.session,
                    }),
                );

                navigate("/", {
                    replace: true,
                });
            }
        } catch (error) {
            setError(error.message);
            setCode("");
        } finally {
            setSubmitting(false);
        }
    };

    const isSetup =
        nextStep === "TOTP_SETUP_REQUIRED";

    return (
        <main className="auth-page">
            <section className="auth-card mfa-card">
                <div className="auth-card__header">
                    <p className="auth-card__eyebrow">
                        Two-factor authentication
                    </p>

                    <h1>
                        {isSetup
                            ? "Set up authenticator"
                            : "Verify your identity"}
                    </h1>

                    <p>
                        {isSetup
                            ? "Scan the QR code with Google Authenticator and enter the generated 6-digit code."
                            : "Enter the 6-digit code from your authenticator application."}
                    </p>
                </div>

                {isSetup && (
                    <div className="mfa-setup">
                        {loadingSetup ? (
                            <p className="mfa-setup__loading">
                                Generating QR code...
                            </p>
                        ) : (
                            <>
                                {qrCode && (
                                    <div className="mfa-setup__qr">
                                        <img
                                            src={qrCode}
                                            alt="TOTP QR code"
                                        />
                                    </div>
                                )}

                                {manualKey && (
                                    <div className="mfa-setup__manual">
                    <span>
                      Manual setup key
                    </span>

                                        <code>
                                            {manualKey}
                                        </code>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >
                    <label className="auth-field">
            <span>
              Authentication code
            </span>

                        <input
                            className="mfa-code-input"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            placeholder="000000"
                            value={code}
                            onChange={handleCodeChange}
                            maxLength={6}
                            required
                            autoFocus
                        />
                    </label>

                    {error && (
                        <p className="auth-form__error">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="auth-form__button"
                        disabled={
                            submitting ||
                            loadingSetup ||
                            code.length !== 6
                        }
                    >
                        {submitting
                            ? "Verifying..."
                            : isSetup
                                ? "Enable two-factor authentication"
                                : "Verify code"}
                    </button>
                </form>

                <button
                    type="button"
                    className="mfa-card__cancel"
                    onClick={() => {
                        dispatch(clearAuth());
                        navigate("/login");
                    }}
                >
                    Cancel authentication
                </button>
            </section>
        </main>
    );
};

export default MfaPage;