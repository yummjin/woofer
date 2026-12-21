import type { BridgeCallback, NativeBridge, WooferBridgeConfig } from './types';

const DEFAULT_TIMEOUT = 10_000;
const DEFAULT_UA_PATTERN = /ReactNative|Woofer(Android|IOS)/;

export class BridgeClient {
  private readonly config: Required<WooferBridgeConfig>;
  private callbackCounter = 0;
  private refreshingPromise: Promise<boolean> | null = null;

  constructor(config?: WooferBridgeConfig) {
    this.config = {
      timeout: config?.timeout ?? DEFAULT_TIMEOUT,
      userAgentPattern: config?.userAgentPattern ?? DEFAULT_UA_PATTERN,
    };
  }

  call<T = void>(command: string, ...args: unknown[]): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const bridge = this.getNativeBridge();

      if (!bridge || typeof bridge[command] !== 'function') {
        reject(new Error(`Native command "${command}" is not available`));
        return;
      }

      const callbackName = `__woofer_cb_${command}_${this.callbackCounter++}`;

      const timer = setTimeout(() => {
        this.unregisterCallback(callbackName);
        reject(new Error(`Native command "${command}" timed out after ${this.config.timeout}ms`));
      }, this.config.timeout);

      const cleanup = this.registerCallback(callbackName, (result) => {
        clearTimeout(timer);
        cleanup();

        const cb = result as BridgeCallback<T>;
        if (cb.success) {
          resolve(cb.data as T);
        } else {
          reject(new Error(cb.error ?? `Native command "${command}" failed`));
        }
      });

      bridge[command](...args, callbackName);
    });
  }

  registerCallback(name: string, handler: (result: unknown) => void): () => void {
    window[name] = handler;
    return () => this.unregisterCallback(name);
  }

  getNativeBridge(): NativeBridge | null {
    if (window.WooferBridge && typeof window.WooferBridge === 'object') {
      return window.WooferBridge;
    }
    return null;
  }

  refreshToken(): Promise<boolean> {
    if (this.refreshingPromise !== null) {
      return this.refreshingPromise;
    }

    this.refreshingPromise = this.call<boolean>('refreshToken').finally(() => {
      this.refreshingPromise = null;
    });

    return this.refreshingPromise;
  }

  private unregisterCallback(name: string): void {
    delete window[name];
  }
}
