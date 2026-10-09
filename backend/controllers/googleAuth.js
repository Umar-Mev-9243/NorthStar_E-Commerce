import { OAuth2Client } from "google-auth-library";
import User from "../model/user.js";
import { generateRefreshToken } from "../services/AuthService.js";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL;
const FRONTEND_URL = process.env.FRONTEND_URL;

if (!GOOGLE_CLIENT_ID) {
  throw new Error("GOOGLE_CLIENT_ID is not configured");
}

if (!GOOGLE_CLIENT_SECRET) {
  throw new Error("GOOGLE_CLIENT_SECRET is not configured");
}

if (!GOOGLE_CALLBACK_URL) {
  throw new Error("GOOGLE_CALLBACK_URL is not configured");
}

if (!FRONTEND_URL) {
  throw new Error("FRONTEND_URL is not configured");
}

const googleClient = new OAuth2Client(
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL
);

// Helper for redirecting Google errors back to Login
const redirectToLoginWithError = (res, message) => {
  return res.redirect(
    `${FRONTEND_URL}/login?error=${encodeURIComponent(message)}`
  );
};

// Start Google Login
export const HandleGoogleLogin = (req, res) => {
  const authUrl = googleClient.generateAuthUrl({
    access_type: "offline",

    scope: [
      "openid",
      "email",
      "profile",
    ],

    prompt: "select_account",
  });

  return res.redirect(authUrl);
};

// Google Callback
export const HandleGoogleCallback = async (req, res) => {
  try {
    const { code, error } = req.query;

    // User denied/cancelled Google login
    if (error) {
      return redirectToLoginWithError(
        res,
        "Google login was cancelled."
      );
    }

    if (!code) {
      return redirectToLoginWithError(
        res,
        "Google authorization code is missing."
      );
    }

    // Exchange authorization code for Google tokens
    const { tokens } = await googleClient.getToken(code);

    googleClient.setCredentials(tokens);

    // Verify Google's ID token
    const ticket = await googleClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload) {
      return redirectToLoginWithError(
        res,
        "Invalid Google account information."
      );
    }

    const googleId = payload.sub;
    const email = payload.email;
    const fullName = payload.name;
    const emailVerified = payload.email_verified;

    // Make sure Google email exists and is verified
    if (!email || !emailVerified) {
      return redirectToLoginWithError(
        res,
        "Google account email could not be verified."
      );
    }

    // Find user by Google ID
    let user = await User.findOne({ googleId });

    // If Google ID does not exist, check email
    if (!user) {
      user = await User.findOne({ email });

      // Email already belongs to a non-Google account
      if (user && user.authProvider !== "google") {
        return redirectToLoginWithError(
          res,
          "An account with this email already exists. Please login with your email and password."
        );
      }
    }

    // Create new Google user
    if (!user) {
      user = await User.create({
        fullName,
        email,
        googleId,
        authProvider: "google",
        role: "customer",
      });
    }

    // Generate Northstar refresh token
    const refreshToken = generateRefreshToken(user, "7d");

    // Store refresh token in HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production"
      ? "none"
      : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
});

    // Role-based redirect
    if (user.role === "admin") {
      return res.redirect(`${FRONTEND_URL}/admin`);
    }

    return res.redirect(`${FRONTEND_URL}/dashboard`);
  } catch (error) {
    console.error("Google authentication error:", error);

    return redirectToLoginWithError(
      res,
      "Google authentication failed. Please try again."
    );
  }
};