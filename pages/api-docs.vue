<template>
  <main>
    <h1 class="sr" data-testid="api-docs">ClinicFlow API</h1>
    <div id="swagger-ui"></div>
  </main>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

useHead({
  link: [{ rel: 'stylesheet', href: '/swagger/swagger-ui.css' }],
  script: [{ src: '/swagger/swagger-ui-bundle.js', tagPosition: 'bodyClose' }],
})

onMounted(() => {
  const start = () => {
    const ui = (window as Window & { SwaggerUIBundle?: (opts: { url: string; dom_id: string }) => void }).SwaggerUIBundle
    if (!ui) {
      window.setTimeout(start, 50)
      return
    }
    ui({ url: '/openapi.yaml', dom_id: '#swagger-ui' })
  }
  start()
})
</script>

<style scoped>
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>
