import { createBrowserRouter, RouteObject } from 'react-router-dom'
import Layout from './components/Layout'

// =============================================================================
// CODERBLOCK NAVIGATION TRACKING
// Auto-initialize navigation tracking for Coderblock editor integration.
// =============================================================================
if (typeof window !== 'undefined' && window.parent !== window) {
  const sendNavigationUpdate = () => {
    const path = window.location.pathname + window.location.search + window.location.hash
    window.parent.postMessage({
      type: 'coderblock-navigation',
      mode: 'live',
      path: path || '/'
    }, '*')
  }
  
  const originalPushState = history.pushState
  const originalReplaceState = history.replaceState
  
  history.pushState = function(...args: Parameters<typeof history.pushState>) {
    originalPushState.apply(history, args)
    setTimeout(sendNavigationUpdate, 0)
  }
  
  history.replaceState = function(...args: Parameters<typeof history.replaceState>) {
    originalReplaceState.apply(history, args)
    setTimeout(sendNavigationUpdate, 0)
  }
  
  window.addEventListener('popstate', sendNavigationUpdate)
  sendNavigationUpdate()

  // Listen for navigation commands from Coderblock editor (avoids iframe reload flash)
  window.addEventListener('message', (event: MessageEvent) => {
    if (event.data?.type === 'coderblock-navigate' && event.data.path) {
      const target = event.data.path
      if (window.location.pathname !== target) {
        history.pushState(null, '', target)
        window.dispatchEvent(new PopStateEvent('popstate'))
      }
    }
  })
}

// =============================================================================
// 🔄 AUTO-DISCOVERY ROUTER
// =============================================================================
// Pages in src/pages/ are auto-discovered — just create a file and it works!
//
// Convention:
//   HomePage.tsx        → / (index route)
//   NotFoundPage.tsx    → * (404 catch-all)
//   AboutPage.tsx       → /about (auto-derived from filename)
//   ContactPage.tsx     → /contact
//   ProductsPage.tsx    → /products
//
// Dynamic routes — export a `route` object from the page:
//   export const route = { path: 'products/:id' }
//   export default function ProductDetailPage() { ... }
//
// =============================================================================

interface PageModule {
  default: React.ComponentType
  route?: { path: string }
}

const pageModules = import.meta.glob<PageModule>('./pages/*.tsx', { eager: true })

function buildRoutes(): RouteObject[] {
  const children: RouteObject[] = []
  let notFoundElement: React.ReactNode = null

  for (const [filePath, module] of Object.entries(pageModules)) {
    const Component = module.default
    if (!Component) continue

    const fileName = filePath.replace('./pages/', '').replace('.tsx', '')

    if (fileName === 'HomePage') {
      children.push({ index: true, element: <Component /> })
      continue
    }

    if (fileName === 'NotFoundPage') {
      notFoundElement = <Component />
      continue
    }

    const routePath = module.route?.path || fileName
      .replace(/Page$/, '')
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .toLowerCase()

    children.push({ path: routePath, element: <Component /> })
  }

  if (notFoundElement) {
    children.push({ path: '*', element: notFoundElement })
  }

  return children
}

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: buildRoutes()
  }
]

export const router = createBrowserRouter(routes)

export default router
