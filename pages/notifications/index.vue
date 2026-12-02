<template>
  <main class="page stack">
    <h1>Notifications</h1>
    <article class="card" v-for="item in notifications" :key="item.id">
      <h2>{{ item.subject }}</h2>
      <p>{{ item.body }}</p>
      <p class="muted">{{ item.channel }} · {{ item.createdAt }}</p>
      <button v-if="!item.readAt" type="button" @click="mark(item.id)">Mark read</button>
    </article>
    <p v-if="notifications.length === 0" class="muted">No notifications.</p>
  </main>
</template>

<script setup lang="ts">
interface Note { id: number; subject: string; body: string; channel: string; createdAt: string; readAt: string | null }
const notifications = ref<Note[]>([])
async function load() {
  const response = await $fetch<{ notifications: Note[] }>('/api/notifications', { credentials: 'include' })
  notifications.value = response.notifications
}
async function mark(id: number) {
  await $fetch(`/api/notifications/${id}/read`, { method: 'POST', credentials: 'include' })
  await load()
}
onMounted(load)
</script>
