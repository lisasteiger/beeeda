<script setup lang="ts">
useHead({ title: 'Unsere Shirt-Schnitte – Beeeda' })
const intro = ref<HTMLElement>()
const copy = ref<HTMLElement>()
const buyNav = ref<HTMLElement>()
const gallery = ref<HTMLElement>()
let layoutObserver: ResizeObserver | undefined
onMounted(() => {
  const centerButton = () => {
    if (!intro.value || !copy.value || !buyNav.value || !gallery.value) return
    const textBottom = copy.value.offsetTop + copy.value.offsetHeight
    const galleryTop = intro.value.offsetHeight + parseFloat(getComputedStyle(gallery.value).marginTop)
    const shift = (textBottom + galleryTop) / 2 - buyNav.value.offsetTop - buyNav.value.offsetHeight / 2
    buyNav.value.style.setProperty('--button-shift', `${shift}px`)
  }
  layoutObserver = new ResizeObserver(centerButton)
  for (const element of [intro.value, copy.value, buyNav.value, gallery.value]) {
    if (element) layoutObserver.observe(element)
  }
  centerButton()
})
onBeforeUnmount(() => layoutObserver?.disconnect())
const photos = ['02', '014', '01', '05', '08', '06', '011']
</script>
<template>
  <main class="shirt-fit">
    <section ref="intro" class="shirt-fit-intro" aria-label="Unsere Shirts">
      <div ref="copy" class="shirt-fit-copy"><h1>4 Motive und 2 Sets!</h1><p>Unsere Shirts gibt es im Set für Kids und Erwachsene mit Kombi-Motiven. Oder als Einzelshirts, ganz unabhängig voneinander!</p></div>
    <nav ref="buyNav" aria-label="Weiter zur Shirtauswahl">
        <a class="shirt-fit-buy" href="/shirts"><img src="/assets/kaufen-schwarz.svg" alt="Kaufen" /></a>
    </nav>
    </section>
    <section ref="gallery" class="gallery gallery-secondary shirt-fit-gallery" aria-label="Unsere Shirts in Bildern">
      <div v-for="(photo, index) in photos" :key="photo" class="gallery-image">
        <img :src="'/assets/shirts/gallery/shirt-fp-' + photo + '.webp'" :alt="'Beeeda-Shirts mit Fliegen- und Pilzmotiv, Ansicht ' + (index + 1)" width="1600" height="2000" loading="lazy" decoding="async" />
      </div>
    </section>
  </main>
</template>
<style scoped>
.shirt-fit { min-height: 100dvh; box-sizing: border-box; padding: 170px 24px 100px; text-align: center; }
.shirt-fit-intro { position: sticky; top: 170px; z-index: 1; max-width: 700px; min-height: calc(100dvh - 270px); margin: 0 auto; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 36px; }
.shirt-fit-gallery { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; gap: 10px; margin-top: 0; width: min(98%, calc(100dvh - 2vh - 1rem - 1vw)); background: #fff; }
.shirt-fit-gallery .gallery-image { width: 92%; aspect-ratio: 25 / 27; }
.shirt-fit h1, .shirt-fit p { font-size: 35px; font-weight: 500; line-height: 1.18; margin: 0 auto 34px; }
.shirt-fit h1 { margin-bottom: 24px; }
.shirt-fit-copy { width: 100%; }
.shirt-fit-copy p { margin-bottom: 0; }
.shirt-fit nav { transform: translateY(var(--button-shift, 0px)); display: flex; justify-content: center; align-items: center; gap: 48px; margin: 0; font-size: var(--corner-link-font-size); font-weight: 500; line-height: 1.45; }
.shirt-fit-buy { display: block; width: 190px; max-width: 52vw; animation: shirt-buy-bounce 4s ease-out infinite; }
@keyframes shirt-buy-bounce { 0%, 14%, 100% { transform: translateY(0); } 4% { transform: translateY(-12px); } 7% { transform: translateY(0); } 10% { transform: translateY(-5px); } }
.shirt-fit-buy img { display: block; width: 100%; height: auto; transition: transform 180ms ease-out; }
.shirt-fit-buy:focus-visible { outline: 2px solid #000; outline-offset: 6px; }
@media (hover: hover) { .shirt-fit-buy:hover img { transform: scale(1.03); } }
@media (prefers-reduced-motion: reduce) { .shirt-fit-buy { animation: none; } .shirt-fit-buy img { transition: none; transform: none; } }
@media (max-width: 700px) { .shirt-fit { padding: 145px 18px 100px; } .shirt-fit-intro { top: 145px; } .shirt-fit h1, .shirt-fit p { font-size: 28px; } }
@media (max-width: 700px) { .shirt-fit-gallery { width: 100%; margin-top: 80px; } .shirt-fit-gallery .gallery-image { width: 100%; height: 75dvh; aspect-ratio: auto; } }
</style>
