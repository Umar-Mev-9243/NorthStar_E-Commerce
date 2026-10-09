import express from 'express';
import { authMiddleware } from '../middleware/Authmiddleware.js';
import { HandleAuthMeRoute, HandleDeleteCustomer, HandleGetAllCustomers, HandleGetNewUser, HandleLoginRoute, HandleLogoutRoute, HandleRefreshTokenRoute, HandleRegisterRoute } from '../controllers/user.js';
import { authorizedRoles, resetPasswordAuthorization } from '../middleware/AuthorizationMiddleware.js';
import { forgotPasswordRateLimiter } from '../middleware/forgotPasswordLimiter.js';
import { HandleForgotPassword, HandleResetPassword, HandleVerifyOTP } from '../controllers/forgotPassword.js';
import { HandleGoogleCallback, HandleGoogleLogin } from '../controllers/googleAuth.js';


const UserRouter = express.Router();

UserRouter.post('/register', HandleRegisterRoute);

UserRouter.post('/login', HandleLoginRoute);

UserRouter.get('/me', authMiddleware, HandleAuthMeRoute);

UserRouter.post('/refresh-token', HandleRefreshTokenRoute);

UserRouter.post('/logout',authMiddleware, HandleLogoutRoute);

UserRouter.get('/new-signup-user', authMiddleware, authorizedRoles('admin'), HandleGetNewUser);

UserRouter.get('/customer',authMiddleware, authorizedRoles('admin'), HandleGetAllCustomers);

UserRouter.delete( "/customer/:customerId", authMiddleware, authorizedRoles("admin"), HandleDeleteCustomer);

// FORGOT PASSWORD ROUTES:-
UserRouter.post('/forgot-password', forgotPasswordRateLimiter, HandleForgotPassword);

UserRouter.post('/verify-otp', HandleVerifyOTP);

UserRouter.patch('/reset-password',resetPasswordAuthorization, HandleResetPassword);

// GOOGLE AUTH ROUTES:-
UserRouter.get('/google', HandleGoogleLogin);

UserRouter.get('/google/callback', HandleGoogleCallback);

export default UserRouter;