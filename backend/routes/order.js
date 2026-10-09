import { Router } from "express";
import { authMiddleware } from "../middleware/Authmiddleware.js";
import { authorizedRoles } from "../middleware/AuthorizationMiddleware.js";
import { HandleDeleteOrder, HandleGetAdminOrders, HandleGetAllOrders, HandleAdminHideOrder } from "../controllers/orders.js";

const OrderRouter = Router();

OrderRouter.get('/my-orders', authMiddleware, HandleGetAllOrders);

OrderRouter.delete("/:orderId", authMiddleware, HandleDeleteOrder);

// Admin orders.
OrderRouter.get('/admin-orders', authMiddleware, authorizedRoles('admin'), HandleGetAdminOrders);

OrderRouter.delete( "/admin/:orderId", authMiddleware, authorizedRoles("admin"), HandleAdminHideOrder );


export default OrderRouter;