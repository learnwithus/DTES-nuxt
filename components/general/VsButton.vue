<template>
  <component
    :is="to ? NuxtLink : href ? 'a' : 'button'"
    :to="to"
    :href="href"
    :type="!to && !href ? 'button' : undefined"
    :target="blank ? '_blank' : undefined"
    :rel="blank ? 'noopener noreferrer' : undefined"
    class="vs-button"
    :class="[size, { bordered: border, active, dark }]"
    :style="{ '--button-color': buttonColor, '--button-fill-text': fillText }"
  >
    <span class="vs-button__content"><slot /></span>
  </component>
</template>

<script setup>
import { NuxtLink } from '#components'
const props = defineProps({ to: [String, Object], href: String, blank: Boolean, flat: Boolean, border: Boolean, active: Boolean, dark: Boolean, color: String, size: String })

const buttonColor = computed(() => props.color || (props.dark ? '#202020' : '#377ab4'))

// Filled states (hover, keyboard focus, active) paint the background in the button colour,
// so the text needs to contrast with that colour: dark text on light buttons, white otherwise.
const fillText = computed(() => {
  const hex = buttonColor.value.replace('#', '')
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
  if ([r, g, b].some(Number.isNaN)) return 'white'
  const linear = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const luminance = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
  return luminance > 0.4 ? '#202020' : 'white'
})
</script>

<style lang="scss">
.vs-button {
  position: relative;
  z-index: 1;
  display: flex;
  width: fit-content;
  align-items: center;
  justify-content: center;
  margin: 5px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--button-color);
  cursor: pointer;
  font: 0.8rem Arial;
  text-decoration: none;

  .vs-button__content { padding: 8px 12px; }
  &.bordered { box-shadow: inset 0 0 0 2px var(--button-color); }
  &.large {
    border-radius: 15px;
    font-size: 1rem;
    .vs-button__content { padding: 10px 15px; }
  }
  &.xl {
    border-radius: 20px;
    .vs-button__content { padding: 15px 20px; font-size: 1.1rem; }
  }
  &.active, &.bordered:hover, &.bordered:focus-visible {
    color: var(--button-fill-text);
    background: var(--button-color);
  }
}
a.vs-button, .dark a.vs-button {
  color: var(--button-color);
  border: 0;
}
</style>
