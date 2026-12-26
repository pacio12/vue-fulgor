/** Finds an item by typing the start of its label, like native selects and menus. */
export function useTypeahead(labels: () => { label: string; disabled?: boolean }[]) {
  let query = ''
  let lastKeyTime = 0

  /** Whether the user is in the middle of a word: a space then belongs to the search. */
  function isTyping() {
    return query !== '' && Date.now() - lastKeyTime < 500
  }

  /** Index of the matching item, or -1. */
  function search(key: string, currentIndex: number) {
    query = (isTyping() ? query : '') + key.toLowerCase()
    lastKeyTime = Date.now()

    const items = labels()
    // Repeating a letter moves through the items that start with it.
    const isRepeated = [...query].every((letter) => letter === query[0])
    const text = isRepeated ? query[0]! : query
    const start = isRepeated ? currentIndex + 1 : Math.max(currentIndex, 0)

    for (let step = 0; step < items.length; step++) {
      const index = (start + step) % items.length
      const item = items[index]!
      if (!item.disabled && item.label.trim().toLowerCase().startsWith(text)) return index
    }
    return -1
  }

  return { isTyping, search }
}

export function isPrintableKey(event: KeyboardEvent) {
  return event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey
}
