<template>
  <TourMap :hover-location="hoverLocation" region="dtes" title="DTES" :land-acknowledgement="landAcknowledgement">
    <TourMapDTES @hover="e => hoverLocation = e" />
  </TourMap>
</template>

<script>
import { warmImagesWhenIdle, videoPageImages } from "~/utils/image-warmup";
import { defineCoursePage } from "~/utils/course-page";
import { courseDocument } from "~/utils/course-content";
import { mapGetters } from "vuex";

export default defineCoursePage({
  head() {
    return {
      title: "Resisting Stigma - Tour",
    };
  },
  loadPage({ store, params }) {

    const {body: landAcknowledgement} = courseDocument('tour/dtes/land-acknowledgement');

    return {
      hoverLocation: null,
      landAcknowledgement,
    };
  },
  mounted() {
    // Once the map has loaded, fetch the location pages' images in the background so they open
    // instantly. Unvisited locations go first since they're the likeliest next click.
    const watched = new Set(this.userProgress.videos);
    const videos = [...this.dtesVideos].sort((a, b) => watched.has(a.slug) - watched.has(b.slug));
    warmImagesWhenIdle(this.$img, [
      ...videos.map((video) => [`tour/${video.profile}`, "tooltip"]),
      ...videos.flatMap(videoPageImages),
    ]);
  },
  computed: {
    ...mapGetters([
      "userProgress",
      "tourVideoRequirement",
      "tourComplete",
      "dtesVideos",
    ]),
  },
  methods: {},
});
</script>

<style lang="scss" scoped>

</style>