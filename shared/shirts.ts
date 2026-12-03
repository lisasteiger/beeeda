import type { Product } from './shop'

// Ergänzungen und Bestellfreigabe für die Shirtkollektion.
export const shirtOrdersEnabled = true
export const christmasOrderDeadline = ''
export const shirtMotifs = [
  { id: 'fliege', name: 'Fliege', audience: 'Erwachsene', priceCents: 4500, image: '/assets/shirts/fliege.png' },
  { id: 'pilz', name: 'Pilz', audience: 'Kids', priceCents: 3000, image: '/assets/shirts/pilz.png' },
  { id: 'apfel', name: 'Apfel', audience: 'Erwachsene', priceCents: 4500, image: '/assets/shirts/apfel.png' },
  { id: 'raupe', name: 'Raupe', audience: 'Kids', priceCents: 3000, image: '/assets/shirts/raupe.png' }
] as const
export const shirtSets = [
  { name: 'Fliege & Pilz', motifs: ['fliege', 'pilz'] },
  { name: 'Apfel & Raupe', motifs: ['apfel', 'raupe'] }
]
const colours = [
  ['white', 'White', '#ffffff'], ['butter', 'Butter', '#ffdd7b'], ['orange', 'Orange', '#ff4d17'],
  ['red', 'Red', '#e9002b'], ['pink', 'Pink', '#f5b1cd'], ['hot-pink', 'Hot Pink', '#ec4380'],
  ['light-blue', 'Light Blue', '#a2c9df'], ['royal', 'Royal', '#073184'], ['navy', 'Navy', '#032654'],
  ['apple', 'Apple', '#63bd40'], ['silver', 'Silver', '#d0d3d4'], ['heather-grey', 'Heather Grey', '#afb3b4'],
  ['charcoal', 'Charcoal', '#4e5557'], ['black', 'Black', '#101820']
].map(([id, name, hex]) => ({ id: id!, name: name!, hex: hex! }))
export const shirtGroups = [
  { id: 'pullover', audience: 'Kids', name: 'Hoodie', sizes: ['6–12 Monate', '12–18 Monate', '18–24 Monate'], colours: [
    { id: 'natural', name: 'Natural', hex: '#d7d3cb' }, { id: 'soft-pink', name: 'Soft Pink', hex: '#eac6d5' },
    { id: 'dusty-blue', name: 'Dusty Blue', hex: '#a9b7db' }, { id: 'navy', name: 'Navy', hex: '#08448a' },
    { id: 'soft-olive', name: 'Soft Olive', hex: '#858b64' }, { id: 'heather-grey-melange', name: 'Heather Grey Melange', hex: '#d6dbcf' },
    { id: 'black', name: 'Black', hex: '#1b1c20' }
  ] },
  { id: 'baby', audience: 'Kids', name: 'Baby', sizes: ['12 Monate', '24 Monate'], colours: colours.filter(c => c.id !== 'silver') },
  { id: 'small', audience: 'Kids', name: 'Kleinkinder', sizes: ['2 Jahre', '3 Jahre', '4 Jahre', '5–6 Jahre'], colours: colours.filter(c => !['white', 'hot-pink'].includes(c.id)) },
  { id: 'kids', audience: 'Kids', name: 'Kinder', sizes: ['XS · 98–104 cm', 'S · 110–116 cm', 'M · 122–128 cm', 'L · 134–140 cm', 'XL · 146–152 cm'], colours },
  { id: 'adult', audience: 'Erwachsene', name: 'Erwachsene', sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], colours: [
    { id: 'white', name: 'White', hex: '#ffffff' }, { id: 'natural', name: 'Natural', hex: '#f1e3b8' },
    { id: 'grey-melange', name: 'Grey Melange', hex: '#929090' }, { id: 'deep-black', name: 'Deep Black', hex: '#000000' }
  ] }
]
export const shirtDeliveries = [
  { id: 'before', name: 'Vor Weihnachten' }, { id: 'after', name: 'Nach Weihnachten' }
]
export function shirtVariantId(motif: string, group: string, colour: string, size: number, delivery: string) {
  return `shirt-${motif}-${group}-${colour}-${size}-${delivery}`
}
export function shirtProducts(): Product[] {
  return shirtMotifs.flatMap(motif => shirtGroups.filter(group => group.audience === motif.audience).flatMap(group =>
    group.colours.flatMap(colour => group.sizes.flatMap((size, index) => shirtDeliveries.map(delivery => ({
      productId: shirtVariantId(motif.id, group.id, colour.id, index, delivery.id),
      name: `${group.id === 'pullover' ? 'Hoodie' : 'Shirt'} ${motif.name} · ${motif.audience} · ${colour.name} · ${size} · ${delivery.name}`,
      priceCents: group.id === 'pullover' ? 4000 : motif.priceCents, status: shirtOrdersEnabled ? 'active' as const : 'draft' as const,
      configurableShirt: true, stockQuantity: 99, description: '', materials: '', measurements: '', care: '',
      cover: motif.image, hero: motif.image, thumbnail: motif.image, archiveImage: '', gallery: [], displayOrder: 0
    }))))))
}
