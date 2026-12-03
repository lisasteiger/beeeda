<script setup lang="ts">
import { money } from '#shared/shop'
import { shirtMotifs, shirtSets, shirtGroups, shirtDeliveries, shirtVariantId, shirtOrdersEnabled, christmasOrderDeadline } from '#shared/shirts'
useHead({ title: 'Shirts zusammenstellen – Beeeda' })
const { add, refresh, ready, lines, catalog } = useCart()
const step = ref(0)
const mode = ref<'set' | 'single'>('set')
const selectedSet = ref('')
const delivery = ref('')
const busy = ref(false)
const message = ref('')
const confirmed = ref(false)
const confirmationImage = useState('purchase-confirmation-image', () => 'cool')
let confirmationTimer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(confirmationTimer))
const heading = ref<HTMLElement>()
type Choice = { uid: number; motif: string; group: string; colour: string; size: string }
const choices = ref<Choice[]>([])
let nextId = 0
const titles = ['Was möchtest du bestellen?', 'Welches Motiv darf es sein?', 'Welche Grössen brauchst du?', 'Wähle deine Farbe aus!', 'Wann möchtest du deine Shirts erhalten?', 'Deine Auswahl', 'Ab in den Warenkorb!']
const motifFor = (choice: Choice) => shirtMotifs.find(m => m.id === choice.motif)!
const groupFor = (choice: Choice) => shirtGroups.find(g => g.id === choice.group)!
const groupsFor = (choice: Choice) => shirtGroups.filter(g => g.audience === motifFor(choice).audience)
const priceFor = (choice: Choice) => choice.group === 'pullover' ? 4000 : motifFor(choice).priceCents
const total = computed(() => choices.value.reduce((sum, choice) => sum + priceFor(choice), 0))
const canContinue = computed(() => {
  if (step.value === 1) return choices.value.length > 0
  if (step.value === 3) return choices.value.every(c => c.colour && groupFor(c).colours.some(colour => colour.id === c.colour))
  if (step.value === 2) return choices.value.every(c => c.size !== '' && groupFor(c).sizes[Number(c.size)] !== undefined)
  if (step.value === 4) return Boolean(delivery.value)
  return true
})
function addMotif(id: string) {
  const motif = shirtMotifs.find(m => m.id === id)!
  choices.value.push({ uid: nextId++, motif: id, group: motif.audience === 'Kids' ? 'kids' : 'adult', colour: '', size: '' })
}
function chooseSet(name: string) {
  choices.value = []
  selectedSet.value = name
  shirtSets.find(set => set.name === name)!.motifs.forEach(addMotif)
}
function chooseMode(value: 'set' | 'single') {
  if (mode.value !== value) { choices.value = []; selectedSet.value = '' }
  mode.value = value
  step.value = 1
}
function chooseSize(choice: Choice, value: string) {
  const [groupId, size] = value.split(':')
  const group = groupsFor(choice).find(group => group.id === groupId)
  if (!group || size === undefined || !/^\d+$/.test(size) || group.sizes[Number(size)] === undefined) return
  if (choice.group !== group.id) choice.colour = ''
  choice.group = group.id
  choice.size = size
}
function removeChoice(uid: number) {
  choices.value = choices.value.filter(choice => choice.uid !== uid)
  mode.value = 'single'
  selectedSet.value = ''
  if (!choices.value.length) step.value = 1
}
watch(step, async () => {
  message.value = ''
  await nextTick()
  heading.value?.focus({ preventScroll: true })
  window.scrollTo({ top: 0, behavior: 'instant' })
})
onMounted(() => refresh())
async function putInCart() {
  if (busy.value) return
  busy.value = true
  try {
    await refresh()
    const ids = choices.value.map(c => shirtVariantId(c.motif, c.group, c.colour, Number(c.size), delivery.value))
    const counts = new Map<string, number>()
    ids.forEach(id => counts.set(id, (counts.get(id) || 0) + 1))
    if (new Set([...lines.value.map(line => line.productId), ...ids]).size > 50) throw new Error('Dein Warenkorb kann höchstens 50 verschiedene Artikel enthalten.')
    for (const [id, quantity] of counts) {
      const product = catalog.value?.products.find(p => p.productId === id)
      if (!product || quantity + (lines.value.find(line => line.productId === id)?.quantity || 0) > (product.available ?? 99)) throw new Error('Bitte prüfe die Menge deiner Shirts.')
    }
    ids.forEach(id => add(id))
    step.value = 6
    try { confirmationImage.value = sessionStorage.getItem('beeeda.purchase-confirmation') || confirmationImage.value } catch {}
    confirmationImage.value = confirmationImage.value === 'yuhu' ? 'cool' : 'yuhu'
    try { sessionStorage.setItem('beeeda.purchase-confirmation', confirmationImage.value) } catch {}
    confirmed.value = true
    clearTimeout(confirmationTimer)
    confirmationTimer = setTimeout(() => { confirmed.value = false; navigateTo('/?back') }, 3000)
  } catch (error) { message.value = error instanceof Error ? error.message : 'Bitte versuche es nochmals.' }
  finally { busy.value = false }
}
</script>
<template>
  <main v-if="step !== 6" class="shirt-page" :class="{ 'shirt-start': step === 0, 'shirt-single': choices.length === 1 && step >= 2 && step <= 5 }">
    <p v-if="!shirtOrdersEnabled && step > 0" class="shirt-preview">Vorschau – die Shirtbestellung ist noch nicht freigeschaltet.</p>
    <h1 v-if="step > 3" ref="heading" tabindex="-1">{{ titles[step] }}</h1>
    <div v-if="step === 0" class="shirt-modes">
      <button class="shirt-option" @click="chooseMode('set')"><img src="/assets/shirts/im-set.svg" alt="Im Set" /></button>
      <button class="shirt-option" @click="chooseMode('single')"><img src="/assets/shirts/einzel.svg" alt="Einzelne Shirts" /></button>
    </div>
    <template v-else-if="step === 1">
      <div v-if="mode === 'set'" class="shirt-motif-grid">
        <button v-for="set in shirtSets" :key="set.name" class="shirt-option" :aria-pressed="selectedSet === set.name" @click="chooseSet(set.name)">
          <img class="shirt-motif-title" :src="'/assets/shirts/' + (set.motifs[0] === 'fliege' ? 'fliege-pilz' : 'apfel-raupe') + '-titel.webp'" :alt="set.name" />
          <div class="shirt-pair"><img v-for="id in set.motifs" :key="id" :src="shirtMotifs.find(m => m.id === id)!.image" :alt="shirtMotifs.find(m => m.id === id)!.name" /></div>
          <strong>{{ set.name }}</strong><span>1 Erw. Shirt + 1 Kids Shirt<br />CHF 75.00</span><span>1 Erw. Shirt + 1 Kids Hoodie<br />CHF 85.00</span>
        </button>
      </div>
      <template v-else>
        <div class="shirt-motif-grid">
          <template v-for="(motif, index) in shirtMotifs" :key="motif.id">
          <img v-if="index % 2 === 0" class="shirt-motif-title shirt-motif-row-title" :src="'/assets/shirts/' + (index === 0 ? 'fliege-pilz' : 'apfel-raupe') + '-titel.webp'" :alt="index === 0 ? 'Fliege & Pilz' : 'Apfel & Raupe'" />
          <button class="shirt-option" :disabled="choices.length >= 50" @click="addMotif(motif.id)">
            <img :src="motif.image" :alt="motif.name" /><strong>{{ motif.name }}</strong><span>{{ motif.audience }}<br /><template v-if="motif.audience === 'Kids'">Shirt CHF 30.00<br />Hoodie CHF 40.00</template><template v-else>{{ money(motif.priceCents) }}</template></span><span>+ Hinzufügen<span v-if="choices.some(c => c.motif === motif.id)"> · {{ choices.filter(c => c.motif === motif.id).length }} ausgewählt</span></span>
          </button>
          </template>
        </div>
        <ul class="shirt-selection" aria-live="polite"><li v-for="(choice, i) in choices" :key="choice.uid">{{ i + 1 }}. {{ motifFor(choice).name }} · {{ motifFor(choice).audience }} <button @click="choices.splice(i, 1)" :aria-label="`${motifFor(choice).name}, Shirt ${i + 1} entfernen`">Entfernen</button></li></ul>
      </template>
    </template>
    <div v-else-if="step === 2 || step === 3" class="shirt-choice-grid">
      <section v-for="(choice, i) in choices" :key="choice.uid" class="shirt-choice">
        <img class="shirt-small-image" :src="motifFor(choice).image" :alt="motifFor(choice).name" />
        <h2>{{ i + 1 }}. {{ motifFor(choice).name }} · {{ motifFor(choice).audience }}</h2>
        <template v-if="step === 2">
          <label :for="`size-${choice.uid}`">{{ motifFor(choice).audience === 'Kids' ? 'Shirt · Grösse' : 'Grösse' }}</label>
          <select :id="`size-${choice.uid}`" :value="choice.size === '' || choice.group === 'pullover' ? '' : choice.group + ':' + choice.size" @change="chooseSize(choice, ($event.target as HTMLSelectElement).value)">
            <option disabled value="">Bitte auswählen</option>
            <template v-for="group in groupsFor(choice).filter(g => g.id !== 'pullover')" :key="group.id"><option v-for="(size, index) in group.sizes" :key="group.id + index" :value="group.id + ':' + index">{{ size }}</option></template>
          </select>
          <template v-if="motifFor(choice).audience === 'Kids'">
            <label :for="`pullover-size-${choice.uid}`">Hoodie · Grösse</label>
            <select :id="`pullover-size-${choice.uid}`" :value="choice.group === 'pullover' ? 'pullover:' + choice.size : ''" @change="chooseSize(choice, ($event.target as HTMLSelectElement).value)">
              <option disabled value="">Bitte auswählen</option>
              <option v-for="(size, index) in shirtGroups.find(g => g.id === 'pullover')!.sizes" :key="index" :value="'pullover:' + index">{{ size }}</option>
            </select>
          </template>
        </template>
        <template v-else>
          <p>{{ choice.group === 'pullover' ? 'Hoodie' : 'Shirt' }} · {{ groupFor(choice).sizes[Number(choice.size)] }}</p>
          <fieldset><legend>{{ choice.group === 'pullover' ? 'Hoodiefarbe' : 'Shirtfarbe' }}</legend><div class="shirt-colours"><label v-for="colour in groupFor(choice).colours" :key="colour.id" :class="{ selected: choice.colour === colour.id }"><input v-model="choice.colour" type="radio" :name="`colour-${choice.uid}`" :value="colour.id" /><span class="shirt-swatch" :style="{ backgroundColor: colour.hex }"></span>{{ colour.name }}</label></div></fieldset>
        </template>
      </section>
    </div>
    <div v-else-if="step === 4" class="shirt-delivery">
      <label v-for="option in shirtDeliveries" :key="option.id" class="shirt-option" :class="{ selected: delivery === option.id }"><input v-model="delivery" type="radio" name="delivery" :value="option.id" />{{ option.name }}</label>
      <p v-if="!shirtOrdersEnabled">Die Liefertermine werden vor der Bestellfreigabe bestätigt.</p>
      <p v-else-if="christmasOrderDeadline">Für eine Lieferung vor Weihnachten bestelle bitte bis {{ christmasOrderDeadline }}.</p>
    </div>
    <template v-else-if="step === 5">
      <p>{{ shirtDeliveries.find(d => d.id === delivery)?.name }}</p>
      <ul class="shirt-review"><li v-for="choice in choices" :key="choice.uid"><img :src="motifFor(choice).image" :alt="motifFor(choice).name" /><div><strong>{{ choice.group === 'pullover' ? 'Hoodie · ' : '' }}{{ motifFor(choice).name }} · {{ motifFor(choice).audience }}</strong><p>{{ groupFor(choice).colours.find(c => c.id === choice.colour)?.name }} · {{ groupFor(choice).sizes[Number(choice.size)] }}</p><button class="shirt-remove" :aria-label="motifFor(choice).name + ' entfernen'" @click="removeChoice(choice.uid)">Entfernen</button></div><span>{{ money(priceFor(choice)) }}</span></li></ul>
      <p class="shirt-total">{{ money(total) }} <small>zzgl. CHF 7.50 Versand</small></p>
    </template>
    <div v-else class="shirt-done"><p>Deine {{ choices.length }} Shirts liegen im Warenkorb.</p><p>Möchtest du noch weiterstöbern?</p><a class="shirt-primary" href="/warenkorb">Zum Warenkorb</a><a href="/">Weiterstöbern</a></div>
    <p v-if="message" role="alert">{{ message }}</p>
    <nav v-if="step === 0" class="shirt-actions start-actions" aria-label="Bestellschritte"><a href="/shirts-schnitt">Zurück</a><button class="shirt-primary" @click="chooseMode(mode)">Weiter</button></nav>
    <nav v-if="step > 0 && step < 6" class="shirt-actions" :class="{ 'checkout-actions': step === 5 }" aria-label="Bestellschritte"><button class="shirt-primary" :disabled="busy" @click="step--">Zurück</button><span v-if="step < 5">{{ choices.length }} Artikel · {{ money(total) }}</span><button v-if="step < 5" class="shirt-primary" :disabled="!canContinue" @click="step++">Weiter</button><button v-else class="shirt-cart-button" :disabled="busy || !ready" :aria-busy="busy" @click="putInCart">{{ busy ? 'Wird hinzugefügt …' : 'In den Warenkorb' }}</button></nav>
  </main>
  <div v-if="confirmed" class="purchase-overlay" role="status"><img :src="'/assets/' + confirmationImage + '.svg'" :class="{ 'white-artwork': confirmationImage === 'yuhu' }" alt="Deine Shirts sind jetzt im Warenkorb." /></div>
