<template><SiteNavigation v-if="!['/reihenfolge', '/aufnahme'].includes($route.path)" /><NuxtPage /><RecordingClicks v-if="$route.path !== '/aufnahme'" /></template>
