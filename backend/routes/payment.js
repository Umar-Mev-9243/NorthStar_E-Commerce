import { Router } from 'express'
import { authMiddleware } from '../middleware/Authmiddleware.js';
import { HandleCreateOrder, HandleVerifyPayment } from '../controllers/payment.js';

const PaymentRouter = Router();

PaymentRouter.post("/create-order", authMiddleware, HandleCreateOrder);

PaymentRouter.post("/verify-payment", authMiddleware, HandleVerifyPayment);

export default PaymentRouter;



