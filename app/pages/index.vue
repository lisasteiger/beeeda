<script setup lang="ts">
import { orderedProducts } from '#shared/shop'
const preorderButtonDraft = false
const preorderPlacement = ref<Record<string, string>>({})
const { catalog } = useCart()
const { data: contentProducts } = await useAsyncData('carousel-products', () => queryCollection('products').all())
const carousel = ref<HTMLElement>()
const homeScroll = ref<HTMLElement>()
const showProductsReturn = ref(false)
const readingText = ref(false)
let previousScrollTop = 0
let scrollingDown = false
function updateProductsReturn() {
  const scroll = homeScroll.value
  if (scroll) {
    scrollingDown = scroll.scrollTop > previousScrollTop
    previousScrollTop = scroll.scrollTop
  }
  showProductsReturn.value = Boolean(scroll && scroll.scrollTop > scroll.clientHeight / 2)
  readingText.value = Boolean(scroll && scroll.scrollTop >= scroll.clientHeight - 1)
}
function showProducts() {
  homeScroll.value?.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
function settleText() {
  const scroll = homeScroll.value
  if (!scroll || !scrollingDown || !readingText.value || !window.matchMedia('(max-width: 700px)').matches) return
  const remaining = scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop
  if (remaining > 1 && remaining < 96) {
    scroll.scrollTo({ top: scroll.scrollHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
}
const returning = ref(useRoute().query.back !== undefined)
useHead(() => ({ htmlAttrs: { class: returning.value ? 'home-page returning-from-subsite' : 'home-page' } }))
const products = computed(() => orderedProducts(contentProducts.value || []).filter(product =>
  product.status === 'active' && !catalog.value?.products.find(item => item.productId === product.productId)?.soldOut
))
const slides = computed(() => products.value.map(product => {
  const sold = product.status === 'archived' || Boolean(catalog.value?.products.find(item => item.productId === product.productId)?.soldOut)
  return { id: product.productId, cover: product.cover, name: product.name, size: product.size || '', href: sold ? undefined : '/produkte/' + encodeURIComponent(product.productId), sold, reduced: Boolean(product.reduced) }
}))
let dispose: (() => void) | undefined
let stopWatching: (() => void) | undefined
let generation = 0
let preorderTimer: ReturnType<typeof setInterval> | undefined
function movePreorderButton() {
  const placements = [
    ['12dvh', '8vw', '15dvh', '2vw'], ['22dvh', '12vw', '23dvh', '2vw'],
    ['16dvh', '64vw', '18dvh', '32vw'], ['28dvh', '66vw', '26dvh', '32vw']
  ]
  let previous = -1
  try { previous = Number(sessionStorage.getItem('beeeda.preorder-position') ?? -1) } catch {}
  const candidates = placements.map((_, i) => i).filter(i => i !== previous)
  const index = candidates[Math.floor(Math.random() * candidates.length)]!
  const [top, right, mobileTop, mobileRight] = placements[index]!
  let previousRotation = NaN
  try { previousRotation = Number(sessionStorage.getItem('beeeda.preorder-rotation') ?? NaN) } catch {}
  const rotations = [-15, -10, -5, 0, 5, 10, 15].filter(angle => angle !== previousRotation)
  const rotation = rotations[Math.floor(Math.random() * rotations.length)]!
  preorderPlacement.value = { '--preorder-top': top!, '--preorder-right': right!, '--preorder-mobile-top': mobileTop!, '--preorder-mobile-right': mobileRight!, '--preorder-rotation': rotation + 'deg' }
  try { sessionStorage.setItem('beeeda.preorder-rotation', String(rotation)) } catch {}
  try { sessionStorage.setItem('beeeda.preorder-position', String(index)) } catch {}
}
onMounted(() => {
  movePreorderButton()
  preorderTimer = setInterval(movePreorderButton, 6000)
  updateProductsReturn()
  requestAnimationFrame(() => { returning.value = false })
  stopWatching = watch(slides, async () => {
    const current = ++generation
    await nextTick()
    const modulePath = '/carousel.js'
    const { initCarousel } = await import(/* @vite-ignore */ modulePath)
    if (current !== generation || !carousel.value) return
    const selected = carousel.value.dataset.currentProduct
    dispose?.()
    dispose = initCarousel(carousel.value, selected)
  }, { immediate: true, flush: 'post' })
})
onBeforeUnmount(() => { clearInterval(preorderTimer); generation++; stopWatching?.(); dispose?.() })
</script>
<template>
  <main ref="homeScroll" class="home-scroll" :class="{ 'reading-text': readingText }" @scroll.passive="updateProductsReturn" @scrollend.passive="settleText">
  <section id="carousel" ref="carousel" class="carousel" aria-label="Produkte" tabindex="0">
    <a v-if="!preorderButtonDraft" class="shirts-preorder" :style="preorderPlacement" href="/shirts-schnitt"><img src="/assets/shirts/vorbestellen.svg" alt="Kleidung vorbestellen" /></a>
    <div class="carousel-inner">
      <div v-for="slide in slides" :key="slide.id" class="item" :data-product-id="slide.id" :data-sold="slide.sold" :data-reduced="slide.reduced">
        <component :is="slide.href ? 'a' : 'span'" :href="slide.href" class="image-link" draggable="false"><img :src="slide.cover" :alt="slide.name + (slide.sold ? ' – verkauft' : slide.reduced ? ' – reduziert' : '')" /></component>
      </div>
    </div>
    <span v-for="slide in slides" :key="'size-' + slide.id" class="site-link carousel-size"><template v-if="slide.size.startsWith('Kids ')">Kids<br />{{ slide.size.slice(5) }}</template><template v-else>{{ slide.size }}</template></span>
    <img id="carousel-sold" class="carousel-sold" src="/assets/verkauft.svg" alt="" aria-hidden="true" />
    <img v-if="slides.some(slide => slide.reduced && !slide.sold)" id="carousel-reduced" class="carousel-sold" :src="'/assets/reduziert.svg'" alt="" aria-hidden="true" />
    <p v-if="catalog && !slides.length" class="empty-shop">Neue Produkte folgen bald.</p>
  </section>
  <section id="ueber-uns" class="home-texts" aria-label="Über Beeeda">
    <div class="home-about"><div class="info-page impressum-page about-page"><AboutText /></div></div>
  </section>
  </main>
  <button v-show="showProductsReturn" class="products-return" type="button" @click="showProducts"><span aria-hidden="true">^</span> Produkte</button>
</template>
<style>
.home-scroll { height: 100dvh; overflow-y: auto; overflow-x: hidden; scroll-behavior: smooth; scroll-snap-type: y mandatory; }
.home-scroll > section { scroll-snap-align: start; }
.home-texts { min-height: 100dvh; scroll-snap-stop: always; }
.home-scroll .carousel { position: relative; touch-action: pan-y; }
.shirts-preorder { position: absolute; top: var(--preorder-top, 10dvh); right: var(--preorder-right, 9vw); width: clamp(210px, 22vw, 370px); transform: rotate(var(--preorder-rotation, 0deg)); z-index: 6000; display: block; }
.shirts-preorder img { display: block; width: 100%; height: auto; animation: preorder-bounce 6s ease-in-out 3s infinite; }
@keyframes preorder-bounce {
  0%, 12%, 100% { transform: translateY(0); }
  4% { transform: translateY(-12px); }
  7% { transform: translateY(0); }
  9% { transform: translateY(-5px); }
}
@media (prefers-reduced-motion: reduce) { .shirts-preorder img { animation: none; } }
.shirts-preorder:focus-visible { outline: 2px solid #000; outline-offset: 6px; }
@media (max-width: 700px) { .shirts-preorder { top: var(--preorder-mobile-top, 15dvh); right: var(--preorder-mobile-right, 2vw); width: min(240px, 64vw); } }
.home-about { position: relative; z-index: 3; display: flex; align-items: center; background: #fff; padding: 48px 0; }
.home-about:first-child { padding-top: 50dvh; }
.home-about:last-child { padding-bottom: 0; }
.home-about .about-page { min-height: 0; padding-block: 0; justify-content: center; }
.products-return { position: fixed; z-index: 7000; top: 150px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 0; color: #000; font: 700 var(--corner-link-font-size) "Google Sans", sans-serif; border: 0; background: none; cursor: pointer; padding: 6px; }
.products-return span { display: block; font-size: 1.5em; line-height: 0.6; }
@media (max-width: 700px) {
  .home-scroll { overscroll-behavior-y: none; }
  .home-scroll.reading-text { scroll-snap-type: none; }
}
@media (prefers-reduced-motion: reduce) { .home-scroll { scroll-behavior: auto; } }
</style>
