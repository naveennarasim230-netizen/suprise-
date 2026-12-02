// Performance configuration for AmbientMagicCanvas and other heavy animations.
// Without CPU-heavy canvas shadowBlur, mobile and desktop can render all magical
// elements (hearts, heart-wing butterflies with rocket trails, twinkling stars, petals)
// smoothly at 60 fps.

export const performanceSettings = {
  heartCount: { low: 16, medium: 24, high: 30 },
  butterflyCount: { low: 3, medium: 5, high: 7 },
  starCount: { low: 24, medium: 36, high: 48 },
  petalCount: { low: 12, medium: 20, high: 26 },
  maxTrailParticles: 140,
  enableButterflies: { low: true, medium: true, high: true }
};
