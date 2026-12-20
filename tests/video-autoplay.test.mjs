import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

test('former video page redirects directly to shirt information without loading video', async () => {
  const file = readFileSync(new URL('../app/pages/vorbestellen.vue', import.meta.url), 'utf8')
  const script = file.match(/<script setup lang="ts">([\s\S]*?)<\/script>/)[1]
  let destination, options
  await vm.runInNewContext('(async () => {' + script + '})()', {
    navigateTo: (url, config) => { destination = url; options = config }
  })
  assert.equal(destination, '/shirts-schnitt')
  assert.equal(options.replace, true)
  assert.ok(!file.includes('<video'))
})
