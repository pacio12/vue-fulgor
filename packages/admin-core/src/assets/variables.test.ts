import { describe, expect, it } from 'vitest'

const sources = {
  ...import.meta.glob<string>('../**/*.vue', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob<string>('../../tailwind.css', { query: '?raw', import: 'default', eager: true }),
}
const [tokens] = Object.values(import.meta.glob<string>('../../../ui/src/assets/tokens.css', { query: '?raw', import: 'default', eager: true }))

describe('CSS variables', () => {
  const used = Object.entries(sources).flatMap(([file, source]) =>
    [...source.matchAll(/var\(\s*(--[\w-]+)/g)].map(([, name]) => ({ file, name: name! })),
  )

  it('are tokens of the ui package', () => {
    const defined = new Set([...tokens!.matchAll(/^\s*(--vf-[\w-]+)\s*:/gm)].map(([, name]) => name))

    expect(used.length).toBeGreaterThan(80)
    expect(used.filter(({ name }) => !defined.has(name))).toEqual([])
  })

  it('are semantic: components never read the raw palette', () => {
    const primitives = /^--vf-(gray|navy|blue|green|amber|red|cyan)-/

    expect(used.filter(({ name }) => primitives.test(name))).toEqual([])
  })

  it('hold every color', () => {
    const color = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(|(?<![\w-])(?:white|black)(?![\w-])/i
    const styles = Object.entries(sources).map(([file, source]) => ({
      file,
      css: source.match(/<style[\s\S]*<\/style>/)?.[0] ?? '',
    }))

    expect(styles.filter(({ css }) => color.test(css)).map(({ file }) => file)).toEqual([])
  })
})
