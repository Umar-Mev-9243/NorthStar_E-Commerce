import { verifyResetToken } from "../services/AuthService.js";

export const authorizedRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access Denied",
      });
    }

    next();
  };
};

export const resetPasswordAuthorization = (req, res, next) => {
  const token = req.cookies?.resetToken;

  if (!token) {
    return res.status(401).json({
      message: "Reset token not found or you are not authorized.",
    });
  }

  const decoded = verifyResetToken(token);

  if (!decoded) {
    return res.status(401).json({
      message: "Invalid or expired password reset token.",
    });
  }

  req.resetUser = decoded;

  next();
};