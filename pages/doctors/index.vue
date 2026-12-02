<template>
  <main class="page stack">
    <h1>Doctor schedules</h1>
    <section class="card" v-for="doctor in doctors" :key="doctor.id" data-testid="schedule-table">
      <h2>{{ doctor.name }}</h2>
      <p class="muted">{{ doctor.specialty }} · BDT {{ doctor.fee }}</p>
      <ul>
        <li v-for="schedule in doctor.schedules" :key="schedule.id">
          {{ days[schedule.weekday] }} {{ schedule.startTime }}–{{ schedule.endTime }} ({{ schedule.slotMinutes }} min)
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup lang="ts">
const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const doctors = ref<{ id: number; name: string; specialty: string; fee: number; schedules: { id: number; weekday: number; startTime: string; endTime: string; slotMinutes: number }[] }[]>([])
onMounted(async () => {
  const response = await $fetch<{ doctors: typeof doctors.value }>('/api/doctors', { credentials: 'include' })
  doctors.value = response.doctors
})
</script>
