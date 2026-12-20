/** Next occasionally prerenders the homepage under its internal /index name.
 * Keep membership in the home layout identical on the server and client. */
export function sitePathname(pathname: string): string {
  return pathname === '/index' || pathname === '/index/' ? '/' : pathname
}
