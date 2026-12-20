<script setup lang="ts">
import { validGiftAmount } from '#shared/shop'
useHead({ title: 'Bestellung – Beeeda', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
const amount = ref('')
const note = ref('')
const error = ref('')
const added = ref(false)
const { add, ready, refresh } = useCart()
const cents = computed(() => Math.round(Number(amount.value.replace(',', '.')) * 100))
const valid = computed(() => validGiftAmount(cents.value) && note.value.length <= 500)
onMounted(() => refresh())
async function order() {
  if (!valid.value || !ready.value) return
  error.value = ''
  try {
    await refresh()
    add('bstll', cents.value, note.value)
    added.value = true
    amount.value = ''
    note.value = ''
  } catch { error.value = 'Die Bestellung konnte nicht hinzugefügt werden. Bitte versuche es nochmals.' }
}
</script>
<template>
  <main class="manual-order">
    <form @submit.prevent="order">
      <h1>Bestellung</h1>
      <label for="amount">Betrag in CHF</label>
      <input id="amount" v-model="amount" type="text" inputmode="decimal" placeholder="0.00" required />
      <p class="hint">CHF 1.00 bis CHF 1000.00 · Keine Versandkosten</p>
      <label for="note">Notiz</label>
      <textarea id="note" v-model="note" rows="4" maxlength="500" placeholder="Was möchtest du bestellen?" />
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-if="added" role="status">Im Warenkorb. Du kannst einen weiteren Artikel hinzufügen.</p>
      <a href="/warenkorb">Zum Warenkorb und gemeinsam bezahlen</a>
      <button :disabled="!ready || !valid" type="submit">In den Warenkorb</button>
    </form>
  </main>
</template>
<style scoped>
.manual-order { min-height: 100dvh; padding: 170px 24px 100px; display: flex; justify-content: center; align-items: center; text-align: center; font-size: var(--corner-link-font-size); font-weight: 500; }
form { width: 100%; max-width: 440px; }
h1 { font-size: 35px; font-weight: 500; margin-bottom: 36px; }
label { display: block; margin-bottom: 10px; }
input, textarea { display: block; width: 100%; border: 0; border-radius: 0; padding: 14px; font: inherit; color: #000; background: #f5f5f5; }
textarea { resize: vertical; }
.hint { margin: 12px 0 30px; }
button { margin-top: 30px; padding: 14px 24px; border: 0; border-radius: 12px; font: inherit; background: #000; color: #fff; cursor: pointer; }
button:hover:not(:disabled) { background: #222; }
button:disabled { opacity: .4; cursor: default; }
@media (max-width: 700px) { .manual-order { padding: 145px 18px 100px; } h1 { font-size: 28px; } }
</style>
