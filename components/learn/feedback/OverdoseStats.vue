<template>
  <div class="columns is-reversed">
    <markdown-column size="1">
      <ul>
        <li
          v-for="(section, index) in sections"
          v-bind:key="index"
          class="utilization-section"
          role="button"
          tabindex="0"
          :aria-label="`${section.perecentage}%: ${section.description}`"
          :aria-pressed="sectionIndex == index ? 'true' : 'false'"
          @mousedown="setSection(index)"
          @keydown.enter.prevent="setSection(index)"
          @keydown.space.prevent="setSection(index)"
          :class="{ active: sectionIndex == index }"
        >
          <div class="percentage">{{ section.perecentage }}%</div>
          <div class="right-section">
            <img
              :src="assetUrl(`images/icons/${section.icon}`)"
              :alt="section.alt"
            />
            <p class="description is-hidden-mobile">
              {{ section.description }}
            </p>
          </div>
        </li>
      </ul>
    </markdown-column>

    <markdown-column size="1" aria-live="polite">
      <transition name="verticle-slide-fade" mode="out-in">
        <div v-if="sectionIndex == 0" key="0">
          <h3>
            19% of people experienced drug poisoning after leaving Emergency Departments either
            against medical advice
          </h3>
          <p>
            This indicates there is a missed opportunity to engage these
            individuals in care. Potential strategies to engage this group could
            include harm reduction initiatives and services at point of care,
            which in turn would challenge stigma from healthcare workers.
          </p>
        </div>
        <div v-else-if="sectionIndex == 1" key="1">
          <h3>
            16% of people experienced drug poisoning and had no engagement with medical care.
          </h3>
          <p>
            This highlights a need for community-based / non-clinical strategies
            to engage, focussing on reducing barriers to care
          </p>
        </div>
        <div v-else-if="sectionIndex == 2" key="2">
          <h3>
            60% of individuals treated for illicit drug overdose in a hospital
            setting did not have a mental health or substance use disorder
            diagnosis in the year leading up to the overdose.
          </h3>

          <ul>
            <li>
              Not all overdoses are characterised by addiction or mental health
              diagnoses. This highlights the need for integration of harm
              reduction and overdose education in routine daily care.
            </li>
            <li>
              Stigma may result in under-diagnosis and reduced preventative
              treatment
            </li>
          </ul>
        </div>
        <div v-else key="3">
          <h3>
            Study: BC healthcare utilization patterns by people who experience
            a toxic drug poisoning from illegal drugs.
          </h3>
          <em>Click on each statistic to explore what the findings showed</em>
        </div>
      </transition>
    </markdown-column>
  </div>
</template>

<script>
import { assetUrl } from "~/utils/asset-url";
export default {
  data: () => ({
    sectionIndex: undefined,
    sections: [
      {
        perecentage: 19,
        icon: "ambulance.svg",
        alt: "Ambulance Icon",
        description:
          "of people experienced drug poisoning after leaving Emergency Departments either against medical advice",
      },
      {
        perecentage: 16,
        icon: "hospital.svg",
        alt: "Hospital Icon",
        description:
          "of people experienced drug poisoning and had no engagement with medical care",
      },
      {
        perecentage: 60,
        icon: "clipboard.svg",
        alt: "Clipboard Icon",
        description:
          "of individuals treated for illicit drug overdose in a hospital setting did not have a mental health or substance use disorder diagnosis in the year leading up to the overdose",
      },
    ],
  }),
  methods: {
    assetUrl,
    setSection(index) {
      this.sectionIndex = index;
    },
  },
};
</script>

<style scoped lang="scss">
ul {
  margin: 0;
  padding: 0;
}
.utilization-section {
  display: flex;
  align-items: center;
  justify-content: left;
  cursor: pointer;
  // margin-bottom: 2em;
  opacity: 0.25;
  padding: 1em;
  border-radius: 1em;
  transition: opacity 200ms;

  &:focus {
    outline: none;
  }
  // Keyboard focus gets the hover highlight plus a ring, so the selected item shows focus too
  &:hover,
  &:focus-visible {
    opacity: 0.5;
  }
  &:focus-visible {
    box-shadow: 0 0 0 3px currentColor;
  }

  &.active {
    // background-color: rgba($colour-dark, 0.5);
    opacity: 1;
  }

  img {
    height: 3em;
  }
}
.right-section {
  flex-grow: 1;
}
.percentage {
  font-size: 2em;
  padding-right: 2em;
  font-family: $font-serif;
  font-weight: 200;
  letter-spacing: 0.05em;
  // max-width: 10em;
  // width: 10em;
}
</style>