<template>
  <main class="page stack" v-if="user">
    <section class="card">
      <h1 data-testid="dashboard-heading">Welcome, {{ user.name }}</h1>
      <p class="muted">Signed in as {{ user.role }}.</p>
    </section>
    <section class="grid">
      <NuxtLink class="card" to="/appointments/new">Book a visit</NuxtLink>
      <NuxtLink class="card" to="/doctors">Doctor schedules</NuxtLink>
      <NuxtLink class="card" to="/appointments">Appointment list</NuxtLink>
      <NuxtLink class="card" to="/notifications">Notifications</NuxtLink>
    </section>
  </main>
</template>

<script setup lang="ts">
const user = useSessionUser()
</script>
