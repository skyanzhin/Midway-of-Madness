import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { useLanguage, type Language } from './language';

const RouteContext = createContext<string | null>(null);
const listeners = new Set<() => void>();
const basePath = import.meta.env.BASE_URL === '/' ? '' : import.meta.env.BASE_URL.replace(/\/$/, '');

function browserRoute() {
  if (window.location.hash.startsWith('#/')) return window.location.hash.slice(1);
  const pathname = basePath && window.location.pathname.startsWith(basePath) ? window.location.pathname.slice(basePath.length) : window.location.pathname;
  return `${pathname || '/'}${window.location.search}`;
}
function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener('popstate', callback);
  return () => { listeners.delete(callback); window.removeEventListener('popstate', callback); };
}
function notify() { listeners.forEach((listener) => listener()); }
function localePath(to: string, language: Language) {
  const path = to === '/' ? '/midway-of-madness/' : to.startsWith('/midway-of-madness') ? to : `/midway-of-madness${to}`;
  return `${basePath}/${language}${path}`.replace(/\/{2,}/g, '/');
}
export function canonicalPath(route: string) {
  const path = route.split('?')[0].replace(/^\/(ru|en)(?=\/|$)/, '').replace(/\/$/, '') || '/';
  return path.replace(/^\/midway-of-madness(?=\/|$)/, '') || '/';
}
export function navigate(to: string) {
  window.history.pushState({}, '', to);
  notify();
}

export function RouterProvider({ children, initialRoute }: { children: ReactNode; initialRoute?: string }) {
  return <RouteContext.Provider value={initialRoute || null}>{children}</RouteContext.Provider>;
}
export function useRoute() {
  const initialRoute = useContext(RouteContext);
  return useSyncExternalStore(subscribe, browserRoute, () => initialRoute || '/');
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  children: ReactNode;
}
export function Link({ to, children, onClick, ...props }: LinkProps) {
  const { language } = useLanguage();
  const href = localePath(to, language);
  function follow(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || props.target === '_blank') return;
    event.preventDefault();
    navigate(href);
  }
  return <a href={href} onClick={follow} {...props}>{children}</a>;
}
export function NavLink({ to, end, children, className, ...props }: LinkProps & { end?: boolean }) {
  const route = useRoute();
  const path = canonicalPath(route);
  const target = canonicalPath(to);
  const active = end ? path === target : path === target || path.startsWith(`${target}/`);
  return <Link to={to} className={`${className || ''}${active ? ' active' : ''}`} {...props}>{children}</Link>;
}
export function useParams() {
  const route = useRoute();
  const match = canonicalPath(route).match(/^\/hero\/([^/]+)(?:\/compare)?$/);
  return { heroId: match ? decodeURIComponent(match[1]) : undefined };
}
export function useSearchParams(): [URLSearchParams, (next: Record<string, string>) => void] {
  const route = useRoute();
  const { language } = useLanguage();
  const params = useMemo(() => new URLSearchParams(route.split('?')[1] || ''), [route]);
  const setParams = useCallback((next: Record<string, string>) => {
    const path = canonicalPath(browserRoute());
    const search = new URLSearchParams(next).toString();
    navigate(localePath(`${path}${search ? `?${search}` : ''}`, language));
  }, [language]);
  return [params, setParams];
}
