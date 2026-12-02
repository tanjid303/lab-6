<template>
  <main class="page stack">
    <h1>Reports</h1>
    <section class="card stack">
      <label class="field">Day
        <input v-model="date" type="date" @change="loadDaily" />
      </label>
      <p data-testid="daily-total">Appointments: {{ daily?.total ?? 0 }} (cancelled {{ daily?.cancelled ?? 0 }})</p>
    </section>
    <section class="card stack">
      <div class="grid">
        <label class="field">From <input v-model="from" type="date" /></label>
        <label class="field">To <input v-model="to" type="date" /></label>
      </div>
      <button class="btn" type="button" @click="loadRevenue">Refresh revenue</button>
      <p data-testid="revenue-total">Collected BDT {{ revenue?.collected ?? 0 }}</p>
      <p class="muted" v-if="error">{{ error }}</p>
    </section>
  </main>
</template>

<script setup lang="ts">
const date = ref('2026-12-01')
const from = ref('2026-12-01')
const to = ref('2026-12-31')
const daily = ref<{ total: number; cancelled: number } | null>(null)
const revenue = ref<{ collected: number } | null>(null)
const error = ref('')

async function loadDaily() {
  try {
    daily.value = await $fetch('/api/reports/daily', { credentials: 'include', query: { date: date.value } })
  } catch (err) {
    error.value = readError(err)
  }
}
async function loadRevenue() {
  try {
    revenue.value = await $fetch('/api/reports/revenue', { credentials: 'include', query: { from: from.value, to: to.value } })
  } catch (err) {
    error.value = readError(err)
  }
}
onMounted(async () => {
  await loadDaily()
  await loadRevenue()
})
</script>
