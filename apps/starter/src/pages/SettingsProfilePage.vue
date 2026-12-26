<script setup lang="ts">
import { reactive, ref } from 'vue'
import { UiButton, UiCard, UiInput, UiSelect, useToast } from '@vue-fulgor/ui'
import { languageOptions, profile } from './settings.data'

const toast = useToast()
const form = reactive({ ...profile })
const nameError = ref('')

function save() {
  nameError.value = form.name.trim() ? '' : 'Enter a name.'
  if (!nameError.value) toast.success('Profile saved')
}
</script>

<template>
  <div class="max-w-2xl space-y-6">
    <header>
      <h1 class="ui-title">Profile</h1>
      <p class="ui-subtitle">How other people see you in the workspace.</p>
    </header>

    <UiCard>
      <form class="space-y-4" novalidate @submit.prevent="save">
        <UiInput v-model="form.name" label="Name" autocomplete="name" :error="nameError" />
        <UiInput v-model="form.email" label="Email" type="email" autocomplete="email" />
        <UiSelect v-model="form.language" label="Language" :options="languageOptions" />
        <UiButton type="submit">Save changes</UiButton>
      </form>
    </UiCard>
  </div>
</template>
