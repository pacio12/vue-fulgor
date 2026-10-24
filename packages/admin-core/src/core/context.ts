import type { InjectionKey } from 'vue'
import type { Router } from 'vue-router'
import { type Route } from '../router/types'
import { type AdminCoreOptions } from './createAdminCore'

export interface AdminCoreContext {
  router: Router,
  routes: Route[],
  options: AdminCoreOptions
}

export const adminCoreKey: InjectionKey<AdminCoreContext> =
  Symbol('VueFulgorAdminCore')