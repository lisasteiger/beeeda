export type Product = {
  productId: string; name: string; size?: string; reduced?: boolean; stockQuantity?: number | null; stockDisplay?: 'Anzahl' | 'Einzelstück' | 'Keine Angabe'; status: 'draft' | 'active' | 'archived'; priceCents: number;
  shippingClass?: 'small' | 'large' | 'free'; customAmount?: boolean; configurableShirt?: boolean; makingMethod?: string; description: string; materials: string; measurements: string;
  pricingInfo?: string; materialBehavior?: string; care: string; cover: string; hero: string; thumbnail: string; archiveImage: string;
  gallery: string[]; displayOrder: number; available?: number | null; soldOut?: boolean; relatedProducts?: string[]
}
export type CartLine = { productId: string; quantity: number; amountCents?: number; note?: string }
export const isManualOrderId = (id: string) => id === 'bstll' || /^bstll-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)
export function validGiftAmount(value: unknown): value is number {
  return Number.isSafeInteger(value) && Number(value) >= 100 && Number(value) <= 100000
}
export function cartUnitPrice(product: Pick<Product, 'priceCents' | 'customAmount'>, line: Pick<CartLine, 'amountCents'>) {
  if (product.customAmount) {
    if (!validGiftAmount(line.amountCents)) throw new Error('Bitte gib einen Betrag zwischen CHF 1 und CHF 1000 ein.')
    return line.amountCents
  }
  if (line.amountCents !== undefined) throw new Error('Für dieses Produkt ist kein freier Betrag möglich.')
  return product.priceCents
}
export const productIdPattern = /^[\p{L}\p{N}][\p{L}\p{M}\p{N} .-]{0,79}$/u
export function isProductId(value: unknown): value is string {
  return typeof value === 'string' && productIdPattern.test(value)
}
export function orderedProducts<T extends { productId: string; displayOrder?: number | string }>(products: readonly T[]): T[] {
  const order = (product: T) => Number(product.displayOrder) || 0
  return products.filter(product => typeof product.productId === 'string' && product.productId.trim()).sort((a, b) => order(a) - order(b) || a.productId.localeCompare(b.productId, 'de'))
}
export function nextShopProduct(products: Product[], currentId: string) {
  const available = orderedProducts(products.filter(product => product.status === 'active' && !product.configurableShirt && !product.soldOut))
  if (!available.length || (available.length === 1 && available[0]!.productId === currentId)) return
  const index = available.findIndex(product => product.productId === currentId)
  return available[(index + 1) % available.length]
}
export function productSuggestions(products: Product[], currentId: string, limit = 5, selectedIds?: readonly string[]) {
  const available = orderedProducts(products.filter(product => product.status === 'active' && !product.configurableShirt && !product.soldOut && (product.cover || product.thumbnail || product.hero)))
  if (selectedIds) {
    const byId = new Map(available.filter(product => product.productId !== currentId).map(product => [product.productId, product]))
    return [...new Set(selectedIds)].flatMap(id => byId.has(id) ? [byId.get(id)!] : []).slice(0, limit)
  }
  const index = available.findIndex(product => product.productId === currentId)
  return [...available.slice(index + 1), ...available.slice(0, index + 1)]
    .filter(product => product.productId !== currentId).slice(0, limit)
}
export function shippingCents(lines: { quantity: number; shippingClass?: string; customAmount?: boolean }[]) {
  if (!lines.length) return 0
  const shipped = lines.filter(line => line.shippingClass !== 'free')
  if (!shipped.length) return 0
  if (shipped.every(line => line.customAmount)) return 200
  return 750
}
export const money = (cents: number) => 'CHF ' + (cents / 100).toFixed(2)
export function validateCart(input: unknown): CartLine[] {
  if (!Array.isArray(input) || input.length < 1 || input.length > 50) throw new Error('Bitte prüfe deinen Warenkorb.')
  const seen = new Set<string>()
  return input.map(line => {
    if (!line || !isProductId(line.productId) ||
      !Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > 99 || seen.has(line.productId)) {
      throw new Error('Ungültige Artikel oder Mengen im Warenkorb.')
    }
    seen.add(line.productId)
    if (line.amountCents !== undefined && !validGiftAmount(line.amountCents)) throw new Error('Ungültiger Gutscheinbetrag.')
    if (line.note !== undefined && (!isManualOrderId(line.productId) || typeof line.note !== 'string' || line.note.length > 500)) throw new Error('Ungültige Notiz (maximal 500 Zeichen).')
    return { productId: line.productId, quantity: line.quantity, ...(line.note !== undefined ? { note: line.note.trim() } : {}), ...(line.amountCents !== undefined ? { amountCents: line.amountCents } : {}) }
  })
}


export type AdminData = {
  products: { productId: string; name: string; status: string; onHand: number; enabled: boolean; available: number }[];
  orders: { id: string; status: string; created_at: string; paid_at: string | null; total_cents: number; items: unknown; customer: unknown }[]
}
