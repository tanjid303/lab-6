export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === '/login' || to.path === '/api-docs') return
  const user = useSessionUser()
  try {
    const me = await $fetch<{ user: SessionUser }>('/api/auth/me', { credentials: 'include' })
    user.value = me.user
  } catch {
    user.value = null
    return navigateTo('/login')
  }
})
