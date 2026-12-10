const BASE = import.meta.env.BASE_URL;

/**
 * Hero background: "Serene sunlit underwater seascape" from Pexels
 * (https://www.pexels.com/video/serene-sunlit-underwater-seascape-40432354/).
 * Pexels License (https://www.pexels.com/license/): free for commercial use, editing allowed, no
 * attribution required. Self-hosted as optimised VP9 WebM loops (1s crossfade at the seam) made from
 * the 1080p original; the Pexels-hosted 960p MP4 is the fallback for browsers without VP9.
 */
export const heroVideo = {
  desktop: `${BASE}media/hero-ocean-1280.webm`, // 1280×720, ~3.7 MB
  mobile: `${BASE}media/hero-ocean-768.webm`, // 960×540, ~1.8 MB
  fallbackMp4: 'https://videos.pexels.com/video-files/40432354/17276621_960_540_25fps.mp4',
  poster: `${BASE}media/hero-ocean-poster.jpg`,
} as const;

const PX = 'https://videos.pexels.com/video-files/';

/**
 * Ribbon and service-card loops. All from Pexels (Pexels License: free commercial use, editing
 * allowed, no attribution required), self-hosted as ~1 MB, 960×540 VP9 WebM loops with a short
 * crossfade at the seam. Same-origin files also satisfy WebGL's CORS rule for video textures.
 * Browsers without VP9 get the original Pexels 960p MP4 (served with Access-Control-Allow-Origin: *).
 */
const LOOP_SOURCES = {
  // https://www.pexels.com/video/a-blue-diamond-in-the-dark-with-light-shining-through-it-19465586/
  prism: `${PX}19465586/19465586-sd_960_540_24fps.mp4`,
  // https://www.pexels.com/video/futuristic-blue-geometric-network-animation-35008463/
  network: `${PX}35008463/14830806_960_540_30fps.mp4`,
  // https://www.pexels.com/video/futuristic-blue-light-circle-animation-33302325/
  ring: `${PX}33302325/14184068_960_540_30fps.mp4`,
  // https://www.pexels.com/video/close-up-video-of-a-blue-silk-cloth-7677240/
  silk: `${PX}7677240/7677240-sd_960_540_25fps.mp4`,
  // https://www.pexels.com/video/vibrant-fiber-optic-light-display-32333921/
  sparks: `${PX}32333921/13793521_960_540_60fps.mp4`,
  // https://www.pexels.com/video/vibrant-abstract-liquid-metal-ripple-animation-34160474/
  liquid: `${PX}34160474/14482708_960_540_30fps.mp4`,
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
  'prism', // 01 UI/UX Design
  'network', // 02 Custom Website
  'ring', // 03 Landing Page
  'silk', // 04 Business Website
  'sparks', // 05 Campaign Pages
  'liquid', // 06 Your project
  'waves',
  'streams',
];
