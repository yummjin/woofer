/**
 * Session token store interface for the webview.
 *
 * Various implementations (Next.js cookies, memory, AsyncStorage, etc.) conform to this interface.
 */
export interface WooferSessionStore {
  /**
   * Returns the stored access token.
   * @returns Token string, or null if not found
   */
  getToken(): Promise<string | null>;

  /**
   * Stores the access token.
   * @param token - Token string to store
   * @param maxAge - Expiry duration in seconds
   */
  setToken(token: string, maxAge: number): Promise<void>;

  /**
   * Removes the stored token.
   */
  clearToken(): Promise<void>;
}
