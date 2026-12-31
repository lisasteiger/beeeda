import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import vm from 'node:vm'
import { ref, computed, watch, toRaw, nextTick } from 'vue'

test('background refresh cannot reset an unsaved gallery order', async () => {
  const source = readFileSync(new URL('../app/pages/reihenfolge.vue', import.meta.url), 'utf8').match(/<script setup lang="ts">([\s\S]*?)<\/script>/)[1]
  const script = stripTypeScriptTypes(source).replace('import.meta.dev', 'true')
  const original = [{ productId: 'test', name: 'Test', hero: '/one.webp', gallery: ['/two.webp', '/three.webp'], revision: '1' }]
  const data = ref(structuredClone(original))
  const context = vm.createContext({ ref, computed, watch, toRaw, structuredClone, useHead() {}, useFetch: async () => ({ data, refresh: async () => {}, error: ref(null) }) })
  const state = await vm.runInContext('(async () => {' + script + '; return { selected, images, moveImage, changed } })()', context)
  state.selected.value = 'test'
  state.moveImage(2, -1)
  assert.deepEqual(Array.from(state.images.value), ['/one.webp', '/three.webp', '/two.webp'])
  data.value = structuredClone(original)
  await nextTick()
  assert.equal(state.changed.value, true)
  assert.deepEqual(Array.from(state.images.value), ['/one.webp', '/three.webp', '/two.webp'])
})
