<template><nav class="bottom-nav"><button v-for="item in items" :key="item.id" :class="{ active: active === item.id }" @click="$emit('navigate',item.id)"><span>{{ item.icon }}</span>{{ item.label }}</button></nav></template>
<script setup>
defineProps({ active:String })
defineEmits(['navigate'])
const items=[{id:'home',label:'Home',icon:'⌂'},{id:'discover',label:'Discover',icon:'◈'},{id:'library',label:'Library',icon:'▥'}]
</script>
