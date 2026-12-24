<template>
  <v-container class="py-6">
    <v-card variant="outlined" class="main-card">
      <FormulariosConexion />
    </v-card>
  </v-container>
</template>

<script setup>
import FormulariosConexion from '@/components/conexion/FormulariosConexion.vue';
</script>

<style scoped>
.main-card {
  border-color: #e2e8f0;
  border-radius: 12px;
  background-color: white;
}
</style>
