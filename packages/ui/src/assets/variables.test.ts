import { describe, expect, it } from 'vitest'

const sources = {
  ...import.meta.glob<string>('../**/*.vue', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
  ...import.meta.glob<string>(['../**/*.css', '!../assets/tokens.legacy.css'], {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
}
const code = import.meta.glob<string>(['../**/*.ts', '!../**/*.test.ts'], {
    query: '?raw',
    import: 'default',
    eager: true,
  })

function matches(files: Record<string, string>, pattern: RegExp) {
  return Object.entries(files).flatMap(([file, source]) =>
    [...source.matchAll(pattern)].map(([, name]) => ({ file, name: name! })),
  )
}

describe('CSS variables', () => {
  const used = matches(sources, /var\(\s*(--[\w-]+)/g)

  it('read by the components are all in the vf namespace', () => {
    expect(used.length).toBeGreaterThan(300)
    expect(used.filter(({ name }) => !name.startsWith('--vf-'))).toEqual([])
  })

  it('exist', () => {
    const defined = new Set([
      ...matches(sources, /(--vf-[\w-]+)\s*:/g),
      ...matches(code, /setProperty\('(--vf-[\w-]+)'/g),
    ].map(({ name }) => name))

    expect(used.filter(({ name }) => !defined.has(name))).toEqual([])
  })

  it('are semantic: components never read the raw palette', () => {
    const primitives = /^--vf-(gray|navy|blue|green|amber|red|cyan)-/
    const outsideTokens = used.filter(({ file }) => !file.endsWith('/tokens.css'))

    expect(outsideTokens.filter(({ name }) => primitives.test(name))).toEqual([])
  })

  it('hold every color', () => {
    const styles = Object.fromEntries(
      Object.entries(sources)
        .filter(([file]) => !file.endsWith('/tokens.css'))
        .map(([file, source]) => [
          file,
          (file.endsWith('.vue') ? (source.match(/<style[\s\S]*<\/style>/)?.[0] ?? '') : source)
            .replace(/\/\*[\s\S]*?\*\//g, ''),
        ]),
    )
    const color = /(#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch)\(|(?<![\w-])(?:white|black)(?![\w-]))/gi

    expect([...'linear-gradient(#fff, black) oklch(0.5 0 0)'.matchAll(color)]).toHaveLength(3)
    expect(matches(styles, color)).toEqual([])
  })
})
