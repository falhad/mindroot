import { expect, test } from '@playwright/test'
import { newMap } from './helpers'

test('zoom keeps the map off a cached layer, so node text stays sharp at every scale', async ({ page }) => {
  await newMap(page, '# Root\n- Alpha\n- Beta')
  const world = page.locator('.world')
  // `will-change: transform` pinned the map to one cached GPU image drawn at about 1x.
  // On zoom the engine stretched that image instead of drawing the map again, which
  // blurred text and boxes in the desktop app (WebKit). Without the property the engine
  // repaints at the size on screen, so the map must never carry it, zoomed or not.
  await expect(world).toHaveCSS('will-change', 'auto')
  await page.mouse.move(640, 360)
  await page.mouse.wheel(0, -240) // integer deltaY divisible by 120 takes the zoom path
  await expect
    .poll(async () => {
      const transform = await world.evaluate((el) => getComputedStyle(el).transform)
      return Number(transform.match(/matrix\(([\d.]+)/)?.[1] ?? 0)
    })
    .toBeGreaterThan(1)
  await expect(world).toHaveCSS('will-change', 'auto')
})
