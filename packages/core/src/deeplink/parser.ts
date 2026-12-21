/** 파싱된 딥링크 결과 */
export interface DeeplinkResult {
  /** 딥링크 스킴 (예: 'myapp') */
  scheme: string;
  /** 호스트 세그먼트 (예: 'product') */
  host: string;
  /** 경로 (예: '/123') */
  pathname: string;
  /** 쿼리 파라미터 */
  searchParams: URLSearchParams;
}

/**
 * 딥링크 URL을 파싱해 구조화된 결과를 반환합니다.
 *
 * @param url - 파싱할 딥링크 URL (예: 'myapp://product/123?ref=home')
 * @param scheme - 예상 스킴 (불일치 시 null 반환)
 * @returns 파싱 결과 또는 null
 *
 * @example
 * parseDeeplink('myapp://product/123?ref=home', 'myapp')
 * // { scheme: 'myapp', host: 'product', pathname: '/123', searchParams: ... }
 */
export function parseDeeplink(url: string, scheme: string): DeeplinkResult | null {
  // URL API는 커스텀 스킴을 지원하지 않아 https로 치환해 파싱합니다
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

/**
 * 스킴, 경로, 파라미터로 딥링크 URL을 조립합니다.
 *
 * @param scheme - 딥링크 스킴 (예: 'myapp')
 * @param path - 경로 (예: 'product/123' 또는 '/product/123')
 * @param params - 쿼리 파라미터
 * @returns 완성된 딥링크 URL
 *
 * @example
 * buildDeeplink('myapp', 'product/123', { ref: 'home' })
 * // 'myapp://product/123?ref=home'
 */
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

  const qs = new URLSearchParams(params).toString();
  return `${base}?${qs}`;
}
