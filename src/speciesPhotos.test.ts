import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { en } from './translations/en'
import { pt } from './translations/pt'
import { speciesPhotos } from './speciesPhotos'
import { media } from './media'

describe('species carousel content', () => {
  it('has a photo, profile and bilingual curiosity for every listed bird', () => {
    for (const species of Object.keys(pt.birds)) {
      expect(speciesPhotos[species]?.src, species).toMatch(/^\/media\//)
      expect(existsSync(join(process.cwd(), 'public', speciesPhotos[species].src)), species).toBe(true)
      expect(speciesPhotos[species]?.wiki, species).toMatch(/^https:\/\//)
      expect(pt.flipCard.facts[species as keyof typeof pt.flipCard.facts], species).toBeTruthy()
      expect(en.flipCard.facts[species as keyof typeof en.flipCard.facts], species).toBeTruthy()
      expect(en.birds[species as keyof typeof en.birds], species).toBeTruthy()
    }
    for (const species of ['jaguar', 'anteater'] as const) {
      expect(existsSync(join(process.cwd(), 'public', media[species].src!)), species).toBe(true)
      expect(pt.flipCard.facts[species]).toBeTruthy()
      expect(en.flipCard.facts[species]).toBeTruthy()
    }
  })
})
