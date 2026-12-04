import { useCallback, useMemo, useSyncExternalStore, type AnchorHTMLAttributes, type ReactNode } from 'react';

function getRoute() {
  return window.location.hash.slice(1) || '/';
}

function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

export function useRoute() {
  return useSyncExternalStore(subscribe, getRoute, () => '/');
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  children: ReactNode;
}

export function Link({ to, children, ...props }: LinkProps) {
  return <a href={`#${to}`} {...props}>{children}</a>;
}

export function NavLink({ to, end, children, className, ...props }: LinkProps & { end?: boolean }) {
  const route = useRoute();
  const path = route.split('?')[0];
  const active = end ? path === to : path === to || path.startsWith(`${to}/`);
  return <Link to={to} className={`${className || ''}${active ? ' active' : ''}`} {...props}>{children}</Link>;
}

export function useParams() {
  const route = useRoute();
  const match = route.split('?')[0].match(/^\/hero\/([^/]+)(?:\/compare)?$/);
  return { heroId: match ? decodeURIComponent(match[1]) : undefined };
}

export function useSearchParams(): [URLSearchParams, (next: Record<string, string>) => void] {
  const route = useRoute();
  const params = useMemo(() => new URLSearchParams(route.split('?')[1] || ''), [route]);
  const setParams = useCallback((next: Record<string, string>) => {
    const path = getRoute().split('?')[0];
    const search = new URLSearchParams(next).toString();
    window.location.hash = `${path}${search ? `?${search}` : ''}`;
  }, []);
  return [params, setParams];
}
