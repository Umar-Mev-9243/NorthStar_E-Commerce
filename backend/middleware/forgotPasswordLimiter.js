import { rateLimit } from 'express-rate-limit'

export const forgotPasswordRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,

    message:{
        message: 'Chutiya hai kiya! bcuz too many request.\nYou can send a new request after 15m'
    }
})