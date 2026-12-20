import { manualProductFor } from '#shared/manual-order'
import { isManualOrderId } from '#shared/shop'
import { money, shippingCents, isProductId, cartUnitPrice, validGiftAmount, type CartLine, type Product } from '#shared/shop'
export function useCart() {
  const lines = useState<CartLine[]>('cart', () => [])
  const ready = useState('cart-ready', () => false)
  const { data: catalog, refresh } = useAsyncData<{ products: Product[]; checkoutReady: boolean }>('catalog', () => $fetch('/api/catalog'))
  onMounted(() => {
    if (ready.value) return
    try {
      const saved = JSON.parse(localStorage.getItem('beeeda.cart.v1') || '[]')
      const seen = new Set<string>()
      if (Array.isArray(saved)) lines.value = saved.slice(0, 50).flatMap(line => {
        const productId = line?.productId || line?.id
        if (!isProductId(productId) || seen.has(productId) || !Number.isInteger(line?.quantity) || line.quantity < 1) return []
        if (line.amountCents !== undefined && !validGiftAmount(line.amountCents)) return []
        if (line.note !== undefined && (!isManualOrderId(productId) || typeof line.note !== 'string' || line.note.length > 500)) return []
        seen.add(productId)
        return [{ productId, ...(line.note !== undefined ? { note: line.note } : {}), quantity: Math.min(99, line.quantity), ...(line.amountCents !== undefined ? { amountCents: line.amountCents } : {}) }]
      })
    } catch {}
    ready.value = true
  })
  if (import.meta.client) watch(lines, value => {
    try { localStorage.setItem('beeeda.cart.v1', JSON.stringify(value)) } catch {}
  }, { deep: true })
  const items = computed(() => lines.value.map(line => {
    const product = catalog.value?.products.find(product => product.productId === line.productId) || manualProductFor(line.productId)
    if (!product) return null
    try { return { ...product, priceCents: cartUnitPrice(product, line), note: line.note, quantity: line.quantity } }
    catch { return null }
  }).filter(item => item !== null))
  const count = computed(() => lines.value.reduce((sum, item) => sum + item.quantity, 0))
  const subtotal = computed(() => items.value.reduce((sum, item) => sum + item.quantity * item.priceCents, 0))
  const shipping = computed(() => shippingCents(items.value))
  const valid = computed(() => Boolean(items.value.length && items.value.length === lines.value.length && items.value.every(item =>
    item.status === 'active' && item.available !== null && item.available !== undefined && item.quantity <= item.available)))
  function quantity(productId: string, value: number) {
    const product = catalog.value?.products.find(product => product.productId === productId) || manualProductFor(productId)
    if (!product) return
    const max = product.available ?? 99
    const amount = Math.max(0, Math.min(max, Number.isFinite(value) ? Math.trunc(value) : 0))
    const existing = lines.value.find(line => line.productId === productId)
    lines.value = [...lines.value.filter(line => line.productId !== productId), ...(amount ? [{ ...existing, productId, quantity: amount }] : [])]
  }
  function add(productId: string, amountCents?: number, note?: string) {
    const product = catalog.value?.products.find(product => product.productId === productId) || manualProductFor(productId)
    if (!product) return
    cartUnitPrice(product, { amountCents })
    if (note !== undefined && (!isManualOrderId(productId) || note.length > 500)) throw new Error('Ungültige Notiz.')
    if (productId === 'bstll') {
      if (lines.value.length >= 50) throw new Error('Maximal 50 verschiedene Artikel möglich.')
      lines.value = [...lines.value, { productId: 'bstll-' + crypto.randomUUID(), quantity: 1, amountCents, note: note?.trim() }]
      return
    }
    if (product.customAmount) {
      const existing = lines.value.find(line => line.productId === productId)
      if (existing?.amountCents !== amountCents) {
        lines.value = [...lines.value.filter(line => line.productId !== productId), { productId, quantity: 1, amountCents }]
        return
      }
    }
    quantity(productId, (lines.value.find(line => line.productId === productId)?.quantity || 0) + 1)
  }
  function remove(productId: string) { lines.value = lines.value.filter(line => line.productId !== productId) }
  function clear() { lines.value = [] }
  function completeOrder(orderId: string, purchased: (CartLine & { priceCents?: number })[]) {
    let completed: string[] = []
    try { completed = JSON.parse(localStorage.getItem('beeeda.completed-orders') || '[]') } catch {}
    if (!Array.isArray(completed)) completed = []
    if (completed.includes(orderId)) return
    lines.value = lines.value.flatMap(line => {
      const quantity = line.quantity - (purchased.find(item => item.productId === line.productId &&
        (line.amountCents === undefined || line.amountCents === (item.amountCents ?? item.priceCents)))?.quantity || 0)
      return quantity > 0 ? [{ ...line, quantity }] : []
    })
    try { localStorage.setItem('beeeda.completed-orders', JSON.stringify([...completed.slice(-49), orderId])) } catch {}
  }
  return { lines, ready, catalog, refresh, items, count, subtotal, shipping, valid, quantity, add, remove, clear, completeOrder, money }
}
