import { computed, useAttrs, useId } from 'vue'

interface FieldProps {
  id?: string
  hint?: string
  error?: string
  success?: string
}

/** Ids and attributes shared by the form controls. The component must set `inheritAttrs: false`. */
export function useField(props: FieldProps, extraDescription?: () => string | undefined) {
  const attrs = useAttrs()
  const generatedId = `ui-${useId()}`

  const id = computed(() => props.id ?? generatedId)
  const messageId = computed(() => `${id.value}-message`)

  /** The one message shown below the control. */
  const message = computed(() => {
    if (props.error) return { type: 'error', text: props.error } as const
    if (props.success) return { type: 'success', text: props.success } as const
    if (props.hint) return { type: 'hint', text: props.hint } as const
    return null
  })

  /** `class` and `style` go to the container, everything else to the native control. */
  const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style as string | undefined }))

  const controlAttrs = computed(() => {
    const rest = Object.fromEntries(
      Object.entries(attrs).filter(([name]) => name !== 'class' && name !== 'style'),
    )
    const descriptions = [
      attrs['aria-describedby'],
      message.value && messageId.value,
      extraDescription?.(),
    ]
    return {
      ...rest,
      'aria-describedby': descriptions.filter(Boolean).join(' ') || undefined,
      ...(props.error ? { 'aria-invalid': 'true' as const } : {}),
    }
  })

  return { id, messageId, message, rootAttrs, controlAttrs }
}
