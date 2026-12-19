export function getDefaultRouteForRole(role) {
  return role === 'admin' ? '/admin' : '/dashboard';
}

export function getPostAuthRedirect(role, fromPathname) {
  const defaultRoute = getDefaultRouteForRole(role);

  if (!fromPathname || fromPathname === '/login' || fromPathname === '/register') {
    return defaultRoute;
  }

  if (fromPathname.startsWith('/admin') && role !== 'admin') {
    return defaultRoute;
  }

  return fromPathname;
}
