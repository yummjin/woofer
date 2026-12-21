/**
 * 웹뷰 세션 토큰 저장소 인터페이스.
 *
 * Next.js 쿠키, 메모리, AsyncStorage 등 다양한 구현체가 이 인터페이스를 따릅니다.
 */
export interface WooferSessionStore {
  /**
   * 저장된 액세스 토큰을 반환합니다.
   * @returns 토큰 문자열 또는 없으면 null
   */
  getToken(): Promise<string | null>;

  /**
   * 액세스 토큰을 저장합니다.
   * @param token - 저장할 토큰 문자열
   * @param maxAge - 만료 시간 (초)
   */
  setToken(token: string, maxAge: number): Promise<void>;

  /**
   * 저장된 토큰을 삭제합니다.
   */
  clearToken(): Promise<void>;
}
