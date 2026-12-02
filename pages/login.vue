<template>
  <main class="login-wrap">
    <form class="card login-card stack" @submit.prevent="submit">
      <div>
        <h1>Sign in</h1>
        <p class="muted">Clinic appointment and billing desk.</p>
      </div>
      <label class="field">Email
        <input data-testid="login-email" v-model="email" type="email" autocomplete="username" required />
      </label>
      <label class="field">Password
        <input data-testid="login-password" v-model="password" type="password" autocomplete="current-password" required />
      </label>
      <button class="btn" data-testid="login-submit" type="submit" :disabled="loading">Sign in</button>
      <p v-if="error" class="error" data-testid="login-error">{{ error }}</p>
      <table class="demo">
        <caption class="muted">Demo accounts</caption>
        <tbody>
          <tr><td>Admin</td><td>admin@clinicflow.local</td><td>Admin#123</td></tr>
          <tr><td>Doctor</td><td>doctor@clinicflow.local</td><td>Doctor#123</td></tr>
          <tr><td>Reception</td><td>reception@clinicflow.local</td><td>Reception#123</td></tr>
          <tr><td>Patient</td><td>patient@clinicflow.local</td><td>Patient#123</td></tr>
        </tbody>
      </table>
    </form>
  </main>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value },
      credentials: 'include',
    })
    window.location.assign('/')
  } catch (err) {
    error.value = readError(err)
  } finally {
    loading.value = false
  }
}
</script>
