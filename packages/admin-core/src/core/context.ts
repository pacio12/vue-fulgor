import type { InjectionKey } from 'vue'
import type { Router } from 'vue-router'
import type { AdminRoute } from '../router/types'
import type { AdminCoreOptions } from './options'

export interface AdminCoreContext {
  router: Router
  /** The navigation tree. */
  routes: AdminRoute[]
  options: AdminCoreOptions
}

export const adminCoreKey: InjectionKey<AdminCoreContext> = Symbol('VueFulgorAdminCore')
