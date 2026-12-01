<script setup lang="ts">
useHead({ title: 'Auf Bestellung – Beeeda' })
const route = useRoute()
const heroVideo = ref<HTMLVideoElement>()
const useAnimation = ref(false)
let autoplayTimer: ReturnType<typeof setTimeout> | undefined
async function startVideo() {
  const video = heroVideo.value
  if (!video || document.visibilityState === 'hidden') return
  video.muted = true
  video.defaultMuted = true
  video.setAttribute('muted', '')
  if (!video.paused) return
  clearTimeout(autoplayTimer)
  autoplayTimer = setTimeout(() => { if (video.paused) useAnimation.value = true }, 1500)
  try { await video.play(); useAnimation.value = false }
  catch (error) {
    if ((error as Error).name !== 'AbortError') useAnimation.value = true
  }
  finally { clearTimeout(autoplayTimer) }
}
onMounted(() => {
  startVideo()
  document.addEventListener('visibilitychange', startVideo)
  window.addEventListener('pageshow', startVideo)
})
onBeforeUnmount(() => {
  clearTimeout(autoplayTimer)
  document.removeEventListener('visibilitychange', startVideo)
  window.removeEventListener('pageshow', startVideo)
})
if (route.query.auswahl !== undefined) await navigateTo('/shirts', { replace: true })
</script>
<template>
  <main class="preorder-hero" aria-label="Beeeda auf Bestellung">
    <video v-show="!useAnimation" ref="heroVideo" class="preorder-hero-video" autoplay muted loop playsinline webkit-playsinline preload="auto" poster="/assets/shirts/vorbestellen-poster.jpg" aria-label="Erwachsene und Kind tragen Beeeda-Shirts mit Fliegen- und Pilzmotiv." @loadeddata="startVideo" @canplay="startVideo" @playing="useAnimation = false" @error="useAnimation = true"><source media="(max-width: 700px)" src="/assets/shirts/vorbestellen-mobile-v2.mp4" type="video/mp4" /><source src="/assets/shirts/vorbestellen-web.mp4" type="video/mp4" /></video>
    <picture class="preorder-hero-video preorder-animation" :class="{ 'autoplay-fallback': useAnimation }">
      <source media="(max-width: 700px)" srcset="/assets/shirts/vorbestellen-mobile-v2.webp" type="image/webp" />
      <img :src="useAnimation ? '/assets/shirts/vorbestellen-animation.webp' : '/assets/shirts/vorbestellen-poster.jpg'" alt="Erwachsene und Kind tragen Beeeda-Shirts mit Fliegen- und Pilzmotiv." />
    </picture>
    <img class="preorder-hero-title" src="/assets/shirts/fliegenpilz-titel.png" alt="Fliegenpilz" />
    <a class="preorder-hero-button" href="/shirts" aria-label="Kaufen – im Set oder einzeln auswählen"><img src="/assets/shirts/vorbestellen-kaufen.svg" alt="Kaufen" /></a>
  </main>
</template>
<style scoped>
.preorder-hero { position: relative; width: 100%; height: 100dvh; overflow: hidden; display: grid; place-items: center; }
.preorder-hero-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center; }
.preorder-animation { display: none; }
.preorder-animation.autoplay-fallback { display: block; }
.preorder-animation img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: inherit; }
@media (min-width: 701px) { .preorder-hero-video { object-position: center 65%; } }
.preorder-hero-title { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 350px; max-width: calc(100% - 36px); height: auto; z-index: 1; }
.preorder-hero-button { position: absolute; top: 83.333333%; left: 50%; transform: translate(-50%, -50%); z-index: 1; display: block; width: clamp(160px, 22vw, 280px); }
.preorder-hero-button img { display: block; width: 100%; height: auto; transition: transform 180ms ease-out; }
.preorder-hero-button:focus-visible { outline: 2px solid #fff; outline-offset: 6px; }
@media (max-width: 700px) { .preorder-hero-button { width: min(230px, 62vw); } }
@media (hover: hover) { .preorder-hero-button:hover img { transform: scale(1.03); } }
@media (prefers-reduced-motion: reduce) { .preorder-hero-button img { transition: none; transform: none; } }
</style>
