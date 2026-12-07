const categoryImages: Record<string, string> = {
  Electronics: 'https://ecommerce.routemisr.com/Route-Academy-categories/1681511121316.png',
  Audio: 'https://ecommerce.routemisr.com/Route-Academy-products/1678303231249-cover.jpeg',
  Gaming: 'https://ecommerce.routemisr.com/Route-Academy-products/1678303526206-cover.jpeg',
  Accessories: 'https://ecommerce.routemisr.com/Route-Academy-products/1678303526206-cover.jpeg',
  Phones: 'https://ecommerce.routemisr.com/Route-Academy-categories/1681511121316.png',
  Computers: 'https://ecommerce.routemisr.com/Route-Academy-categories/1681511121316.png',
}

export function getProductFallbackImage(category: string) {
  return (
    categoryImages[category] ??
    'https://ecommerce.routemisr.com/Route-Academy-categories/1681511121316.png'
  )
}
