import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import vm from 'node:vm'

async function player(play, mobile = false) {
  const file = readFileSync(new URL('../app/pages/vorbestellen.vue', import.meta.url), 'utf8')
  const script = stripTypeScriptTypes(file.match(/<script setup lang="ts">([\s\S]*?)<\/script>/)[1])
  const context = vm.createContext({ setTimeout, clearTimeout, useHead() {}, useRoute: () => ({ query: {} }), ref: value => ({ value }), onMounted() {}, onBeforeUnmount() {}, document: { visibilityState: 'visible' }, window: { matchMedia: () => ({ matches: mobile }) } })
  const result = await vm.runInContext('(async () => {' + script + '; return { startVideo, heroVideo, autoplayBlocked } })()', context)
  const video = { paused: true, muted: false, defaultMuted: false, setAttribute() {}, pause() { this.paused = true }, play }
  result.heroVideo.value = video
  await result.startVideo()
  return { ...result, video }
}
test('blocked autoplay is reported without substituting a blurry animation', async () => {
  const result = await player(async () => { const error = new Error('User gesture required'); error.name = 'NotAllowedError'; throw error })
  assert.equal(result.autoplayBlocked.value, true)
  assert.equal(result.video.muted, true)
  assert.equal(result.video.defaultMuted, true)
})
test('successful autoplay and interrupted loading do not show playback controls', async () => {
  assert.equal((await player(async () => {})).autoplayBlocked.value, false)
  const interrupted = await player(async () => { const error = new Error('Load interrupted'); error.name = 'AbortError'; throw error })
  assert.equal(interrupted.autoplayBlocked.value, false)
})

test('mobile attempts video playback and reports a browser autoplay block', async () => {
  let attempted = false
  const result = await player(async () => { attempted = true; const error = new Error('Blocked'); error.name = 'NotAllowedError'; throw error }, true)
  assert.equal(result.autoplayBlocked.value, true)
  assert.equal(attempted, true)
})
