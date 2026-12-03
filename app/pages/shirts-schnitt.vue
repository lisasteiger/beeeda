<script setup lang="ts">
useHead({ title: 'Unsere Shirt-Schnitte – Beeeda' })
const photos = ['02', '014', '01', '05', '08', '06', '011']
</script>
<template>
  <main class="shirt-fit">
    <section class="shirt-fit-intro" aria-label="Unsere Shirts">
      <div class="shirt-fit-copy"><h1>4 Motive und 2 Sets!</h1><p>Unsere Shirts gibt es im Set für Kids und Erwachsene mit Kombi-Motiven. Oder als Einzelshirts, ganz unabhängig voneinander!</p></div>
    <nav aria-label="Weiter zur Shirtauswahl">
        <a href="/vorbestellen">Zurück</a>
        <a href="/shirts">Weiter</a>
    </nav>
    </section>
    <section class="gallery gallery-secondary shirt-fit-gallery" aria-label="Unsere Shirts in Bildern">
      <div v-for="(photo, index) in photos" :key="photo" class="gallery-image">
        <img :src="'/assets/shirts/gallery/shirt-fp-' + photo + '.webp'" :alt="'Beeeda-Shirts mit Fliegen- und Pilzmotiv, Ansicht ' + (index + 1)" width="1600" height="2000" loading="lazy" decoding="async" />
      </div>
    </section>
  </main>
</template>
<style scoped>
.shirt-fit { min-height: 100dvh; box-sizing: border-box; padding: 170px 24px 100px; text-align: center; }
.shirt-fit-intro { position: sticky; top: 170px; z-index: 1; max-width: 700px; min-height: calc(100dvh - 270px); margin: 0 auto; display: grid; grid-template-rows: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; }
.shirt-fit-gallery { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; gap: 10px; margin-top: 0; width: min(98%, calc(100dvh - 2vh - 1rem - 1vw)); }
.shirt-fit-gallery .gallery-image { width: 92%; aspect-ratio: 25 / 27; }
.shirt-fit h1, .shirt-fit p { font-size: 35px; font-weight: 500; line-height: 1.18; margin: 0 auto 34px; }
.shirt-fit h1 { margin-bottom: 24px; }
.shirt-fit-copy { grid-row: 2; }
.shirt-fit-copy p { margin-bottom: 0; }
.shirt-fit nav { grid-row: 3; align-self: center; display: flex; justify-content: center; align-items: center; gap: 48px; margin: 0; font-size: var(--corner-link-font-size); font-weight: 500; line-height: 1.45; }
#__nuxt .shirt-fit nav a { padding: 12px 20px; color: #000; text-decoration: none; }
@media (hover: hover) { #__nuxt .shirt-fit nav a:hover { color: #737373; } }
@media (max-width: 700px) { .shirt-fit { padding: 145px 18px 100px; } .shirt-fit-intro { top: 145px; } .shirt-fit h1, .shirt-fit p { font-size: 28px; } }
@media (max-width: 700px) { .shirt-fit-gallery { width: 100%; margin-top: 80px; } .shirt-fit-gallery .gallery-image { width: 100%; height: 75dvh; aspect-ratio: auto; } }
</style>
