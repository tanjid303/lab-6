<template>
  <main class="page stack">
    <section class="card stack">
      <h1>Book an appointment</h1>
      <form class="stack" @submit.prevent="submit">
        <label v-if="canChoosePatient" class="field">Patient
          <select data-testid="patient-select" v-model="patientId" required>
            <option value="">Choose a patient</option>
            <option v-for="patient in patients" :key="patient.id" :value="String(patient.id)">{{ patient.name }}</option>
          </select>
        </label>
        <label class="field">Doctor
          <select data-testid="doctor-select" v-model="doctorId" required>
            <option value="">Choose a doctor</option>
            <option v-for="doctor in doctors" :key="doctor.id" :value="String(doctor.id)">
              {{ doctor.name }} — {{ doctor.specialty }}
            </option>
          </select>
        </label>
        <label class="field">Date
          <input data-testid="date-input" v-model="date" type="date" required />
        </label>
        <label class="field">Slot
          <select data-testid="slot-select" v-model="slot" required>
            <option value="">Choose a free slot</option>
            <option v-for="item in slots" :key="item" :value="item">{{ item }}</option>
          </select>
        </label>
        <label class="field">Reason
          <textarea data-testid="reason-input" v-model="reason" rows="3"></textarea>
        </label>
        <button class="btn" data-testid="book-submit" type="submit" :disabled="loading">Book appointment</button>
        <p v-if="error" class="error" data-testid="form-error">{{ error }}</p>
      </form>
    </section>
    <section v-if="booked" class="card" data-testid="booking-success">
      <h2>Booked</h2>
      <p>{{ booked.doctorName }} on {{ booked.startsAt }} for {{ booked.patientName }}.</p>
      <button v-if="canInvoice" class="btn secondary" data-testid="generate-invoice" type="button" @click="invoice">Generate invoice</button>
    </section>
  </main>
</template>

<script setup lang="ts">
interface Person { id: number; name: string }
interface Doctor extends Person { specialty: string }
interface Appointment { id: number; doctorName: string; patientName: string; startsAt: string }

const user = useSessionUser()
const doctors = ref<Doctor[]>([])
const patients = ref<Person[]>([])
const doctorId = ref('')
const patientId = ref('')
const date = ref('')
const slot = ref('')
const slots = ref<string[]>([])
const reason = ref('')
const error = ref('')
const loading = ref(false)
const booked = ref<Appointment | null>(null)
const canChoosePatient = computed(() => user.value?.role === 'receptionist' || user.value?.role === 'admin')
const canInvoice = computed(() => canChoosePatient.value)

watch([doctorId, date], loadSlots)

onMounted(async () => {
  const response = await $fetch<{ doctors: Doctor[] }>('/api/doctors', { credentials: 'include' })
  doctors.value = response.doctors
  if (canChoosePatient.value) {
    const people = await $fetch<{ patients: Person[] }>('/api/patients', { credentials: 'include' })
    patients.value = people.patients
  } else if (user.value) {
    patientId.value = String(user.value.id)
  }
})

async function loadSlots() {
  slots.value = []
  slot.value = ''
  if (!doctorId.value || !date.value) return
  try {
    const response = await $fetch<{ slots: string[] }>(`/api/doctors/${doctorId.value}/slots`, {
      credentials: 'include',
      query: { date: date.value },
    })
    slots.value = response.slots
  } catch (err) {
    error.value = readError(err)
  }
}

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const response = await $fetch<{ appointment: Appointment }>('/api/appointments', {
      method: 'POST',
      credentials: 'include',
      body: {
        doctorId: Number(doctorId.value),
        patientId: Number(patientId.value),
        date: date.value,
        time: slot.value,
        reason: reason.value,
      },
    })
    booked.value = response.appointment
  } catch (err) {
    error.value = readError(err)
  } finally {
    loading.value = false
  }
}

async function invoice() {
  if (!booked.value) return
  const response = await $fetch<{ invoice: { id: number } }>('/api/invoices', {
    method: 'POST',
    credentials: 'include',
    body: { appointmentId: booked.value.id },
  })
  await navigateTo(`/invoices/${response.invoice.id}`)
}
</script>
