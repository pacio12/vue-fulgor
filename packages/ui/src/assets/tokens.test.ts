import { describe, expect, it } from 'vitest'
import tailwindTheme from './tailwind-theme.css?raw'
import tokensSource from './tokens.css?raw'
import guide from '../../THEMING.md?raw'
import plumSource from '../../../../apps/starter/src/themes/plum.css?raw'

type Tokens = Record<string, string>

const source = withoutComments(tokensSource)
const plum = withoutComments(plumSource)

function withoutComments(css: string) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

/** Declarations of every rule whose selector list includes `selector`, outside media queries. */
function declarations(selector: string, styles = source): Tokens {
  const css = styles.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
  const tokens: Tokens = {}

  for (const [, selectors, body] of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    if (!selectors.split(',').some((item) => item.trim() === selector)) continue

    for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      tokens[name] = value.trim()
    }
  }

  return tokens
}

const light = declarations(':root')
const dark = { ...light, ...declarations('[data-theme="dark"]') }
const lightOnly = declarations('[data-theme="light"]')
const darkOnly = declarations('[data-theme="dark"]')

const plumShared = declarations(':root', plum)
const plumDark = declarations('[data-theme="dark"]', plum)

function resolve(tokens: Tokens, name: string): string {
  const value = tokens[name]
  if (value === undefined) throw new Error(`Unknown token ${name}`)

  const reference = value.match(/^var\((--[\w-]+)\)$/)
  return reference ? resolve(tokens, reference[1]) : value
}

/** The two blocks of the first theme in the guide. */
function exampleBlocks(): [Tokens, Tokens] {
  const css = withoutComments(guide.match(/```css\n([\s\S]*?)```/)![1]!)
  return [declarations(':root', css), declarations('[data-theme="dark"]', css)]
}

/** WCAG 2 relative luminance. */
function luminance(hex: string) {
  if (!/^#[\da-f]{6}$/i.test(hex)) throw new Error(`Not an opaque hex color: ${hex}`)

  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(tokens: Tokens, first: string, second: string) {
  const [darker, lighter] = [first, second]
    .map((name) => luminance(resolve(tokens, `--vf-${name}`)))
    .sort((a, b) => a - b)

  return (lighter + 0.05) / (darker + 0.05)
}

const surfaces = ['color-bg', 'color-surface', 'color-surface-muted']
const states = ['success', 'warning', 'danger', 'info']

const textPairs = [
  ...surfaces.flatMap((surface) => [
    ['color-text', surface],
    ['color-text-muted', surface],
    ['color-primary-text', surface],
    ...states.map((state) => [`color-${state}-text`, surface]),
  ]),
  ...['primary', ...states].flatMap((color) => [
    [`color-on-${color}`, `color-${color}`],
    [`color-on-${color}`, `color-${color}-hover`],
    [`color-${color}-text`, `color-${color}-soft`],
    ['color-text', `color-${color}-soft`],
  ]),
  ['color-text-muted', 'color-primary-soft'],
  ['sidebar-text', 'sidebar-bg'],
  ['sidebar-text-strong', 'sidebar-bg'],
  ['sidebar-active-text', 'sidebar-active-bg'],
]

const graphicPairs = [
  ...surfaces.flatMap((surface) => [
    ['color-border-control', surface],
    ['color-focus', surface],
  ]),
  ['sidebar-focus', 'sidebar-bg'],
  ['chart-base', 'color-bg'],
  ['chart-base', 'color-surface'],
]

describe('tokens', () => {
  it('only define names in the vf namespace', () => {
    const names = [...source.matchAll(/(--[\w-]+)\s*:/g)].map(([, name]) => name)

    expect(names.length).toBeGreaterThan(100)
    expect(names.filter((name) => !name.startsWith('--vf-'))).toEqual([])
  })

  it('define the same names in both themes', () => {
    expect(Object.keys(darkOnly).sort()).toEqual(Object.keys(lightOnly).sort())
  })

  it('give every color and shadow a value for each theme', () => {
    const themed = Object.keys(light).filter((name) => /^--vf-(color|sidebar(?!-width)|chart|shadow)-/.test(name))

    expect(themed.filter((name) => !(name in lightOnly))).toEqual([])
  })

  it('only refer to tokens that exist', () => {
    const references = [...source.matchAll(/var\((--[\w-]+)/g)].map(([, name]) => name)

    expect(references.length).toBeGreaterThan(50)
    expect(references.filter((name) => !(name in light))).toEqual([])
  })
})

describe('theming guide', () => {
  it('explains every token that is not of the palette', () => {
    const palette = /^--vf-(gray|navy|blue|green|amber|red|cyan)-/
    const names = Object.keys(light).filter((name) => !palette.test(name))

    expect(names.length).toBeGreaterThan(60)
    expect(names.filter((name) => !guide.includes(`\`${name}\``))).toEqual([])
  })

  it('only names tokens that exist', () => {
    const names = [...guide.matchAll(/--vf-[a-z\d-]*[a-z\d]/g)].map(([name]) => name)

    expect(names.filter((name) => !(name in light))).toEqual([])
  })

  it('ends with the theme of the starter', () => {
    expect(guide).toContain(plumSource.slice(plumSource.indexOf('\n\n') + 2))
  })

  it.each([
    ['the starter theme', plumShared, plumDark],
    ['the short example', ...exampleBlocks()],
  ])('gives a dark value to every color of %s', (_, shared, darkValues) => {
    const colors = Object.keys(shared).filter((name) => /^#/.test(shared[name]!))

    expect(colors.length).toBeGreaterThan(5)
    expect(colors.filter((name) => !(name in darkValues))).toEqual([])
  })
})

describe('Tailwind theme', () => {
  const entries = [...tailwindTheme.matchAll(/(--[\w-]+)\s*:\s*var\((--[\w-]+)\)/g)]

  it('only adds names in the vf namespace', () => {
    expect(entries.length).toBeGreaterThan(50)
    expect(entries.map(([, name]) => name).filter((name) => !/-vf(-|$)/.test(name))).toEqual([])
  })

  it('refers to existing tokens and exposes every color', () => {
    const exposed = entries.map(([, , token]) => token)

    expect(exposed.filter((token) => !(token in light))).toEqual([])
    expect(
      Object.keys(light).filter((name) => name.startsWith('--vf-color-') && !exposed.includes(name)),
    ).toEqual([])
  })
})

const [exampleShared, exampleDark] = exampleBlocks()

describe.each([
  ['light', light],
  ['dark', dark],
  ['example light', { ...light, ...exampleShared }],
  ['example dark', { ...dark, ...exampleShared, ...exampleDark }],
  ['plum light', { ...light, ...plumShared }],
  ['plum dark', { ...dark, ...plumShared, ...plumDark }],
])('contrast in the %s theme', (_, tokens) => {
  it.each(textPairs)('%s on %s is readable as text', (text, background) => {
    expect(contrast(tokens, text, background)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(graphicPairs)('%s on %s is visible', (graphic, background) => {
    expect(contrast(tokens, graphic, background)).toBeGreaterThanOrEqual(3)
  })
})
