import { ref, watchEffect } from 'vue'
import plum from './plum.css?inline'

/*
 * Only the demo changes theme while it runs. An application has one: it imports its file
 * in style.css, after the packages.
 */
const styles = { default: '', plum }

export type DemoTheme = keyof typeof styles

export const demoThemeOptions: { label: string; hint: string; value: DemoTheme }[] = [
  { label: 'VueFulgor', hint: 'The default values of the design tokens.', value: 'default' },
  { label: 'Plum', hint: 'The same components, with the tokens of themes/plum.css.', value: 'plum' },
]

const storageKey = 'vue-fulgor-demo-theme'

function readTheme(): DemoTheme {
  try {
    return localStorage.getItem(storageKey) === 'plum' ? 'plum' : 'default'
  } catch {
    return 'default'
  }
}

export const demoTheme = ref(readTheme())

/** Call it before mounting, so that the first page already has the right colors. */
export function installDemoTheme() {
  const element = document.head.appendChild(document.createElement('style'))
  watchEffect(() => {
    element.textContent = styles[demoTheme.value]
    try {
      localStorage.setItem(storageKey, demoTheme.value)
    } catch {
      // The choice lasts until the page is reloaded.
    }
  })
}
