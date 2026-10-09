
import { configDotenv } from 'dotenv';
import { verifyAccessToken } from '../services/AuthService.js';
import User from '../model/user.js';

configDotenv();

export const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix

  try {

    const decoded = verifyAccessToken(token);

    if (!decoded) {
      return res.status(401).json({
        message: "Invalid or expired access token"
      })
    }

    const user = await User.findById(decoded.id)
      .select("_id role isDeleted");

    if (!user || user.isDeleted) {
      return res.status(401).json({
        success: false,
        message: "Account is unavailable.",
      });
    }

    req.user = {
      ...decoded,
      id: user._id.toString(),
      role: user.role,
    };

    return next();

  } catch (error) {

    return res.status(401).json({ message: 'Invalid token' });

  }
};

