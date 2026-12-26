// Must stay first: it fixes the order of the CSS layers.
import './assets/layers.css'

// Layout
export { default as AdminLayout } from './components/layouts/AdminLayout.vue'
export { default as AppSidebar } from './components/layouts/partials/AppSidebar.vue'
export { default as AppTopbar } from './components/layouts/partials/AppTopbar.vue'

// Components
export { default as ThemeToggle } from './components/base/ThemeToggle.vue'
export { default as VueFulgorLogo } from './components/base/VueFulgorLogo.vue'
export { default as NotFoundPage } from './pages/NotFoundPage.vue'

// Admin core
export { createAdminCore, type AdminCoreInstance } from './core/createAdminCore'
export type { AdminCoreContext } from './core/context'
export type {
  AdminBrandOptions,
  AdminCoreOptions,
  AdminNotificationsOptions,
  AdminSearchOptions,
  AdminSidebarOptions,
  AdminTheme,
} from './core/options'
export type { AdminLabels } from './core/labels'
export type { AdminIcon, AdminRoute, BreadcrumbMeta, ExtraBreadcrumb } from './router/types'

// Composables and stores
export { useAdminCore } from './composables/useAdminCore'
export { crudLabel, useBreadcrumbs } from './composables/useBreadcrumbs'
export type { BreadcrumbItem } from './core/breadcrumbs'
export { useUiStore } from './stores/ui'
