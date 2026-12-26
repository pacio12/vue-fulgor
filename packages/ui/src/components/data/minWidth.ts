/** Room for a column that does not say its width, and for the one of the checkboxes. */
const columnWidth = '7.5rem'
const checkboxWidth = '3.125rem'

/** The width below which a table scrolls instead of squeezing its columns. */
export function getTableMinWidth(widths: (string | undefined)[], selectable = false) {
  const columns = widths.map((width) => width || columnWidth)
  return `calc(${[...(selectable ? [checkboxWidth] : []), ...columns].join(' + ')})`
}
