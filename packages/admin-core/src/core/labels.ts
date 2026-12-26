export const defaultBrandName = 'VueFulgor'

/** Texts written by the layout. */
export interface AdminLabels {
  /** Breadcrumb of the home page, when its route has no title. */
  home: string
  skipToContent: string
  /** Accessible names of the navigation areas. */
  mainNavigation: string
  breadcrumbs: string
  /** The menu on small screens. */
  menu: string
  openMenu: string
  closeMenu: string
  toggleSidebar: string
  search: string
  /** Receives the `count` of the `notifications` option, 0 without it. */
  notifications: (count: number) => string
  /** What the theme button does next. */
  useLightTheme: string
  useDarkTheme: string
  useSystemTheme: string
  /** Area of the toasts, and close button of toasts and confirmations. */
  toasts: string
  close: string
  notFoundTitle: string
  notFoundText: string
  backToHome: string
  goBack: string
}

export const defaultLabels: AdminLabels = {
  home: 'Home',
  skipToContent: 'Skip to content',
  mainNavigation: 'Main',
  breadcrumbs: 'Breadcrumbs',
  menu: 'Menu',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  toggleSidebar: 'Toggle sidebar',
  search: 'Search',
  notifications: (count) => (count ? `Notifications, ${count} unread` : 'Notifications'),
  useLightTheme: 'Switch to light theme',
  useDarkTheme: 'Switch to dark theme',
  useSystemTheme: 'Use system theme',
  toasts: 'Messages',
  close: 'Close',
  notFoundTitle: 'Page not found',
  notFoundText: "The page you're looking for doesn't exist or has been moved.",
  backToHome: 'Back to home',
  goBack: 'Go back',
}
