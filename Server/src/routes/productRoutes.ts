import { Router } from 'express'
import { getProduct, listProducts } from '../controllers/productController.js'

const productRoutes = Router()
productRoutes.get('/', listProducts)
productRoutes.get('/:productId', getProduct)

export default productRoutes
