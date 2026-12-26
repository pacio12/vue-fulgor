import { describe, expect, it } from 'vitest'

const sources = import.meta.glob<string>('../components/**/*.vue', {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** What is left of a stylesheet once its `@layer components` blocks are removed. */
function outsideLayer(source: string) {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '')
  let rest = ''
  let depth = 0
  let start = 0

  for (let index = 0; index < css.length; index++) {
    if (css[index] === '{') depth++
    if (css[index] !== '}' || --depth > 0) continue

    const block = css.slice(start, index + 1).trim()
    if (!/^@layer components\s*\{/.test(block)) rest += block
    start = index + 1
  }

  return rest + css.slice(start).trim()
}

describe('component styles', () => {
  // Outside a layer they would win over the utilities passed by the application.
  it('are all inside the components layer', () => {
    const styles = Object.entries(sources).flatMap(([file, source]) =>
      [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(([, css]) => ({ file, css })),
    )
    const outside = styles.filter(({ css }) => outsideLayer(css) !== '')

    expect(styles.length).toBeGreaterThan(20)
    expect(outside.map(({ file }) => file)).toEqual([])
  })
})
