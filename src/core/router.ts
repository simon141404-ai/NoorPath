export interface RouteMatch {
  path: string;
  query: URLSearchParams;
  segments: string[];
}

type RouteListener = (match: RouteMatch) => void;

const listeners = new Set<RouteListener>();

export function parseRoute(href?: string): RouteMatch {
  const raw = href ?? (typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/');
  const [rawPath, rawQuery] = raw.split('?');
  const cleaned = rawPath.replace(/\/+$/, '') || '/';
  const segments = cleaned === '/' ? [] : cleaned.slice(1).split('/').map(decodeURIComponent);
  return {
    path: cleaned,
    query: new URLSearchParams(rawQuery ?? ''),
    segments,
  };
}

let navigationId = 0;

/** Increments on every route change, so per-visit caches can tell renders apart from visits. */
export function getNavigationId() {
  return navigationId;
}

export function navigate(to: string, replace = false) {
  if (typeof window === 'undefined') return;
  const target = to.startsWith('/') ? to : `/${to}`;
  if (replace) {
    window.history.replaceState({}, '', target);
  } else if (window.location.pathname + window.location.search !== target) {
    window.history.pushState({}, '', target);
  }
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  const match = parseRoute(target);
  navigationId += 1;
  listeners.forEach((fn) => fn(match));
}

export function onRouteChange(listener: RouteListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

let initialized = false;
export function initRouter() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('popstate', () => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    const match = parseRoute();
    navigationId += 1;
    listeners.forEach((fn) => fn(match));
  });

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const anchor = (e.target as HTMLElement | null)?.closest('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:') || anchor.target === '_blank' || anchor.hasAttribute('download')) {
      return;
    }
    e.preventDefault();
    navigate(href);
  });
}
