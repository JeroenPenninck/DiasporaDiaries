// The shape of the mosaic souvenir. Pure, so it can be tested without a page.
/** How many tiles go in each ring, so that every ring is closed whatever the number. */
export function mosaicRings(n) {
  if (n <= 0) return [];
  const caps = [];
  while (caps.reduce((a, b) => a + b, 0) < n) caps.push(8 * (caps.length + 1));
  const room = caps.reduce((a, b) => a + b, 0);
  const rings = caps.map((c) => Math.floor((c * n) / room));
  let left = n - rings.reduce((a, b) => a + b, 0);
  for (let i = rings.length - 1; left > 0; i = (i - 1 + rings.length) % rings.length) {
    if (rings[i] < caps[i]) { rings[i] += 1; left -= 1; }
  }
  return rings.filter(Boolean);
}
