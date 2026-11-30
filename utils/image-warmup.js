import { responsiveImage } from './responsive-image'

// Warms the browser's image cache for pages the user is likely to open next, without competing with
// the current page. Unlike <link rel="preload">, nothing is fetched until the page has finished
// loading and the browser is idle, and nothing is fetched at all on Save-Data or very slow connections.

const warmed = new Set()
const queue = []
let draining = false
const MAX_IN_FLIGHT = 2
let inFlight = 0

function connectionAllowsWarming() {
  const connection = navigator.connection
  if (!connection) return true
  return !connection.saveData && !/(^|-)2g$/.test(connection.effectiveType || '')
}

function whenIdle(callback) {
  if ('requestIdleCallback' in window) window.requestIdleCallback(callback, { timeout: 3000 })
  else setTimeout(callback, 200)
}

function whenLoaded(callback) {
  if (document.readyState === 'complete') callback()
  else window.addEventListener('load', callback, { once: true })
}

// An off-DOM <img> given the same srcset and sizes picks the same candidate the real <img> will,
// so the later render is a cache hit.
function fetchImage({ src, srcset, sizes }, priority) {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.fetchPriority = priority
    img.onload = img.onerror = resolve
    if (sizes) img.sizes = sizes
    if (srcset) img.srcset = srcset
    img.src = src
  })
}

function drain() {
  if (draining) return
  draining = true
  const next = () => {
    while (inFlight < MAX_IN_FLIGHT && queue.length) {
      const image = queue.shift()
      if (warmed.has(image.src)) continue
      warmed.add(image.src)
      inFlight++
      fetchImage(image, 'low').then(() => {
        inFlight--
        whenIdle(next)
      })
    }
    if (!queue.length && !inFlight) draining = false
  }
  whenIdle(next)
}

function describe($img, path, preset) {
  if (!path) return null
  const image = responsiveImage($img, path, preset)
  return image.src ? image : null
}

// Queue images to fetch in the background once the page is loaded and idle.
// `images` is a list of [path, preset] pairs, e.g. [["tour/trey/background.jpg", "background"]].
export function warmImagesWhenIdle($img, images) {
  if (!import.meta.client || !connectionAllowsWarming()) return
  const described = images.map(([path, preset]) => describe($img, path, preset)).filter(Boolean)
  whenLoaded(() => {
    queue.push(...described)
    drain()
  })
}

// Fetch straight away at high priority, for something the user is about to open (hover or focus).
export function warmImagesNow($img, images) {
  if (!import.meta.client) return
  for (const [path, preset] of images) {
    const image = describe($img, path, preset)
    if (!image || warmed.has(image.src)) continue
    warmed.add(image.src)
    fetchImage(image, 'high')
  }
}

// The images a video's location page shows: its profile picture and full-screen background.
export function videoPageImages(video) {
  return [
    [`tour/${video.profile}`, 'profile'],
    [`tour/${video.background}`, 'background'],
  ]
}
