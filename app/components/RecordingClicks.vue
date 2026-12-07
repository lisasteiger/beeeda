<script setup lang="ts">
const route = useRoute()
const enabled = ref(false)
const marks = ref<{ id: number; x: number; y: number }[]>([])
const pointer = ref<{ x: number; y: number } | null>(null)
function move(event: PointerEvent) {
  if (enabled.value) pointer.value = { x: event.clientX, y: event.clientY }
}
function leave() { pointer.value = null }
let nextId = 0
const timers = new Set<ReturnType<typeof setTimeout>>()
function mark(event: PointerEvent) {
  if (!enabled.value) return
  move(event)
  const id = nextId++
  marks.value.push({ id, x: event.clientX, y: event.clientY })
  const timer = setTimeout(() => { marks.value = marks.value.filter(mark => mark.id !== id); timers.delete(timer) }, 650)
  timers.add(timer)
}
onMounted(() => {
  if (route.query.aufnahme !== undefined) sessionStorage.setItem('beeeda.recording', route.query.aufnahme === '1' ? '1' : '0')
  enabled.value = sessionStorage.getItem('beeeda.recording') === '1'
  document.documentElement.classList.toggle('recording-cursor', enabled.value)
  window.addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', leave)
  window.addEventListener('blur', leave)
  window.addEventListener('pointerdown', mark, { passive: true, capture: true })
})
onBeforeUnmount(() => {
  document.documentElement.classList.remove('recording-cursor')
  window.removeEventListener('pointermove', move)
  document.documentElement.removeEventListener('pointerleave', leave)
  window.removeEventListener('blur', leave)
  window.removeEventListener('pointerdown', mark, true)
  timers.forEach(clearTimeout)
})
</script>
<template><Teleport to="body"><div class="recording-clicks" aria-hidden="true"><i v-if="enabled && pointer" class="recording-pointer" :style="{ left: pointer.x + 'px', top: pointer.y + 'px' }" /><span v-for="mark in marks" :key="mark.id" :style="{ left: mark.x + 'px', top: mark.y + 'px' }" /></div></Teleport></template>
<style scoped>
:global(html.recording-cursor), :global(html.recording-cursor *) { cursor: none !important; }
:global(html.recording-cursor), :global(html.recording-cursor *) { scrollbar-width: none; }
:global(html.recording-cursor::-webkit-scrollbar), :global(html.recording-cursor *::-webkit-scrollbar) { display: none; }
:global(html.recording-cursor my-bad-overlay), :global(html.recording-cursor nuxt-studio) { display: none !important; }
.recording-pointer { position: absolute; width: 24px; height: 24px; margin: -12px; border: 2px solid #fff; border-radius: 50%; background: #00000088; box-shadow: 0 0 0 2px #000; }
.recording-clicks { position: fixed; inset: 0; z-index: 2147483647; pointer-events: none; }
span { position: absolute; width: 32px; height: 32px; margin: -16px; border: 2px solid #fff; border-radius: 50%; background: #00000088; box-shadow: 0 0 0 2px #000; animation: tap 650ms ease-out forwards; }
@keyframes tap { from { opacity: 1; transform: scale(.65); } to { opacity: 0; transform: scale(1.5); } }
</style>
