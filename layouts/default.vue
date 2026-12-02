<template>
  <div>
    <header class="topbar">
      <NuxtLink class="brand" to="/">ClinicFlow</NuxtLink>
      <nav class="nav" v-if="user">
        <NuxtLink to="/">Home</NuxtLink>
        <NuxtLink to="/appointments/new" data-testid="nav-book">Book</NuxtLink>
        <NuxtLink to="/appointments">Appointments</NuxtLink>
        <NuxtLink to="/doctors">Doctors</NuxtLink>
        <NuxtLink to="/notifications">Inbox</NuxtLink>
        <NuxtLink v-if="user.role === 'admin' || user.role === 'receptionist'" to="/reports">Reports</NuxtLink>
        <NuxtLink to="/api-docs">API</NuxtLink>
        <button type="button" data-testid="logout" @click="logout">Sign out</button>
      </nav>
    </header>
    <slot />
  </div>
</template>

<script setup lang="ts">
const user = useSessionUser()

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
  user.value = null
  await navigateTo('/login')
}
</script>
