export interface DeeplinkResult {
  scheme: string;
  host: string;
  pathname: string;
  searchParams: URLSearchParams;
}

export function parseDeeplink(url: string, scheme: string): DeeplinkResult | null {
  const schemeMatch = url.match(/^([a-z][a-z0-9+\-.]*):\/\//i);
  if (!schemeMatch || schemeMatch[1].toLowerCase() !== scheme.toLowerCase()) {
    return null;
  }

  const extractedScheme = schemeMatch[1].toLowerCase();

  let parsed: URL;
  try {
    parsed = new URL(url.replace(schemeMatch[0], 'https://'));
  } catch {
    return null;
  }

  return {
    scheme: extractedScheme,
    host: parsed.hostname,
    pathname: parsed.pathname,
    searchParams: parsed.searchParams,
  };
}

export function buildDeeplink(
  scheme: string,
  path: string,
  params?: Record<string, string>,
): string {
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  const base = `${scheme}://${cleanPath}`;

  if (!params || Object.keys(params).length === 0) {
    return base;
  }

  return `${base}?${new URLSearchParams(params).toString()}`;
}
