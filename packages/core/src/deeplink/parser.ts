export interface DeeplinkResult {
  scheme: string;
  host: string;
  pathname: string;
  searchParams: URLSearchParams;
}

export function parseDeeplink(url: string, scheme: string): DeeplinkResult | null {
  const normalized = url.replace(/^([a-z][a-z0-9+\-.]*):\/\//i, 'https://');

  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return null;
  }

  const extractedScheme = url.match(/^([a-z][a-z0-9+\-.]*):\/\//i)?.[1];
  if (!extractedScheme || extractedScheme.toLowerCase() !== scheme.toLowerCase()) {
    return null;
  }

  return {
    scheme: extractedScheme.toLowerCase(),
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
