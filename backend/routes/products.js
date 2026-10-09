import {Router} from 'express'
import multer from 'multer'
import { authMiddleware } from '../middleware/Authmiddleware.js';
import {authorizedRoles} from '../middleware/AuthorizationMiddleware.js'
import { HandleCreateProduct, HandleGetAllProducts, HandleUpdateProduct, HandleDeleteProduct } from '../controllers/products.js';


const ProductRouter = Router();
const upload = multer({dest: '/tmp'});

ProductRouter.post('/create-product',authMiddleware, authorizedRoles('admin'),  upload.single('image'), HandleCreateProduct);

ProductRouter.get('/allproducts', HandleGetAllProducts)

ProductRouter.patch( "/update-product/:id", authMiddleware, authorizedRoles('admin'),  upload.single("image"), HandleUpdateProduct);

ProductRouter.delete('/delete-product/:id', authMiddleware, authorizedRoles('admin'),  HandleDeleteProduct);


export default ProductRouter;