import { inject } from 'vue'
import { adminCoreKey } from '../core/context'

export function useAdminCore() {
  const context = inject(adminCoreKey, null)
  if (!context) throw new Error('Admin Core not installed. Register the plugin with app.use(admin).')

  return context
}
