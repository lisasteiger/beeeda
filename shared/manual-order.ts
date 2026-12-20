import { isManualOrderId, type Product } from './shop.ts'
export const manualOrderProduct: Product = {
  productId: 'bstll', name: 'Bestellung', status: 'active', priceCents: 100,
  customAmount: true, configurableShirt: true, shippingClass: 'free', stockQuantity: 99,
  description: '', materials: '', measurements: '', care: '', cover: '/assets/kaufen-schwarz.svg',
  hero: '', thumbnail: '/assets/kaufen-schwarz.svg', archiveImage: '', gallery: [], displayOrder: 0
}

export function manualProductFor(id: string): Product | undefined {
  return isManualOrderId(id) ? { ...manualOrderProduct, productId: id, available: 99 } : undefined
}
