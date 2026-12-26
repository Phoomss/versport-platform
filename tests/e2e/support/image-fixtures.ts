import type { Page } from '@playwright/test';

export async function photoFixture(page: Page) {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2400;
    canvas.height = 1200;
    const context = canvas.getContext('2d')!;
    const pixels = context.createImageData(canvas.width, canvas.height);
    let seed = 12345;
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const offset = (y * canvas.width + x) * 4;
        const noise = (seed >>> 24) % 48;
        pixels.data[offset] = (x / 12 + noise) % 256;
        pixels.data[offset + 1] = (y / 6 + noise) % 256;
        pixels.data[offset + 2] = 80 + noise;
        pixels.data[offset + 3] = 255;
      }
    }
    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.94);
  });
  return {
    name: 'event-photo.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from(dataUrl.split(',')[1]!, 'base64'),
  };
}
