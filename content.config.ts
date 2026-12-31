import { defineCollection, defineContentConfig, z } from '@nuxt/content'
import { productIdPattern } from './shared/shop'
export default defineContentConfig({
  collections: {
    legal: defineCollection({ type: 'page', source: 'rechtliches/*.md' }),
    products: defineCollection({
      type: 'data', source: 'products/*.json',
      schema: z.object({
        productId: z.string().regex(productIdPattern).editor({ label: 'Produkt-ID (nach erster Bestellung nicht ändern)' }),
        name: z.string().min(1).editor({ label: 'Name' }),
        displayOrder: z.number().multipleOf(1).default(0).describe('Mit Pfeilen sortieren: http://localhost:8001/reihenfolge – diese Zahl wird dort automatisch gesetzt.').editor({ label: 'Reihenfolge' }),
        size: z.string().default('').editor({ label: 'Grösse auf der Startseite (Zeilenumbruch mit \\n, z. B. Kids\\n6–9 M)' }),
        status: z.enum(['draft', 'active', 'archived']).default('draft').editor({ label: 'Entwurf / im Shop / verkauft (archived)' }),
        reduced: z.boolean().default(false).describe('Zeigt nur die Markierung „reduziert“ im Carousel. Preis und Kaufmöglichkeit bleiben unverändert.').editor({ label: 'Reduziert' }),
        priceCents: z.number().multipleOf(1).min(0).editor({ label: 'Preis in Rappen (4960 = CHF 49.60)' }),
        customAmount: z.boolean().default(false).describe('Käufer wählen den Betrag zwischen CHF 1 und CHF 1000 selbst. Der Preis dient als Vorschlag.').editor({ label: 'Freier Gutscheinbetrag' }),
        stockQuantity: z.number().multipleOf(1).min(0).max(9999).nullable().default(null).describe('Gesamtanzahl inklusive bereits verkaufter Stücke. Leer = Einzelstück (1). Für Nachschub die Gesamtanzahl erhöhen. Bestehende Supabase-Bestände bleiben bei leerem Feld unverändert, bis hier erstmals eine Zahl gesetzt wird.').editor({ label: 'Anzahl insgesamt' }),
        stockDisplay: z.enum(['Anzahl', 'Einzelstück', 'Keine Angabe']).default('Anzahl').describe('Anzeige unter dem Preis: aktueller Bestand, „Einzelstück“ oder mit „Keine Angabe“ ausblenden. Der tatsächliche Bestand wird separat festgelegt.').editor({ label: 'Bestandsanzeige' }),
        makingMethod: z.string().default('').describe('Freier Text über der Bestandsanzeige, z. B. von Hand gestrickt oder von Hand genäht. Leer lassen, um die Zeile auszublenden.').editor({ label: 'Art und Weise der Herstellung' }),
        description: z.string().editor({ label: 'Beschreibung', input: 'textarea' }),
        pricingInfo: z.string().default('').editor({ label: 'Preise – Infotext', input: 'textarea' }),
        materials: z.string().editor({ label: 'Material' }),
        measurements: z.string().editor({ label: 'Masse' }),
        materialBehavior: z.string().default('').editor({ label: 'Materialverhalten', input: 'textarea' }),
        care: z.string().default('').editor({ label: 'Pflege' }),
        relatedProducts: z.array(z.string()).max(3).default([]).describe('Optional: bis zu drei Produkt-IDs für die kleinen Empfehlungen unter Kaufen. Leer lassen, um den Bereich auszublenden.').editor({ label: 'Passende Produkte unter Kaufen' }),
        cover: z.string().editor({ label: 'Bild Startseite', input: 'media' }),
        hero: z.string().editor({ label: 'Hauptbild', input: 'media' }),
        thumbnail: z.string().editor({ label: 'Bild Warenkorb', input: 'media' }),
        archiveImage: z.string().editor({ label: 'Zusätzliches Produktbild', input: 'media' }),
        gallery: z.array(z.string().editor({ input: 'media' })).editor({ label: 'Weitere Bilder' })
      })
    }),
    site: defineCollection({
      type: 'data', source: 'site.json',
      schema: z.object({
        brand: z.string(), email: z.string().email(),
        businessName: z.string(), street: z.string(), postalCode: z.string(), city: z.string(),
        about: z.string().editor({ label: 'Über uns', input: 'textarea' })
      })
    })
  }
})
