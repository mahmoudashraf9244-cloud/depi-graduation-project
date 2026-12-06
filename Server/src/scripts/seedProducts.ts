import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import mongoose from 'mongoose'
import { products } from '../data/products.js'
import { Product } from '../models/Product.js'

const uri = process.env.MONGODB_URI
if (!uri) throw new Error('MONGODB_URI is required to seed products')

await mongoose.connect(uri)
await Product.deleteMany({ sku: { $in: ['PS5-CHARGE-001', 'BUDS2-GRAPH-001', 'PHONE-IP15-001', 'LAPTOP-MBA2-001', 'KEY-RGB-001', 'MOUSE-WL-001', 'WATCH-S5-001', 'SPEAKER-BT-001'] } })
const referencePath = fileURLToPath(new URL('../data/route-products.json', import.meta.url))
const referenceText = (await readFile(referencePath, 'utf8')).replace(/^\uFEFF/, '')
const reference = JSON.parse(referenceText) as { data?: Array<Record<string, any>> }
const importedProducts = (reference.data ?? []).map((item) => ({
  id: String(item.id ?? item._id),
  name: String(item.title ?? 'Unnamed product'),
  sku: `ROUTE-${String(item.id ?? item._id)}`,
  description: String(item.description ?? ''),
  category: String(item.category?.name ?? 'General'),
  imageUrl: String(item.imageCover ?? item.images?.[0] ?? ''),
  price: Number(item.price ?? 0),
  discountPrice: Number(item.priceAfterDiscount) > 0 ? Number(item.priceAfterDiscount) : null,
  stock: Number(item.quantity ?? 0),
  isActive: true,
}))
const allProducts = [...products, ...importedProducts]
await Product.bulkWrite(
  allProducts.map((product) => ({
    updateOne: {
      filter: { sku: product.sku },
      update: { $set: product },
      upsert: true,
    },
  })),
)
console.log(`Seeded ${allProducts.length} products (${importedProducts.length} imported from reference catalog)`)
await mongoose.disconnect()
