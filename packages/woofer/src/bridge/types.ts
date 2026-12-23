export interface BridgeCommand {
  name: string;
  args: unknown[];
  callbackName?: string;
}

export interface BridgeCallback<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface WooferBridgeConfig {
  timeout?: number;
  userAgentPattern?: RegExp;
}

export interface NativeBridge {
  [command: string]: (...args: unknown[]) => unknown;
}

declare global {
  interface Window {
    WooferBridge?: NativeBridge;
    [key: string]: unknown;
  }
}
