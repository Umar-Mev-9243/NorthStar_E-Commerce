import JWT from "jsonwebtoken";
import { configDotenv } from "dotenv";

configDotenv();

const JWT_SECRET = process.env.JWT_SECRET;
const RESET_TOKEN_SECRET = process.env.RESET_TOKEN_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not configured");
}

if (!RESET_TOKEN_SECRET) {
  throw new Error("RESET_TOKEN_SECRET is not configured");
}

// Generate access token
// Used for authenticated API requests.
export const generateAccessToken = (user, expiresIn = "1h") => {
  const payload = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    type: "access",
  };

  return JWT.sign(payload, JWT_SECRET, {
    expiresIn,
  });
};

// Generate refresh token
// Used ONLY by the refresh-token endpoint.
export const generateRefreshToken = (user, expiresIn = "7d") => {
  const payload = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    type: "refresh",
  };

  return JWT.sign(payload, JWT_SECRET, {
    expiresIn,
  });
};

// Verify access token
export const verifyAccessToken = (token) => {
  try {
    const decoded = JWT.verify(token, JWT_SECRET);

    if (typeof decoded !== "object" || decoded === null) {
      return null;
    }

    if (decoded.type !== "access") {
      return null;
    }

    return decoded;
  } catch (error) {
    return null;
  }
};

// Verify refresh token
export const verifyRefreshToken = (token) => {
  try {
    const decoded = JWT.verify(token, JWT_SECRET);

    if (typeof decoded !== "object" || decoded === null) {
      return null;
    }

    if (decoded.type !== "refresh") {
      return null;
    }

    return decoded;
  } catch (error) {
    return null;
  }
};

// Generate password-reset token
// Short-lived and signed with a separate secret.
export const generateResetToken = (user, expiresIn = "15m") => {
  const payload = {
    id: user._id.toString(),
    email: user.email,
    type: "password-reset",
    purpose: "password-reset",
  };

  return JWT.sign(payload, RESET_TOKEN_SECRET, {
    expiresIn,
  });
};

// Verify password-reset token
export const verifyResetToken = (token) => {
  try {
    const decoded = JWT.verify(token, RESET_TOKEN_SECRET);

    if (typeof decoded !== "object" || decoded === null) {
      return null;
    }

    // Token must be specifically a password-reset token.
    if (decoded.type !== "password-reset") {
      return null;
    }

    // Purpose must also explicitly be password-reset.
    if (decoded.purpose !== "password-reset") {
      return null;
    }

    return decoded;
  } catch (error) {
    return null;
  }
};