</template>
<style scoped>
.shirt-page { max-width: 960px; margin: 0 auto; padding: 170px 24px 100px; text-align: center; font-size: var(--corner-link-font-size); font-weight: 500; line-height: 1.45; }
.shirt-page h1 { font-size: 35px; font-weight: 500; line-height: 1.18; margin: 24px 0 36px; scroll-margin-top: 160px; outline: none; }
.shirt-page.shirt-single { min-height: 100dvh; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; align-items: center; }
.shirt-single .shirt-choice-grid { grid-template-columns: minmax(0, 1fr); width: 100%; max-width: 440px; }
.shirt-single :is(.shirt-preview, .shirt-actions) { width: 100%; box-sizing: border-box; }
.shirt-single .shirt-review { width: 100%; max-width: 600px; }
.shirt-page button, .shirt-page select, .shirt-page input { font: inherit; }
.shirt-preview { font-size: var(--corner-link-font-size); margin: 8px 0; }
.shirt-preview { background: #fff0c1; padding: 10px; border-radius: 8px; }
.shirt-modes, .shirt-motif-grid, .shirt-choice-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
.shirt-motif-grid { max-width: 760px; margin-inline: auto; gap: 12px; }
.shirt-motif-grid:has(.shirt-pair) { max-width: 960px; column-gap: 80px; }
.shirt-motif-grid:has(.shirt-pair) .shirt-option { padding-inline: 0; }
.shirt-option, .shirt-choice { border: 0; border-radius: 0; background: white; color: black; padding: 24px; }
.shirt-option { cursor: pointer; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 12px; }
.shirt-page img { transition: transform 180ms ease-out; }
@media (hover: hover) and (pointer: fine) {
  .shirt-page :is(button:not(:disabled), a):hover img { transform: scale(1.03); }
}
.shirt-motif-grid .shirt-motif-title { width: min(100%, 350px); height: auto; object-fit: contain; align-self: center; justify-self: center; }
.shirt-motif-row-title { grid-column: 1 / -1; }
.shirt-option:focus-visible { outline: 2px solid black; outline-offset: 4px; }
.shirt-option strong { font-size: var(--corner-link-font-size); font-weight: 500; }
.shirt-option img { width: 100%; height: 210px; object-fit: contain; }
.shirt-modes .shirt-option { border: 0; border-radius: 0; }
.shirt-modes { max-width: 760px; margin-inline: auto; justify-items: center; }
.shirt-modes .shirt-option { width: 100%; text-align: center; }
.shirt-modes .shirt-option > span { font-size: var(--corner-link-font-size); font-weight: 500; line-height: 1.45; }
.shirt-page.shirt-start { max-width: 1200px; min-height: 100dvh; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; align-items: center; }
.shirt-start .shirt-modes { width: 100%; max-width: 1100px; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(24px, 5vw, 80px); }
.shirt-start .shirt-option { padding: 0; }
.shirt-start .shirt-option img { height: clamp(240px, 48dvh, 500px); filter: brightness(0); }
.shirt-modes .shirt-option:hover { outline: none; }
.shirt-modes .shirt-motif-grid .shirt-motif-title { width: min(100%, 350px); height: auto; object-fit: contain; align-self: center; justify-self: center; }
.shirt-motif-row-title { grid-column: 1 / -1; }
.shirt-option:focus-visible { outline: 2px solid black; outline-offset: 4px; }
.shirt-pair { display: flex; width: 100%; }
.shirt-pair img { width: 58%; height: 270px; }
.shirt-pair img + img { margin-left: -16%; }
.shirt-selection { list-style: none; padding: 0; text-align: left; }
.shirt-selection li { padding: 12px 0; display: flex; justify-content: space-between; gap: 12px; }
.shirt-selection button, .shirt-done button { border: 0; background: none; color: #000; text-decoration: none; cursor: pointer; }
.shirt-choice h2 { font-size: var(--corner-link-font-size); font-weight: 500; margin: 12px 0 24px; }
.shirt-small-image { width: 100px; height: 100px; object-fit: contain; }
.shirt-choice select { width: 100%; padding: 12px; margin: 10px 0 20px; border: 0; border-radius: 0; background: #f5f5f5; color: black; }
.shirt-choice select:focus { outline: none; }
.shirt-choice select:focus-visible { background: #e5e5e5; }
.shirt-choice select option { font: inherit; background: #f5f5f5; color: #000; }
@supports (appearance: base-select) {
  .shirt-choice select, .shirt-choice select::picker(select) { appearance: base-select; }
  .shirt-choice select::picker(select) { border: 0; border-radius: 0; background: #f5f5f5; color: #000; font: 500 var(--corner-link-font-size)/1.45 "Google Sans", sans-serif; box-shadow: none; }
  .shirt-choice select option { padding: 12px; }
  .shirt-choice select option:hover, .shirt-choice select option:focus, .shirt-choice select option:checked { background: #e5e5e5; outline: none; }
}
.shirt-choice fieldset { border: 0; padding: 0; margin: 0; }
.shirt-choice legend { width: 100%; margin-bottom: 14px; }
.shirt-colours { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.shirt-colours label { display: flex; align-items: center; gap: 7px; padding: 8px; border-radius: 8px; cursor: pointer; font-size: var(--corner-link-font-size); }
.shirt-colours input { margin: 0; accent-color: black; }
.shirt-swatch { width: 23px; height: 23px; border: 0; box-shadow: inset 0 0 0 1px #bbb; border-radius: 50%; flex-shrink: 0; }
.shirt-delivery { display: grid; gap: 16px; max-width: 500px; margin: auto; }
.shirt-delivery label { flex-direction: row; }
.shirt-delivery input { accent-color: black; }
.shirt-page input[type="radio"] { appearance: none; width: 14px; height: 14px; flex: 0 0 14px; margin: 0; border: 0; border-radius: 50%; background: #d5d5d5; cursor: pointer; transition: background-color 180ms ease-out; }
@media (hover: hover) {
  .shirt-page label:hover input[type="radio"]:not(:checked) { background: #929292; }
}
.shirt-page input[type="radio"]:checked { background: #000; }
.shirt-page input[type="radio"]:focus-visible { outline: 2px solid #737373; outline-offset: 3px; }
.shirt-review { list-style: none; padding: 0; text-align: left; }
.shirt-review li { display: flex; align-items: center; gap: 16px; padding: 18px 0; }
.shirt-review img { width: 80px; height: 80px; object-fit: contain; }
.shirt-review li > span { margin-left: auto; white-space: nowrap; }
.shirt-remove { border: 0; background: transparent; color: #000; padding: 4px 0; cursor: pointer; }
.shirt-total { font-size: 35px; line-height: 1.18; }
.shirt-total small { display: block; font-size: var(--corner-link-font-size); margin-top: 10px; }
.shirt-actions { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-top: 36px; }
.shirt-actions button { padding: 12px 20px; border: 0; border-radius: 8px; background: white; cursor: pointer; }
.shirt-primary, .shirt-actions .shirt-primary { display: inline-block; background: black; color: white; border-radius: 8px; padding: 12px 20px; text-decoration: none; }
.shirt-actions .shirt-cart-button { margin-top: 0; min-height: 48px; padding: 14px 24px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid #000; border-radius: 12px; background: #000; color: #fff; }
.shirt-actions .shirt-cart-button:hover:not(:disabled) { background: #222; color: #fff; }
.shirt-actions .shirt-primary { background: transparent; color: #000; border: 0; border-radius: 0; }
#__nuxt .start-actions > a { padding: 12px 20px; color: #000; text-decoration: none; }
.shirt-actions.start-actions { gap: 48px; }
.shirt-actions.start-actions > * { grid-row: 1; }
@media (hover: hover) {
  .shirt-page button:not(:disabled):hover,
  .shirt-page a:hover,
  .shirt-page select:hover,
  .shirt-colours label:hover,
  .shirt-delivery label:hover { color: #737373; }
  #__nuxt .shirt-page a:hover { color: #737373; }
}
.shirt-page button:disabled { opacity: .4; cursor: default; }
.shirt-done { display: grid; justify-items: center; gap: 20px; }
@media (max-width: 700px) { .shirt-page h1, .shirt-total { font-size: 28px; } .shirt-page { padding: 145px 18px 200px; } .shirt-modes, .shirt-motif-grid, .shirt-choice-grid { grid-template-columns: 1fr; gap: 16px; } .shirt-actions { position: fixed; z-index: 6000; left: 50%; bottom: calc(48px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); display: grid; grid-template-columns: repeat(2, 100px); column-gap: 32px; row-gap: 8px; justify-items: center; margin: 0; padding: 12px 20px; background: transparent; } .shirt-single .shirt-actions { width: auto; } .shirt-actions > span { grid-column: 1 / -1; grid-row: 1; } .shirt-actions > button { grid-row: 2; } .shirt-review li { flex-wrap: wrap; } .shirt-choice { padding: 20px 14px; } }
@media (max-width: 700px) {
  .shirt-start .shirt-modes { grid-template-columns: minmax(0, 1fr); gap: 32px; }
  .shirt-start .shirt-option img { height: clamp(180px, 28dvh, 260px); }
  .shirt-actions .shirt-cart-button { padding-inline: 24px; }
}
.shirt-actions.checkout-actions { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); }
.shirt-actions.checkout-actions > button { grid-row: 1; }
.shirt-actions.checkout-actions > button:first-child { grid-column: 1; justify-self: start; }
.shirt-actions.checkout-actions > .shirt-cart-button { grid-column: 2; justify-self: center; }
@media (max-width: 700px) { .shirt-actions.checkout-actions { width: calc(100% - 36px); box-sizing: border-box; column-gap: 0; padding-inline: 0; } }
@media (max-width: 700px) {
  .shirt-actions.checkout-actions { position: static; transform: none; display: flex; justify-content: center; width: 100%; margin-top: 24px; }
  .shirt-actions.checkout-actions > button:first-child { position: fixed; z-index: 6000; left: calc(50% - 116px); bottom: calc(60px + env(safe-area-inset-bottom, 0px)); }
  .shirt-actions.checkout-actions > .shirt-cart-button { min-height: 52px; }
}
@media (prefers-reduced-motion: reduce) { * { scroll-behavior: auto; } .shirt-page :is(button, a, select, label, img) { transition: none; transform: none !important; } }
</style>
