import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveProductImage } from '../src/utils/productImage.ts'

test('known catalog images resolve to local optimized assets, not the external host', () => {
  const url = 'https://ecommerce.routemisr.com/Route-Academy-products/1678298246240-cover.jpeg'
  const image = resolveProductImage(url)
  assert.match(image.src, /^\/products\/.*-400\.webp$/)
  assert.equal(image.srcSet.split(',').length, 2)
  assert.match(resolveProductImage(url, 'detail').src, /^\/products\/.*-1000\.webp$/)
})
test('unknown images stay unchanged and invalid image schemes use the local placeholder', () => {
  assert.equal(
    resolveProductImage('https://example.com/new-photo.jpg').src,
    'https://example.com/new-photo.jpg',
  )
  assert.equal(resolveProductImage('/new-photo.webp').src, '/new-photo.webp')
  for (const value of ['', 'javascript:alert(1)', 'data:text/html,bad', '//example.com/photo']) {
    assert.equal(resolveProductImage(value).src, '/product-placeholder.svg')
  }
})
