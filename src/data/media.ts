const BASE = import.meta.env.BASE_URL;

/**
 * Hero background: misty forest mountainside with drifting cloud, a free stock clip (Pexels,
 * Pixabay or Coverr, chosen by the site owner). Self-hosted as optimised VP9 WebM loops (1s
 * crossfade at the seam) made from the 1080p original, which is kept as the MP4 fallback for
 * browsers without VP9.
 */
export const heroVideo = {
  desktop: `${BASE}media/hero-cloud-1280.webm`, // 1280×720, ~4.0 MB
  mobile: `${BASE}media/hero-cloud-768.webm`, // 960×540, ~1.8 MB
  fallbackMp4: `${BASE}media/Cloud-Mountain-BG-Vid.mp4`, // 1920×1080 original, ~20.6 MB
  poster: `${BASE}media/hero-cloud-poster.jpg`,
} as const;

const PX = 'https://videos.pexels.com/video-files/';

/**
 * Ribbon and service-card loops, self-hosted as ~1 MB, 960×540 VP9 WebM loops with a short
 * crossfade at the seam (portrait sources are centre-cropped). Same-origin files also satisfy
 * WebGL's CORS rule for video textures. Browsers without VP9 get the MP4 listed here instead.
 * Pexels clips: Pexels License (free commercial use, editing allowed, no attribution required).
 */
const LOOP_SOURCES = {
  // Site owner's own clip, cropped to the design on the upper monitor; the original MP4 is the fallback.
  uiux: `${BASE}media/UiUX-Design-Vid.mp4`,
  // https://www.pexels.com/video/close-up-of-programming-13522169/
  code: `${PX}13522169/13522169-sd_960_540_25fps.mp4`,
  // https://www.pexels.com/video/laptop-computer-on-white-surface-near-white-lampshade-4884242/
  landing: `${PX}4884242/4884242-sd_960_540_30fps.mp4`,
  // https://www.pexels.com/video/close-up-video-of-a-neon-sign-6529560/
  business: `${PX}6529560/6529560-sd_960_540_30fps.mp4`,
  // https://www.pexels.com/video/close-up-of-mobile-device-with-text-notification-34786856/
  campaign: `${PX}34786856/14748768_960_540_50fps.mp4`,
  // https://www.pexels.com/video/two-people-planning-a-project-6764597/
  project: `${PX}6764597/6764597-sd_540_960_30fps.mp4`,
  // https://www.pexels.com/video/futuristic-blue-geometric-network-animation-35008463/ (Studio page)
  network: `${PX}35008463/14830806_960_540_30fps.mp4`,
  // https://www.pexels.com/video/futuristic-glowing-blue-abstract-ocean-waves-34339183/
  waves: `${PX}34339183/14547710_960_540_30fps.mp4`,
  // https://www.pexels.com/video/abstract-white-wavy-particles-video-background-34645680/
  streams: `${PX}34645680/14684149_960_540_30fps.mp4`,
} as const;

export type LoopId = keyof typeof LOOP_SOURCES;

const canPlayVp9 =
  typeof document !== 'undefined' && !!document.createElement('video').canPlayType('video/webm; codecs="vp9"');

export const loops = Object.fromEntries(
  (Object.keys(LOOP_SOURCES) as LoopId[]).map((id) => [
    id,
    canPlayVp9 ? `${BASE}media/loops/${id}.webm` : LOOP_SOURCES[id],
  ]),
) as Record<LoopId, string>;

/**
 * Order of cards along the ribbon. Cards 3–8 (indices 2–7) settle into the grid, so they follow the
 * service order: each slot shows the same loop as its service card below. The rest pass through.
 */
export const ribbonOrder: LoopId[] = [
  'waves',
  'streams',
  'uiux', // 01 UI/UX Design
  'code', // 02 Custom Website
  'landing', // 03 Landing Page
  'business', // 04 Business Website
  'campaign', // 05 Campaign Pages
  'project', // 06 Your project
  'waves',
  'streams',
];
