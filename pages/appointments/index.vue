<template>
  <main class="page stack">
    <section class="card">
      <h1>Appointments</h1>
      <table>
        <thead>
          <tr><th>When</th><th>Patient</th><th>Doctor</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          <tr v-for="item in appointments" :key="item.id">
            <td>{{ item.startsAt }}</td>
            <td>{{ item.patientName }}</td>
            <td>{{ item.doctorName }}</td>
            <td class="status">{{ item.status }}</td>
            <td>
              <NuxtLink v-if="item.invoiceId" :to="`/invoices/${item.invoiceId}`" data-testid="view-invoice">View invoice</NuxtLink>
              <button v-if="item.status === 'booked' || item.status === 'confirmed'" type="button" @click="cancel(item.id)">Cancel</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="appointments.length === 0" class="muted">No appointments yet.</p>
    </section>
  </main>
</template>

<script setup lang="ts">
interface Row {
  id: number
  startsAt: string
  patientName: string
  doctorName: string
  status: string
  invoiceId: number | null
}
const appointments = ref<Row[]>([])

async function load() {
  const response = await $fetch<{ appointments: Row[] }>('/api/appointments', { credentials: 'include' })
  appointments.value = response.appointments
}
async function cancel(id: number) {
  await $fetch(`/api/appointments/${id}`, { method: 'PATCH', credentials: 'include', body: { action: 'cancel' } })
  await load()
}
onMounted(load)
</script>
