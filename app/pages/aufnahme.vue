<script setup lang="ts">
useHead({ htmlAttrs: { 'data-recording-preview': 'true' }, title: 'iPhone 13 mini – Vorschau', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
</script>
<template>
  <main class="phone-preview">
    <div class="phone">
      <div class="status-bar" aria-hidden="true"><span>09:10</span><span>▮▮▮ ▰ 20</span></div>
      <iframe src="/shirts-schnitt?aufnahme=1" title="iPhone 13 mini – Safari-Vorschau mit sichtbaren Klicks" />
      <div class="safari-bar" aria-hidden="true"><span>‹</span><div>beeeda.ch <span>⟳</span></div><span>•••</span></div>
    </div>
  </main>
</template>
<style scoped>
:global(html[data-recording-preview="true"] my-bad-overlay), :global(html[data-recording-preview="true"] nuxt-studio) { display: none !important; }
.phone-preview { position: fixed; inset: 0; z-index: 10000; display: grid; place-items: center; background: #e8e8e8; overflow: auto; }
.phone { width: 375px; height: 812px; display: flex; flex-direction: column; background: #fff; color: #000; font-family: Arial, sans-serif; }
.status-bar { height: 54px; flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 32px; font-size: 17px; font-weight: 600; }
.status-bar span:last-child { font-size: 13px; }
iframe { display: block; width: 375px; height: 658px; border: 0; background: #fff; flex-shrink: 0; }
.safari-bar { height: 100px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; gap: 10px; padding: 12px 26px 26px; background: #fafafa; color: #777; font-size: 27px; }
.safari-bar > div { flex: 1; display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; border-radius: 32px; background: #f0f0f0; font-size: 19px; color: #999; }
</style>
