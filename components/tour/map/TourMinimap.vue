<template>
  <div class="tour-map">
    <div
      ref="opener"
      class="mini-map-container"
      role="button"
      tabindex="0"
      aria-label="Open the map"
      :aria-expanded="showMap ? 'true' : 'false'"
      @click="showMap = true"
      @keydown.enter.prevent="showMap = true"
      @keydown.space.prevent="showMap = true"
    >
      <div v-if="$props.location" class="mini-map-location">
        {{ video.location }}
      </div>
      <dtes-map
        v-if="region === 'dtes'"
        :interactive="false"
        :location="$props.location"
        :simple="true"
        class="mini-map"
      />
      <coastal-map
        v-if="region === 'coastal'"
        :interactive="false"
        :location="$props.location"
        :simple="true"
        class="mini-map"
      />
    </div>

    <transition name="fade">
      <div
        ref="overlay"
        class="map-overlay-container"
        v-if="showMap"
        :class="{ active: showMap }"
        role="dialog"
        aria-modal="true"
        aria-label="Map"
        @click="onOverlayClick"
        @keydown.esc="showMap = false"
        @keydown.tab="keepFocusInside"
      >
        <button ref="closeButton" class="map-close-button" aria-label="Close map" @click="showMap = false">x</button>
        <div class="map-wrapper container">
          <dtes-map
            v-if="region === 'dtes'"
            :interactive="true"
            :location="$props.location"
          />
          <coastal-map
            v-else-if="region === 'coastal'"
            :interactive="true"
            :location="$props.location"
          />
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import DtesMap from "./TourMap/DTES";
import CoastalMap from "./TourMap/Coastal";
export default {
  components: {
    DtesMap,
    CoastalMap,
  },
  props: {
    location: {
      type: String,
      required: false,
    },
    region: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      showMap: false,
    };
  },
  methods: {
    // Close on any click that isn't on the map itself. The overlay, the wrapper around the map and
    // the empty parts of the SVG all count as outside; the drawn map shapes and spots don't.
    onOverlayClick(event) {
      const svg = event.target.closest("svg");
      if (!svg || event.target === svg) this.showMap = false;
    },
    // The overlay is a modal dialog, so Tab and Shift+Tab cycle through the map's controls
    // instead of escaping to the page hidden behind it.
    keepFocusInside(event) {
      const focusable = [...this.$refs.overlay.querySelectorAll('button, a[href], [tabindex="0"]')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
  },
  watch: {
    // Move keyboard focus into the map when it opens, and back to the minimap when it closes
    async showMap(open) {
      await this.$nextTick();
      (open ? this.$refs.closeButton : this.$refs.opener)?.focus({ preventScroll: true });
    },
  },
  computed: {
    ...mapGetters(["videos"]),
    video() {
      return this.videos.find((x) => x.slug == this.$props.location);
    },
  },
};
</script>

<style lang="scss">
.tour-map {
  // background-color: rgba(0, 0, 0, 0.5);
  // padding: 2em;
}

.mini-map {
  max-width: 20em;
  transition: all 200ms linear;

  &.active {
    // transform: scale(2);
    opacity: 0;
  }
}

.map-close-button {
  align-self: flex-end;
  margin-top: 70px;
  width: 5em;
  padding: 0.5em;
  font-size: 1.25em;
  background-color: black;
  color: white;
  border: none;
}

.mini-map-container {
  background-color: rgba(0, 0, 0, 0.75);
  color: white;
  border-radius: 1em;
  padding: 1em;
  cursor: pointer;
  display: inline-block;

  @supports (backdrop-filter: blur(8px)) {
    backdrop-filter: blur(8px);
    background-color: rgba(0, 0, 0, 0.6);
  }
}

.mini-map-location {
  margin-bottom: 1em;
}

.map-overlay-container {
  z-index: 2;
  position: fixed;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  align-content: center;
  justify-content: center;
  flex-direction: column;
  overflow: hidden;

  .map-wrapper {
    flex-grow: 1;
    box-sizing: border-box;
    margin-top: 4em;
    width: 100%;
    height: 100%;
    display: flex;

    > * {
      flex-grow: 1;
    }
  }

  // .map {
  //   width: 100%;
  // }
}
</style>