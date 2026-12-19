const rawBase =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL
    ? String(import.meta.env.VITE_API_BASE_URL).trim().replace(/\/+$/, '')
    : '';

/**
 * Builds a backend API URL. Uses relative same-origin paths by default
 * (Express runtime on port 3000 or reverse proxy), or prefixes VITE_API_BASE_URL
 * when frontend and backend are hosted on separate origins (e.g. Vercel + Render).
 */
export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return rawBase ? `${rawBase}${normalizedPath}` : normalizedPath;
}
