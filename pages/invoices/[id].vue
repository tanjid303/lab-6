<template>
  <main class="page" v-if="invoice">
    <article class="card stack">
      <h1>Invoice <span data-testid="invoice-id">{{ invoice.id }}</span></h1>
      <p>{{ invoice.patientName }}</p>
      <p>Subtotal <span data-testid="invoice-subtotal">BDT {{ invoice.subtotal }}</span></p>
      <p>Discount <span data-testid="invoice-discount">{{ invoice.discountCode }}</span> · <span data-testid="invoice-discount-amount">BDT {{ invoice.discount }}</span></p>
      <p>Total <strong data-testid="invoice-total">BDT {{ invoice.total }}</strong></p>
      <p>Status <span class="status" data-testid="invoice-status">{{ invoice.status }}</span></p>
      <p class="muted">{{ invoice.note }}</p>
      <button v-if="canPay && invoice.status === 'unpaid'" class="btn" data-testid="pay-bkash" type="button" @click="pay">Pay with bKash</button>
      <p v-if="message" class="ok">{{ message }}</p>
      <p v-if="error" class="error">{{ error }}</p>
    </article>
  </main>
</template>

<script setup lang="ts">
interface Invoice {
  id: number
  patientName: string
  subtotal: number
  discount: number
  discountCode: string
  total: number
  status: string
  note: string
}
const route = useRoute()
const user = useSessionUser()
const invoice = ref<Invoice | null>(null)
const error = ref('')
const message = ref('')
const canPay = computed(() => user.value?.role === 'receptionist' || user.value?.role === 'admin')

async function load() {
  const response = await $fetch<{ invoice: Invoice }>(`/api/invoices/${route.params.id}`, { credentials: 'include' })
  invoice.value = response.invoice
}
async function pay() {
  error.value = ''
  try {
    const response = await $fetch<{ invoice: Invoice }>(`/api/invoices/${route.params.id}/pay`, {
      method: 'POST',
      credentials: 'include',
      body: { gateway: 'bkash' },
    })
    invoice.value = response.invoice
    message.value = 'Payment recorded.'
  } catch (err) {
    error.value = readError(err)
  }
}
onMounted(load)
</script>
