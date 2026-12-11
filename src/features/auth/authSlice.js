import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    accessToken: null,
    challengeToken: null,

    user: null,
    session: null,

    nextStep: null,
};

const authSlice = createSlice({
    name: "auth",

    initialState,

    reducers: {
        setMfaChallenge: (state, action) => {
            state.challengeToken = action.payload.challengeToken;
            state.nextStep = action.payload.nextStep;
        },

        setAuthenticated: (state, action) => {
            state.accessToken = action.payload.accessToken;
            state.user = action.payload.user;
            state.session = action.payload.session;

            state.challengeToken = null;
            state.nextStep = null;
        },

        clearAuth: (state) => {
            state.accessToken = null;
            state.challengeToken = null;
            state.user = null;
            state.session = null;
            state.nextStep = null;
        },
    },
});

export const {
    setMfaChallenge,
    setAuthenticated,
    clearAuth,
} = authSlice.actions;

export default authSlice.reducer;