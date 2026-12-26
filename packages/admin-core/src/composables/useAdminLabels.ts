import { computed, toValue } from 'vue'
import { defaultLabels, type AdminLabels } from '../core/labels'
import { useAdminCore } from './useAdminCore'

/** The texts of the layout, with those replaced by the `labels` option. */
export function useAdminLabels() {
  const { options } = useAdminCore()
  return computed<AdminLabels>(() => ({ ...defaultLabels, ...toValue(options.labels) }))
}
