// Must stay first: it fixes the order of the CSS layers.
import './assets/layers.css'

/* ---- Admin UI ----- */
export { default as AppSidebar } from './components/layouts/partials/AppSidebar.vue'
export { default as AppTopbar } from './components/layouts/partials/AppTopbar.vue'
export { default as AdminLayout } from './components/layouts/AdminLayout.vue'

//Components
export { default as ThemeToggle} from './components/base/ThemeToggle.vue'
export { default as VueFulgorLogo } from './components/base/VueFulgorLogo.vue'

//Stores
export { useUiStore }  from './stores/ui.js'

//Composables
export { crudLabel, useBreadcrumbs } from './composables/useBreadcrumbs'
export type {
  BreadcrumbItem,
  BreadcrumbMeta,
  ExtraBreadcrumb,
} from './composables/useBreadcrumbs'

//Not found page
export { default as NotFoundPage } from './pages/NotFoundPage.vue'

//Admin Core
export { createAdminCore } from './core/createAdminCore'

export type {
  AdminCoreOptions,
  AdminCoreInstance,
} from './core/createAdminCore'

export type { AdminCoreContext } from './core/context'

export { useAdminCore } from './composables/useAdminCore'